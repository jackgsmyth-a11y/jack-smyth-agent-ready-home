import type { Express, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { telemetryScript } from "./telemetry-client.js";
import { incrementWetLabCounter, loadWetLabCounters } from "./wet-lab-store.js";

// Zero-PII dual telemetry collector (Human UX + Agent/Crawler surfaces).
// Uses atomic Firestore REST :commit increments (`self_opt/monthly-counters-YYYY-MM`)
// with reversible key encoding so multi-region / multi-instance Cloud Run containers
// never clobber counts, plus read-merge-write persistence for CWV float samples
// (`self_opt/telemetry-YYYY-MM`) when FIRESTORE_ENABLED=true.

const METADATA_TOKEN_URL =
  "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token";

export interface CampaignVariantMetrics {
  pageViews: number;
  serverLandingViews?: number;
  scroll25?: number;
  scroll50: number;
  scroll75: number;
  scroll100: number;
}

export interface MonthlyTelemetry {
  month: string;
  updatedAt: string;
  human: {
    pageViews: Record<string, number>;
    events: Record<string, number>;
    lensSwitches: { human: number; agent: number };
    experimentClicks: Record<string, number>;
    outboundClicks: Record<string, number>;
    scrollMilestones: Record<string, number>;
    referrers: Record<string, number>;
    campaignVariants?: Record<string, CampaignVariantMetrics>;
    cwvSamples: {
      lcpMs: number[];
      cls: number[];
      inpMs: number[];
      ttfbMs: number[];
    };
  };
  agents: {
    totalRequests: number;
    byAgent: Record<string, number>;
    bySurface: Record<string, number>;
    errors4xx5xx: number;
    avgLatencyMs: number;
    latencyCount: number;
  };
}

type CwvMetricKey = keyof MonthlyTelemetry["human"]["cwvSamples"];
const CWV_KEYS: readonly CwvMetricKey[] = ["lcpMs", "cls", "inpMs", "ttfbMs"];
const CAMPAIGN_FIELDS: readonly (keyof CampaignVariantMetrics)[] = [
  "pageViews",
  "serverLandingViews",
  "scroll25",
  "scroll50",
  "scroll75",
  "scroll100",
];

function currentMonthKey(): string {
  return new Date().toISOString().slice(0, 7); // YYYY-MM
}

function createEmptyCwvSamples(): MonthlyTelemetry["human"]["cwvSamples"] {
  return { lcpMs: [], cls: [], inpMs: [], ttfbMs: [] };
}

function createEmptyMonth(month: string): MonthlyTelemetry {
  return {
    month,
    updatedAt: new Date().toISOString(),
    human: {
      pageViews: {},
      events: {},
      lensSwitches: { human: 0, agent: 0 },
      experimentClicks: {},
      outboundClicks: {},
      scrollMilestones: {},
      referrers: {},
      campaignVariants: {},
      cwvSamples: createEmptyCwvSamples(),
    },
    agents: {
      totalRequests: 0,
      byAgent: {},
      bySurface: {},
      errors4xx5xx: 0,
      avgLatencyMs: 0,
      latencyCount: 0,
    },
  };
}

const MAX_CWV_SAMPLES = 200;
const TELEMETRY_REFRESH_TTL_MS = 30_000;
const store = new Map<string, MonthlyTelemetry>();
const latencySums = new Map<string, number>();
const pendingCwv = new Map<string, MonthlyTelemetry["human"]["cwvSamples"]>();
const flushTimers = new Map<string, ReturnType<typeof setTimeout>>();
const inflightFlushes = new Map<string, Promise<void>>();
const dirtyFlushMonths = new Set<string>();
const lastTelemetryRefreshAt = new Map<string, number>();
const inflightTelemetryRefresh = new Map<string, Promise<MonthlyTelemetry>>();

export function getMonthlyTelemetry(month = currentMonthKey()): MonthlyTelemetry {
  let entry = store.get(month);
  if (!entry) {
    entry = createEmptyMonth(month);
    store.set(month, entry);
  }
  return entry;
}

function getPendingCwv(month: string): MonthlyTelemetry["human"]["cwvSamples"] {
  let entry = pendingCwv.get(month);
  if (!entry) {
    entry = createEmptyCwvSamples();
    pendingCwv.set(month, entry);
  }
  return entry;
}

function inc(map: Record<string, number>, key: string, maxKeys = 50, delta = 1) {
  const safe = key.slice(0, 120);
  if (!(safe in map) && Object.keys(map).length >= maxKeys) return;
  map[safe] = (map[safe] || 0) + delta;
}

function setMax(map: Record<string, number>, key: string, value: number, maxKeys = 100) {
  const safe = key.slice(0, 120);
  if (!Number.isFinite(value) || value < 0) return;
  if (!(safe in map) && Object.keys(map).length >= maxKeys) return;
  map[safe] = Math.max(map[safe] || 0, Math.floor(value));
}

function pushSample(arr: number[], value: number) {
  if (!Number.isFinite(value) || value < 0) return;
  if (arr.length >= MAX_CWV_SAMPLES) arr.shift();
  arr.push(value);
}

export function p75(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.75) - 1);
  return sorted[idx];
}

export function classifyAgent(ua: string, path: string, accept: string): string | null {
  const lower = ua.toLowerCase();
  if (lower.includes("google-extended")) return "Google-Extended";
  if (lower.includes("googlebot") || lower.includes("adsbot-google")) return "Googlebot";
  if (lower.includes("gptbot") || lower.includes("oai-searchbot") || lower.includes("chatgpt-user")) return "OpenAI-Bot";
  if (lower.includes("claudebot") || lower.includes("anthropic-ai")) return "ClaudeBot";
  if (lower.includes("perplexitybot")) return "PerplexityBot";
  if (lower.includes("applebot")) return "Applebot";
  if (lower.includes("bingbot")) return "Bingbot";
  if (
    path === "/mcp" ||
    path.endsWith("/mcp") ||
    path === "/api/feedback" ||
    path === "/a2a" ||
    path === "/llms.txt" ||
    path === "/knowledge.json" ||
    path === "/index.md" ||
    path === "/agents.md" ||
    path.startsWith("/.well-known/") ||
    accept.includes("text/markdown")
  ) {
    return "Agent-Client";
  }
  return null;
}

function b64urlEncode(raw: string): string {
  return Buffer.from(raw, "utf8").toString("base64url");
}

function b64urlDecode(encoded: string): string | null {
  if (!encoded || !/^[A-Za-z0-9_-]+$/.test(encoded)) return null;
  try {
    const decoded = Buffer.from(encoded, "base64url").toString("utf8");
    if (Buffer.from(decoded, "utf8").toString("base64url") !== encoded) return null;
    return decoded;
  } catch {
    return null;
  }
}

export type MonthlyCounterKind =
  | "pageView"
  | "event"
  | "lensHuman"
  | "lensAgent"
  | "experimentClick"
  | "outboundClick"
  | "scrollMilestone"
  | "referrer"
  | "campaignVariant"
  | "agentTotal"
  | "agentErrors"
  | "agentLatencySumMs"
  | "agentLatencyCount"
  | "byAgent"
  | "bySurface";

export function encodeMonthlyCounterField(kind: MonthlyCounterKind, key = "", subField?: keyof CampaignVariantMetrics): string {
  switch (kind) {
    case "lensHuman":
      return "lens_human";
    case "lensAgent":
      return "lens_agent";
    case "agentTotal":
      return "ag_total";
    case "agentErrors":
      return "ag_errors";
    case "agentLatencySumMs":
      return "ag_lat_sum_ms";
    case "agentLatencyCount":
      return "ag_lat_count";
    case "pageView":
      return `pv_${b64urlEncode(key.slice(0, 120))}`;
    case "byAgent":
      return `ag_${b64urlEncode(key.slice(0, 120))}`;
    case "bySurface":
      return `as_${b64urlEncode(key.slice(0, 120))}`;
    case "experimentClick":
      return `ec_${b64urlEncode(key.slice(0, 120))}`;
    case "outboundClick":
      return `oc_${b64urlEncode(key.slice(0, 120))}`;
    case "referrer":
      return `rf_${b64urlEncode(key.slice(0, 120))}`;
    case "event":
      return /^[a-z0-9_]+$/.test(key) ? `ev_${key}` : `ev_b_${b64urlEncode(key.slice(0, 120))}`;
    case "scrollMilestone":
      return /^\d+%$/.test(key) ? `sc_${key.slice(0, -1)}` : `sc_b_${b64urlEncode(key.slice(0, 120))}`;
    case "campaignVariant":
      return `cv_${b64urlEncode(key.slice(0, 80))}__${subField ?? "pageViews"}`;
  }
}

export function decodeMonthlyCounterField(field: string): {
  kind: MonthlyCounterKind;
  key?: string;
  subField?: keyof CampaignVariantMetrics;
} | null {
  if (field === "lens_human") return { kind: "lensHuman" };
  if (field === "lens_agent") return { kind: "lensAgent" };
  if (field === "ag_total") return { kind: "agentTotal" };
  if (field === "ag_errors") return { kind: "agentErrors" };
  if (field === "ag_lat_sum_ms") return { kind: "agentLatencySumMs" };
  if (field === "ag_lat_count") return { kind: "agentLatencyCount" };

  if (field.startsWith("pv_")) {
    const key = b64urlDecode(field.slice(3));
    return key != null ? { kind: "pageView", key } : null;
  }
  if (field.startsWith("ag_")) {
    const key = b64urlDecode(field.slice(3));
    return key != null ? { kind: "byAgent", key } : null;
  }
  if (field.startsWith("as_")) {
    const key = b64urlDecode(field.slice(3));
    return key != null ? { kind: "bySurface", key } : null;
  }
  if (field.startsWith("ec_")) {
    const key = b64urlDecode(field.slice(3));
    return key != null ? { kind: "experimentClick", key } : null;
  }
  if (field.startsWith("oc_")) {
    const key = b64urlDecode(field.slice(3));
    return key != null ? { kind: "outboundClick", key } : null;
  }
  if (field.startsWith("rf_")) {
    const key = b64urlDecode(field.slice(3));
    return key != null ? { kind: "referrer", key } : null;
  }
  if (field.startsWith("ev_b_")) {
    const key = b64urlDecode(field.slice(5));
    return key != null ? { kind: "event", key } : null;
  }
  if (field.startsWith("ev_")) {
    const key = field.slice(3);
    return key ? { kind: "event", key } : null;
  }
  if (field.startsWith("sc_b_")) {
    const key = b64urlDecode(field.slice(5));
    return key != null ? { kind: "scrollMilestone", key } : null;
  }
  if (field.startsWith("sc_")) {
    const pct = field.slice(3);
    return /^\d+$/.test(pct) ? { kind: "scrollMilestone", key: `${pct}%` } : null;
  }
  if (field.startsWith("cv_")) {
    const sep = field.lastIndexOf("__");
    if (sep <= 3) return null;
    const key = b64urlDecode(field.slice(3, sep));
    const sub = field.slice(sep + 2) as keyof CampaignVariantMetrics;
    if (key != null && CAMPAIGN_FIELDS.includes(sub)) {
      return { kind: "campaignVariant", key, subField: sub };
    }
    return null;
  }
  return null;
}

function addDelta(deltas: Record<string, number>, field: string, amount = 1) {
  if (!Number.isInteger(amount) || amount === 0) return;
  deltas[field] = (deltas[field] || 0) + amount;
}

function formatFieldPath(field: string): string {
  return /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(field) ? field : `\`${field.replace(/`/g, "")}\``;
}

async function getAccessToken(): Promise<string | null> {
  if (process.env.GCP_ACCESS_TOKEN) return process.env.GCP_ACCESS_TOKEN;
  try {
    const res = await fetch(METADATA_TOKEN_URL, {
      headers: { "Metadata-Flavor": "Google" },
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { access_token?: string };
    return data.access_token ?? null;
  } catch {
    return null;
  }
}

function isFirestoreEnabled(): boolean {
  return process.env.FIRESTORE_ENABLED === "true" && Boolean(process.env.GOOGLE_CLOUD_PROJECT);
}

export async function saveSelfOptDoc(docId: string, payload: unknown): Promise<boolean> {
  if (!isFirestoreEnabled()) return false;
  const project = process.env.GOOGLE_CLOUD_PROJECT!;
  const token = await getAccessToken();
  if (!token) return false;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents/self_opt/${encodeURIComponent(docId)}`;
  try {
    const res = await fetch(url, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        fields: {
          json: { stringValue: JSON.stringify(payload) },
          updatedAt: { timestampValue: new Date().toISOString() },
        },
      }),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function loadSelfOptDocWithMeta<T>(docId: string): Promise<{ data: T; updateTime?: string } | null> {
  if (!isFirestoreEnabled()) return null;
  const project = process.env.GOOGLE_CLOUD_PROJECT!;
  const token = await getAccessToken();
  if (!token) return null;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents/self_opt/${encodeURIComponent(docId)}`;
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const doc = (await res.json()) as { updateTime?: string; fields?: { json?: { stringValue?: string } } };
    const raw = doc.fields?.json?.stringValue;
    return raw ? { data: JSON.parse(raw) as T, updateTime: doc.updateTime } : null;
  } catch {
    return null;
  }
}

export async function loadSelfOptDoc<T>(docId: string): Promise<T | null> {
  const loaded = await loadSelfOptDocWithMeta<T>(docId);
  return loaded ? loaded.data : null;
}

async function saveSelfOptDocWithPrecondition(
  docId: string,
  payload: unknown,
  updateTime?: string,
): Promise<{ ok: boolean; conflict: boolean }> {
  if (!isFirestoreEnabled()) return { ok: false, conflict: false };
  const project = process.env.GOOGLE_CLOUD_PROJECT!;
  const token = await getAccessToken();
  if (!token) return { ok: false, conflict: false };
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents:commit`;
  const name = `projects/${project}/databases/(default)/documents/self_opt/${docId}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        writes: [
          {
            currentDocument: updateTime ? { updateTime } : { exists: false },
            update: {
              name,
              fields: {
                json: { stringValue: JSON.stringify(payload) },
                updatedAt: { timestampValue: new Date().toISOString() },
              },
            },
          },
        ],
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return { ok: true, conflict: false };
    return { ok: false, conflict: res.status === 400 || res.status === 409 };
  } catch {
    return { ok: false, conflict: false };
  }
}

async function commitSelfOptCounters(docId: string, deltas: Record<string, number>): Promise<boolean> {
  if (!isFirestoreEnabled()) return false;
  const fieldTransforms = Object.entries(deltas)
    .filter(([, delta]) => Number.isInteger(delta) && delta !== 0)
    .map(([field, delta]) => ({
      fieldPath: formatFieldPath(field),
      increment: { integerValue: String(delta) },
    }));
  if (!fieldTransforms.length) return false;
  const project = process.env.GOOGLE_CLOUD_PROJECT!;
  const token = await getAccessToken();
  if (!token) return false;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents:commit`;
  const document = `projects/${project}/databases/(default)/documents/self_opt/${docId}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        writes: [{ transform: { document, fieldTransforms } }],
      }),
      signal: AbortSignal.timeout(3500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function seedSelfOptCountersIfMissing(
  docId: string,
  initialCounts: Record<string, number>,
): Promise<"created" | "exists" | "failed"> {
  if (!isFirestoreEnabled()) return "failed";
  const fields: Record<string, { integerValue: string }> = {};
  for (const [k, v] of Object.entries(initialCounts)) {
    if (Number.isInteger(v) && v > 0) {
      fields[k] = { integerValue: String(v) };
    }
  }
  if (!Object.keys(fields).length) return "failed";
  const project = process.env.GOOGLE_CLOUD_PROJECT!;
  const token = await getAccessToken();
  if (!token) return "failed";
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents:commit`;
  const name = `projects/${project}/databases/(default)/documents/self_opt/${docId}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        writes: [
          {
            currentDocument: { exists: false },
            update: { name, fields },
          },
        ],
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) return "created";
    if (res.status === 400 || res.status === 409) return "exists";
    return "failed";
  } catch {
    return "failed";
  }
}

async function loadSelfOptCounters(docId: string): Promise<Record<string, number> | null> {
  if (!isFirestoreEnabled()) return null;
  const project = process.env.GOOGLE_CLOUD_PROJECT!;
  const token = await getAccessToken();
  if (!token) return null;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents/self_opt/${encodeURIComponent(docId)}`;
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const doc = (await res.json()) as { fields?: Record<string, { integerValue?: string; doubleValue?: number }> };
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(doc.fields || {})) {
      const n = v?.integerValue !== undefined ? Number(v.integerValue) : Number(v?.doubleValue);
      if (Number.isFinite(n) && n >= 0) out[k] = Math.floor(n);
    }
    return out;
  } catch {
    return null;
  }
}

function serializeTelemetryToCounters(doc: MonthlyTelemetry): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const [p, v] of Object.entries(doc.human?.pageViews ?? {})) {
    if (v > 0) counts[encodeMonthlyCounterField("pageView", p)] = Math.floor(v);
  }
  for (const [e, v] of Object.entries(doc.human?.events ?? {})) {
    if (v > 0) counts[encodeMonthlyCounterField("event", e)] = Math.floor(v);
  }
  if ((doc.human?.lensSwitches?.human ?? 0) > 0) {
    counts[encodeMonthlyCounterField("lensHuman")] = Math.floor(doc.human.lensSwitches.human);
  }
  if ((doc.human?.lensSwitches?.agent ?? 0) > 0) {
    counts[encodeMonthlyCounterField("lensAgent")] = Math.floor(doc.human.lensSwitches.agent);
  }
  for (const [to, v] of Object.entries(doc.human?.experimentClicks ?? {})) {
    if (v > 0) counts[encodeMonthlyCounterField("experimentClick", to)] = Math.floor(v);
  }
  for (const [host, v] of Object.entries(doc.human?.outboundClicks ?? {})) {
    if (v > 0) counts[encodeMonthlyCounterField("outboundClick", host)] = Math.floor(v);
  }
  for (const [m, v] of Object.entries(doc.human?.scrollMilestones ?? {})) {
    if (v > 0) counts[encodeMonthlyCounterField("scrollMilestone", m)] = Math.floor(v);
  }
  for (const [ref, v] of Object.entries(doc.human?.referrers ?? {})) {
    if (v > 0) counts[encodeMonthlyCounterField("referrer", ref)] = Math.floor(v);
  }
  for (const [variant, metrics] of Object.entries(doc.human?.campaignVariants ?? {})) {
    const normalized = normalizeVariantKey(variant);
    if (!normalized) continue;
    for (const f of CAMPAIGN_FIELDS) {
      const val = metrics?.[f];
      if (typeof val === "number" && val > 0) {
        counts[encodeMonthlyCounterField("campaignVariant", normalized, f)] = Math.floor(val);
      }
    }
  }
  if ((doc.agents?.totalRequests ?? 0) > 0) {
    counts[encodeMonthlyCounterField("agentTotal")] = Math.floor(doc.agents.totalRequests);
  }
  if ((doc.agents?.errors4xx5xx ?? 0) > 0) {
    counts[encodeMonthlyCounterField("agentErrors")] = Math.floor(doc.agents.errors4xx5xx);
  }
  const latCount = Math.floor(doc.agents?.latencyCount ?? 0);
  if (latCount > 0) {
    counts[encodeMonthlyCounterField("agentLatencyCount")] = latCount;
    const latSum = Math.round((doc.agents?.avgLatencyMs ?? 0) * latCount);
    if (latSum > 0) counts[encodeMonthlyCounterField("agentLatencySumMs")] = latSum;
  }
  for (const [ag, v] of Object.entries(doc.agents?.byAgent ?? {})) {
    if (v > 0) counts[encodeMonthlyCounterField("byAgent", ag)] = Math.floor(v);
  }
  for (const [sf, v] of Object.entries(doc.agents?.bySurface ?? {})) {
    if (v > 0) counts[encodeMonthlyCounterField("bySurface", sf)] = Math.floor(v);
  }
  return counts;
}

function applyDecodedCounters(month: string, m: MonthlyTelemetry, fields: Record<string, number>) {
  let latSum = latencySums.get(month) ?? Math.round((m.agents.avgLatencyMs || 0) * (m.agents.latencyCount || 0));
  let latCount = m.agents.latencyCount || 0;

  for (const [rawField, rawVal] of Object.entries(fields)) {
    if (!Number.isFinite(rawVal) || rawVal < 0) continue;
    const val = Math.floor(rawVal);
    const decoded = decodeMonthlyCounterField(rawField);
    if (!decoded) continue;
    switch (decoded.kind) {
      case "lensHuman":
        m.human.lensSwitches.human = Math.max(m.human.lensSwitches.human, val);
        break;
      case "lensAgent":
        m.human.lensSwitches.agent = Math.max(m.human.lensSwitches.agent, val);
        break;
      case "agentTotal":
        m.agents.totalRequests = Math.max(m.agents.totalRequests, val);
        break;
      case "agentErrors":
        m.agents.errors4xx5xx = Math.max(m.agents.errors4xx5xx, val);
        break;
      case "agentLatencySumMs":
        latSum = Math.max(latSum, val);
        break;
      case "agentLatencyCount":
        latCount = Math.max(latCount, val);
        break;
      case "pageView":
        if (decoded.key) setMax(m.human.pageViews, decoded.key, val);
        break;
      case "event":
        if (decoded.key) setMax(m.human.events, decoded.key, val);
        break;
      case "experimentClick":
        if (decoded.key) setMax(m.human.experimentClicks, decoded.key, val);
        break;
      case "outboundClick":
        if (decoded.key) setMax(m.human.outboundClicks, decoded.key, val);
        break;
      case "scrollMilestone":
        if (decoded.key) setMax(m.human.scrollMilestones, decoded.key, val);
        break;
      case "referrer":
        if (decoded.key) setMax(m.human.referrers, decoded.key, val);
        break;
      case "byAgent":
        if (decoded.key) setMax(m.agents.byAgent, decoded.key, val);
        break;
      case "bySurface":
        if (decoded.key) setMax(m.agents.bySurface, decoded.key, val);
        break;
      case "campaignVariant":
        if (decoded.key && decoded.subField) {
          m.human.campaignVariants ??= {};
          if (!(decoded.key in m.human.campaignVariants) && Object.keys(m.human.campaignVariants).length >= 50) break;
          const bucket = (m.human.campaignVariants[decoded.key] ??= {
            pageViews: 0,
            serverLandingViews: 0,
            scroll25: 0,
            scroll50: 0,
            scroll75: 0,
            scroll100: 0,
          });
          bucket[decoded.subField] = Math.max(bucket[decoded.subField] ?? 0, val);
        }
        break;
    }
  }

  latencySums.set(month, latSum);
  m.agents.latencyCount = latCount;
  m.agents.avgLatencyMs = latCount > 0 ? Number((latSum / latCount).toFixed(1)) : 0;
}

function mergeLegacyDocIntoMonth(month: string, m: MonthlyTelemetry, legacy: MonthlyTelemetry) {
  if (legacy.month !== month) return;
  applyDecodedCounters(month, m, serializeTelemetryToCounters(legacy));
  const pending = getPendingCwv(month);
  for (const k of CWV_KEYS) {
    const remoteArr = Array.isArray(legacy.human?.cwvSamples?.[k]) ? legacy.human.cwvSamples[k] : [];
    const merged = [...remoteArr, ...pending[k]].filter((n) => Number.isFinite(n) && n >= 0);
    m.human.cwvSamples[k] = merged.slice(-MAX_CWV_SAMPLES);
  }
  if (legacy.updatedAt && legacy.updatedAt > m.updatedAt) {
    m.updatedAt = legacy.updatedAt;
  }
}

async function flushTelemetryDoc(month: string): Promise<void> {
  if (!isFirestoreEnabled()) return;
  if (inflightFlushes.has(month)) {
    dirtyFlushMonths.add(month);
    await inflightFlushes.get(month);
    return;
  }
  const task = (async () => {
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        const pending = getPendingCwv(month);
        const batchLengths = {
          lcpMs: pending.lcpMs.length,
          cls: pending.cls.length,
          inpMs: pending.inpMs.length,
          ttfbMs: pending.ttfbMs.length,
        };
        const batchSnapshot = {
          lcpMs: pending.lcpMs.slice(0, batchLengths.lcpMs),
          cls: pending.cls.slice(0, batchLengths.cls),
          inpMs: pending.inpMs.slice(0, batchLengths.inpMs),
          ttfbMs: pending.ttfbMs.slice(0, batchLengths.ttfbMs),
        };

        const remoteMeta = await loadSelfOptDocWithMeta<MonthlyTelemetry>(`telemetry-${month}`);
        const m = getMonthlyTelemetry(month);
        const merged: MonthlyTelemetry = structuredClone(m);
        if (remoteMeta?.data && remoteMeta.data.month === month) {
          applyDecodedCounters(month, merged, serializeTelemetryToCounters(remoteMeta.data));
          for (const k of CWV_KEYS) {
            const remoteArr = Array.isArray(remoteMeta.data.human?.cwvSamples?.[k]) ? remoteMeta.data.human.cwvSamples[k] : [];
            merged.human.cwvSamples[k] = [...remoteArr, ...batchSnapshot[k]]
              .filter((n) => Number.isFinite(n) && n >= 0)
              .slice(-MAX_CWV_SAMPLES);
          }
        } else {
          for (const k of CWV_KEYS) {
            merged.human.cwvSamples[k] = [...m.human.cwvSamples[k]].slice(-MAX_CWV_SAMPLES);
          }
        }

        const res = await saveSelfOptDocWithPrecondition(`telemetry-${month}`, merged, remoteMeta?.updateTime);
        if (res.ok) {
          for (const k of CWV_KEYS) {
            if (batchLengths[k] > 0) pending[k].splice(0, batchLengths[k]);
            m.human.cwvSamples[k] = [...merged.human.cwvSamples[k], ...pending[k]].slice(-MAX_CWV_SAMPLES);
          }
          break;
        }
        if (!res.conflict) break;
      }
    } finally {
      inflightFlushes.delete(month);
      if (dirtyFlushMonths.delete(month)) {
        scheduleFlush(month, 100);
      }
    }
  })();
  inflightFlushes.set(month, task);
  await task;
}

function scheduleFlush(month: string, delayMs = 250) {
  if (!isFirestoreEnabled()) return;
  if (flushTimers.has(month)) return;
  const timer = setTimeout(() => {
    flushTimers.delete(month);
    void flushTelemetryDoc(month);
  }, delayMs);
  flushTimers.set(month, timer);
}

export async function refreshTelemetryIfStale(month = currentMonthKey(), force = false): Promise<MonthlyTelemetry> {
  const m = getMonthlyTelemetry(month);
  if (!isFirestoreEnabled()) return m;
  const now = Date.now();
  if (!force && now - (lastTelemetryRefreshAt.get(month) ?? 0) < TELEMETRY_REFRESH_TTL_MS) {
    return m;
  }
  const existing = inflightTelemetryRefresh.get(month);
  if (existing) return existing;

  const task = (async () => {
    try {
      const [atomicLoaded, legacyMeta] = await Promise.all([
        loadSelfOptCounters(`monthly-counters-${month}`),
        loadSelfOptDocWithMeta<MonthlyTelemetry>(`telemetry-${month}`),
      ]);
      let atomicFields = atomicLoaded;
      const legacyDoc = legacyMeta?.data && legacyMeta.data.month === month ? legacyMeta.data : null;

      if (!atomicFields && legacyDoc) {
        const seedCounts = serializeTelemetryToCounters(legacyDoc);
        if (Object.keys(seedCounts).length > 0) {
          const seedStatus = await seedSelfOptCountersIfMissing(`monthly-counters-${month}`, seedCounts);
          if (seedStatus === "created") {
            atomicFields = seedCounts;
          } else if (seedStatus === "exists") {
            atomicFields = await loadSelfOptCounters(`monthly-counters-${month}`);
          }
        }
      }

      if (atomicFields) {
        applyDecodedCounters(month, m, atomicFields);
      }
      if (legacyDoc) {
        mergeLegacyDocIntoMonth(month, m, legacyDoc);
      }
      if (atomicFields || legacyDoc) {
        lastTelemetryRefreshAt.set(month, Date.now());
      }
      return m;
    } finally {
      inflightTelemetryRefresh.delete(month);
    }
  })();

  inflightTelemetryRefresh.set(month, task);
  return task;
}

export async function hydrateTelemetryFromFirestore() {
  await Promise.all([
    refreshTelemetryIfStale(currentMonthKey(), true),
    refreshAtomicCampaignCounters(true),
  ]);
}

const telemetryEventSchema = z.object({
  type: z.enum(["page_view", "lens_switch", "experiment_click", "outbound_click", "mcp_copy", "scroll_depth", "cwv"]),
  path: z.string().min(1).max(160).refine((p) => p.startsWith("/")),
  ts: z.number().int().positive().optional(),
  detail: z.record(z.string(), z.union([z.string().max(120), z.number(), z.boolean()])).optional(),
});

const telemetryBatchSchema = z.object({
  events: z.array(telemetryEventSchema).min(1).max(40),
});

export function agentTelemetryMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.path === "/healthz" || req.path === "/api/telemetry" || req.path.startsWith("/fonts/")) {
    next();
    return;
  }
  const ua = String(req.headers["user-agent"] || "");
  const accept = String(req.headers.accept || "");
  const agent = classifyAgent(ua, req.path, accept);
  if (!agent) {
    next();
    return;
  }
  const started = process.hrtime.bigint();
  res.once("finish", () => {
    const month = currentMonthKey();
    const m = getMonthlyTelemetry(month);
    const ms = Number(process.hrtime.bigint() - started) / 1_000_000;
    const latMs = Math.max(0, Math.round(ms));

    m.agents.totalRequests += 1;
    inc(m.agents.byAgent, agent);
    inc(m.agents.bySurface, req.path);
    if (res.statusCode >= 400) m.agents.errors4xx5xx += 1;
    const nextSum = (latencySums.get(month) ?? Math.round(m.agents.avgLatencyMs * m.agents.latencyCount)) + latMs;
    latencySums.set(month, nextSum);
    m.agents.latencyCount += 1;
    m.agents.avgLatencyMs = Number((nextSum / m.agents.latencyCount).toFixed(1));
    m.updatedAt = new Date().toISOString();

    const deltas: Record<string, number> = {
      [encodeMonthlyCounterField("agentTotal")]: 1,
      [encodeMonthlyCounterField("byAgent", agent)]: 1,
      [encodeMonthlyCounterField("bySurface", req.path)]: 1,
      [encodeMonthlyCounterField("agentLatencyCount")]: 1,
    };
    if (res.statusCode >= 400) addDelta(deltas, encodeMonthlyCounterField("agentErrors"), 1);
    if (latMs > 0) addDelta(deltas, encodeMonthlyCounterField("agentLatencySumMs"), latMs);
    void commitSelfOptCounters(`monthly-counters-${month}`, deltas);
  });
  next();
}

export function buildTelemetrySummary(month = currentMonthKey()) {
  const m = getMonthlyTelemetry(month);
  const totalPageViews = Object.values(m.human.pageViews).reduce((a, b) => a + b, 0);
  return {
    month: m.month,
    updatedAt: m.updatedAt,
    storage: isFirestoreEnabled() ? "firestore" : "in-memory",
    human: {
      totalPageViews,
      pageViews: m.human.pageViews,
      events: m.human.events,
      lensSwitches: m.human.lensSwitches,
      experimentClicks: m.human.experimentClicks,
      outboundClicks: m.human.outboundClicks,
      scrollMilestones: m.human.scrollMilestones,
      referrers: m.human.referrers,
      campaignVariants: m.human.campaignVariants ?? {},
      cwvP75: {
        lcpMs: p75(m.human.cwvSamples.lcpMs),
        cls: p75(m.human.cwvSamples.cls),
        inpMs: p75(m.human.cwvSamples.inpMs),
        ttfbMs: p75(m.human.cwvSamples.ttfbMs),
        sampleCount: m.human.cwvSamples.lcpMs.length,
      },
    },
    agents: {
      totalRequests: m.agents.totalRequests,
      byAgent: m.agents.byAgent,
      bySurface: m.agents.bySurface,
      errors4xx5xx: m.agents.errors4xx5xx,
      avgLatencyMs: m.agents.avgLatencyMs,
    },
  };
}

const ATOMIC_COUNTERS_DOC = "campaign-counters";
const ATOMIC_CACHE_TTL_MS = 60_000;
let atomicCountersCache: Record<string, number> = {};
let atomicCountersFetchedAt = 0;

function normalizeUtmSegment(v: unknown): string {
  if (typeof v !== "string") return "";
  return v.toLowerCase().replace(/-/g, "_").replace(/[^a-z0-9_]/g, "").slice(0, 40);
}

function normalizeVariantKey(rawVariant: unknown): string {
  if (typeof rawVariant !== "string") return "";
  return rawVariant.toLowerCase().replace(/-/g, "_").replace(/[^a-z0-9:_]/g, "").slice(0, 80);
}

export function atomicCounterField(variantKey: string, field: keyof CampaignVariantMetrics): string {
  return `${variantKey.toLowerCase().replace(/[^a-z0-9_]/g, "_")}__${field}`;
}

export async function refreshAtomicCampaignCounters(force = false): Promise<Record<string, number>> {
  const now = Date.now();
  if (!force && now - atomicCountersFetchedAt < ATOMIC_CACHE_TTL_MS) {
    return atomicCountersCache;
  }
  const loaded = await loadWetLabCounters(ATOMIC_COUNTERS_DOC);
  if (loaded) {
    atomicCountersCache = loaded;
    atomicCountersFetchedAt = now;
  }
  return atomicCountersCache;
}

export function getAtomicCampaignCounter(variantKey: string, field: keyof CampaignVariantMetrics): number {
  return atomicCountersCache[atomicCounterField(variantKey, field)] ?? 0;
}

function recordCampaignVariant(
  m: MonthlyTelemetry,
  rawVariant: unknown,
  field: keyof CampaignVariantMetrics,
  monthlyDeltas?: Record<string, number>,
) {
  const variant = normalizeVariantKey(rawVariant);
  if (!variant) return;
  m.human.campaignVariants ??= {};
  if (!(variant in m.human.campaignVariants) && Object.keys(m.human.campaignVariants).length >= 50) return;
  const bucket = (m.human.campaignVariants[variant] ??= {
    pageViews: 0,
    serverLandingViews: 0,
    scroll25: 0,
    scroll50: 0,
    scroll75: 0,
    scroll100: 0,
  });
  bucket[field] = (bucket[field] ?? 0) + 1;
  // Mirror atomically to Firestore so multi-region / multi-instance Cloud Run containers never clobber counts.
  const fieldKey = atomicCounterField(variant, field);
  atomicCountersCache[fieldKey] = Math.max(atomicCountersCache[fieldKey] ?? 0, bucket[field] ?? 0);
  void incrementWetLabCounter(ATOMIC_COUNTERS_DOC, fieldKey, 1);

  const monthlyField = encodeMonthlyCounterField("campaignVariant", variant, field);
  if (monthlyDeltas) {
    addDelta(monthlyDeltas, monthlyField, 1);
  } else {
    void commitSelfOptCounters(`monthly-counters-${m.month}`, { [monthlyField]: 1 });
  }
}

const BOT_UA_RE = /bot|crawler|spider|slurp|headless|preview|facebookexternalhit|linkedinbot|whatsapp|telegram|curl|wget|python-urllib|node-fetch|undici|axios/i;

export function recordServerCampaignLanding(req: Request): string | null {
  const ua = String(req.headers["user-agent"] || "");
  const accept = String(req.headers.accept || "");
  if (classifyAgent(ua, req.path, accept) || BOT_UA_RE.test(ua)) return null;
  const camp = normalizeUtmSegment(req.query.utm_campaign);
  const content = normalizeUtmSegment(req.query.utm_content);
  const variantKey = camp && content ? `${camp}:${content}` : (camp || content);
  if (!variantKey) return null;
  const month = currentMonthKey();
  const m = getMonthlyTelemetry(month);
  recordCampaignVariant(m, variantKey, "serverLandingViews");
  m.updatedAt = new Date().toISOString();
  return variantKey;
}

export function registerTelemetry(app: Express) {
  void hydrateTelemetryFromFirestore();
  app.use(agentTelemetryMiddleware);

  app.get("/telemetry.js", (_req, res) => {
    res.set("Cache-Control", "public, max-age=3600");
    res.type("text/javascript; charset=utf-8").send(telemetryScript);
  });

  app.post("/api/telemetry", (req: Request, res: Response) => {
    const parsed = telemetryBatchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid telemetry batch." });
      return;
    }
    const month = currentMonthKey();
    const m = getMonthlyTelemetry(month);
    const pending = getPendingCwv(month);
    const deltas: Record<string, number> = {};
    let hasCwv = false;

    for (const ev of parsed.data.events) {
      inc(m.human.events, ev.type);
      addDelta(deltas, encodeMonthlyCounterField("event", ev.type), 1);

      if (ev.type === "page_view") {
        inc(m.human.pageViews, ev.path);
        addDelta(deltas, encodeMonthlyCounterField("pageView", ev.path), 1);
        const refHost = typeof ev.detail?.refHost === "string" ? ev.detail.refHost : "";
        if (refHost) {
          inc(m.human.referrers, refHost);
          addDelta(deltas, encodeMonthlyCounterField("referrer", refHost), 1);
        }
        recordCampaignVariant(m, ev.detail?.variant, "pageViews", deltas);
      } else if (ev.type === "lens_switch") {
        if (ev.detail?.mode === "agent") {
          m.human.lensSwitches.agent += 1;
          addDelta(deltas, encodeMonthlyCounterField("lensAgent"), 1);
        } else {
          m.human.lensSwitches.human += 1;
          addDelta(deltas, encodeMonthlyCounterField("lensHuman"), 1);
        }
      } else if (ev.type === "experiment_click" && typeof ev.detail?.to === "string") {
        inc(m.human.experimentClicks, ev.detail.to);
        addDelta(deltas, encodeMonthlyCounterField("experimentClick", ev.detail.to), 1);
      } else if (ev.type === "outbound_click" && typeof ev.detail?.host === "string") {
        inc(m.human.outboundClicks, ev.detail.host);
        addDelta(deltas, encodeMonthlyCounterField("outboundClick", ev.detail.host), 1);
      } else if (ev.type === "scroll_depth" && typeof ev.detail?.pct === "number") {
        const label = `${ev.detail.pct}%`;
        inc(m.human.scrollMilestones, label);
        addDelta(deltas, encodeMonthlyCounterField("scrollMilestone", label), 1);
        if (ev.detail.pct === 25) recordCampaignVariant(m, ev.detail?.variant, "scroll25", deltas);
        else if (ev.detail.pct === 50) recordCampaignVariant(m, ev.detail?.variant, "scroll50", deltas);
        else if (ev.detail.pct === 75) recordCampaignVariant(m, ev.detail?.variant, "scroll75", deltas);
        else if (ev.detail.pct === 100) recordCampaignVariant(m, ev.detail?.variant, "scroll100", deltas);
      } else if (ev.type === "cwv" && ev.detail) {
        if (typeof ev.detail.lcpMs === "number" && ev.detail.lcpMs > 0) {
          pushSample(m.human.cwvSamples.lcpMs, ev.detail.lcpMs);
          pushSample(pending.lcpMs, ev.detail.lcpMs);
          hasCwv = true;
        }
        if (typeof ev.detail.cls === "number" && Number.isFinite(ev.detail.cls) && ev.detail.cls >= 0) {
          pushSample(m.human.cwvSamples.cls, ev.detail.cls);
          pushSample(pending.cls, ev.detail.cls);
          hasCwv = true;
        }
        if (typeof ev.detail.inpMs === "number" && ev.detail.inpMs > 0) {
          pushSample(m.human.cwvSamples.inpMs, ev.detail.inpMs);
          pushSample(pending.inpMs, ev.detail.inpMs);
          hasCwv = true;
        }
        if (typeof ev.detail.ttfbMs === "number" && ev.detail.ttfbMs > 0) {
          pushSample(m.human.cwvSamples.ttfbMs, ev.detail.ttfbMs);
          pushSample(pending.ttfbMs, ev.detail.ttfbMs);
          hasCwv = true;
        }
      }
    }
    m.updatedAt = new Date().toISOString();
    void commitSelfOptCounters(`monthly-counters-${month}`, deltas);
    if (hasCwv) scheduleFlush(month, 200);
    res.status(204).end();
  });

  app.get("/api/self-opt/summary", async (req: Request, res: Response) => {
    const month = typeof req.query.month === "string" && /^\d{4}-\d{2}$/.test(req.query.month)
      ? req.query.month
      : currentMonthKey();
    await refreshTelemetryIfStale(month);
    res.json(buildTelemetrySummary(month));
  });
}
