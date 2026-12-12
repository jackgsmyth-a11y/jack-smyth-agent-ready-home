import { readFileSync } from "node:fs";
import { timingSafeEqual } from "node:crypto";
import type { Express, Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { page } from "./site.js";
import { buildTelemetrySummary, loadSelfOptDoc, refreshTelemetryIfStale, saveSelfOptDoc } from "./telemetry.js";
import { getLiveCampaignTracker, refreshWetLabStateIfStale } from "./wet-lab.js";
import { buildFeedbackSummary, refreshFeedbackIfStale } from "./feedback.js";
import bundledHillclimbLedger from "../content/reflections/hillclimb-ledger.json";

// Autonomous Weekly Hillclimb & Reflection Engine.
// Computes a deterministic 4-metric fitness scorecard from live human UX + agent telemetry,
// enforces a data & experiment flight gate (ops-only vs full-hillclimb), and uses Gemini
// to grade prior cycles (keep/revert) and propose bounded Tier-1/Tier-2 optimisations.

const REFLECT_MODEL = "gemini-4-hydrogen";

export const MIN_VIEWS_FOR_UX_HILLCLIMB = 50;

export const AUTO_MERGE_ENABLED = false as const;

// Defense-in-depth: editorial, claim, schema, experiment, and governance files
// are strictly denied from any operational auto-apply pathway.
export const ALLOWED_TIER1_FILES = [
  "artifacts/home/src/telemetry-client.ts",
] as const;

export const DENIED_AUTO_APPLY_PATTERNS = [
  /site\.ts$/i,
  /index\.ts$/i,
  /knowledge\.ts$/i,
  /evidence\.ts$/i,
  /lab-protocol\.ts$/i,
  /mcp\.ts$/i,
  /research\.ts$/i,
  /wet-lab.*\.ts$/i,
  /experiments.*\.ts$/i,
  /self-opt\.ts$/i,
  /essay\.ts$/i,
  /back-2-brand\.ts$/i,
  /ai-smoothing\.ts$/i,
  /content-or-creator\.ts$/i,
  /EDITORIAL\.md$/i,
  /AGENTS\.md$/i,
  /^\.github\/workflows\//i,
] as const;

export function isAutoApplyAllowed(filePath: string): boolean {
  const normalized = filePath.replace(/^\/+/, "");
  if (DENIED_AUTO_APPLY_PATTERNS.some((re) => re.test(normalized))) return false;
  return (ALLOWED_TIER1_FILES as readonly string[]).includes(normalized);
}

export interface FitnessScorecard {
  month: string;
  computedAt: string;
  totalPageViews: number;
  paidLandingViews: number;
  paidScroll50RatePct: number | null;
  interactionRatePct: number | null;
  ttfbP75Ms: number | null;
  lcpP75Ms: number | null;
  agentSuccessRatePct: number | null;
  agentAvgLatencyMs: number;
  agentFeedbackTotal: number;
  agentFeedbackHighSeverity: number;
  compositeScore: number;
  bottlenecks: string[];
}

export interface HillclimbGate {
  mode: "ops-only" | "full-hillclimb";
  allowUxCopyEdits: boolean;
  activeFlight: boolean;
  flightName: string | null;
  minViewsRequired: number;
  currentViews: number;
  reason: string;
}

export function computeFitnessScorecard(
  telemetry = buildTelemetrySummary(),
  liveTracker = getLiveCampaignTracker(),
  feedback = buildFeedbackSummary(),
): FitnessScorecard {
  const views = telemetry.human.totalPageViews;
  const variants = Object.values(telemetry.human.campaignVariants ?? {});
  const memPaidLandingViews = variants.reduce(
    (sum, v) => sum + Math.max(v.pageViews || 0, v.serverLandingViews || 0),
    0,
  );
  const memPaidScroll50 = variants.reduce((sum, v) => sum + (v.scroll50 || 0), 0);
  const trackerJsLandings =
    (liveTracker.variants.variantA.landingViews || 0) +
    (liveTracker.variants.variantB.landingViews || 0);
  const trackerServerLandings =
    (liveTracker.variants.variantA.serverLandingViews || 0) +
    (liveTracker.variants.variantB.serverLandingViews || 0);
  const trackerPaidScroll50 =
    (liveTracker.variants.variantA.scroll50 || 0) +
    (liveTracker.variants.variantB.scroll50 || 0);
  const paidLandingViews = Math.max(memPaidLandingViews, trackerServerLandings, trackerJsLandings);
  const paidScroll50 = Math.max(memPaidScroll50, trackerPaidScroll50);
  const paidScroll50RatePct = paidLandingViews > 0
    ? Number(((paidScroll50 / paidLandingViews) * 100).toFixed(1))
    : null;

  const totalInteractions =
    (telemetry.human.lensSwitches.human || 0) +
    (telemetry.human.lensSwitches.agent || 0) +
    Object.values(telemetry.human.experimentClicks || {}).reduce((a, b) => a + b, 0) +
    Object.values(telemetry.human.outboundClicks || {}).reduce((a, b) => a + b, 0);
  const interactionRatePct = views > 0
    ? Number(((totalInteractions / views) * 100).toFixed(1))
    : null;

  const ttfb = telemetry.human.cwvP75.ttfbMs;
  const lcp = telemetry.human.cwvP75.lcpMs;
  const agentReqs = telemetry.agents.totalRequests;
  const agentSuccessRatePct = agentReqs > 0
    ? Number((((Math.max(0, agentReqs - telemetry.agents.errors4xx5xx)) / agentReqs) * 100).toFixed(1))
    : null;

  // Component scores (0–100 each)
  const speedScore = (() => {
    if (ttfb == null && lcp == null) return 75;
    const ttfbScore = ttfb == null ? 80 : Math.max(0, Math.min(100, Math.round(100 - Math.max(0, ttfb - 400) / 20)));
    const lcpScore = lcp == null ? 80 : Math.max(0, Math.min(100, Math.round(100 - Math.max(0, lcp - 1200) / 25)));
    return Math.round((ttfbScore + lcpScore) / 2);
  })();
  const paidFunnelBroken = liveTracker.funnelHealth?.status === "alert-funnel-drop";
  const paidScore = paidFunnelBroken
    ? 15
    : paidScroll50RatePct == null
      ? 50
      : Math.min(100, Math.round(paidScroll50RatePct * 2));
  const engageScore = interactionRatePct == null ? 50 : Math.min(100, Math.round(interactionRatePct * 2.5));
  const agentScore = agentSuccessRatePct == null ? 85 : Math.round(agentSuccessRatePct);

  const compositeScore = Math.round(
    speedScore * 0.35 + paidScore * 0.25 + engageScore * 0.20 + agentScore * 0.20,
  );

  const bottlenecks: string[] = [];
  if (ttfb != null && ttfb > 800) bottlenecks.push(`High TTFB p75 (${ttfb}ms — likely Cloud Run cold starts)`);
  if (lcp != null && lcp > 2500) bottlenecks.push(`Slow LCP p75 (${lcp}ms)`);
  if (paidFunnelBroken) {
    bottlenecks.push(liveTracker.funnelHealth.message);
  }
  if (paidLandingViews >= 10 && (paidScroll50RatePct ?? 0) < 15) {
    bottlenecks.push(`Low paid >50% scroll rate (${paidScroll50RatePct}% across ${paidLandingViews} UTM landings)`);
  }
  if (agentReqs >= 10 && (agentSuccessRatePct ?? 100) < 90) {
    bottlenecks.push(`Agent/crawler 4xx/5xx rate elevated (${agentSuccessRatePct}% 2xx)`);
  }
  const highFeedback = feedback.bySeverity.high || 0;
  if (highFeedback > 0) {
    bottlenecks.push(`${highFeedback} high-severity agent feedback report${highFeedback === 1 ? "" : "s"} — inspect /api/feedback/inbox`);
  } else {
    const topSurface = Object.entries(feedback.bySurface).sort((a, b) => b[1] - a[1])[0];
    if (topSurface && topSurface[1] >= 3) {
      bottlenecks.push(`Repeated agent feedback on ${topSurface[0]} (${topSurface[1]} reports) — inspect /api/feedback/inbox`);
    }
  }

  return {
    month: telemetry.month,
    computedAt: new Date().toISOString(),
    totalPageViews: views,
    paidLandingViews,
    paidScroll50RatePct,
    interactionRatePct,
    ttfbP75Ms: ttfb,
    lcpP75Ms: lcp,
    agentSuccessRatePct,
    agentAvgLatencyMs: telemetry.agents.avgLatencyMs,
    agentFeedbackTotal: feedback.totalSubmissions,
    agentFeedbackHighSeverity: highFeedback,
    compositeScore,
    bottlenecks,
  };
}

export function evaluateHillclimbGate(
  telemetry = buildTelemetrySummary(),
  liveTracker = getLiveCampaignTracker(),
): HillclimbGate {
  const activeFlight = liveTracker.stage === "live";
  const currentViews = telemetry.human.totalPageViews;
  if (activeFlight) {
    return {
      mode: "ops-only",
      allowUxCopyEdits: false,
      activeFlight: true,
      flightName: liveTracker.campaignName,
      minViewsRequired: MIN_VIEWS_FOR_UX_HILLCLIMB,
      currentViews,
      reason: `Active A/B flight ("${liveTracker.campaignName}") — UX/copy edits locked to protect experiment validity; ops & performance fixes allowed.`,
    };
  }
  if (currentViews < MIN_VIEWS_FOR_UX_HILLCLIMB) {
    return {
      mode: "ops-only",
      allowUxCopyEdits: false,
      activeFlight: false,
      flightName: null,
      minViewsRequired: MIN_VIEWS_FOR_UX_HILLCLIMB,
      currentViews,
      reason: `Sample gate: ${currentViews}/${MIN_VIEWS_FOR_UX_HILLCLIMB} views — ops & performance fixes only until volume reaches threshold.`,
    };
  }
  return {
    mode: "full-hillclimb",
    allowUxCopyEdits: true,
    activeFlight: false,
    flightName: null,
    minViewsRequired: MIN_VIEWS_FOR_UX_HILLCLIMB,
    currentViews,
    reason: `Gate open (${currentViews} views, no conflicting flight) — 1 bounded Tier-1 UX/SEO/performance hillclimb change unlocked.`,
  };
}

export interface OptimisationProposal {
  id: string;
  area: "seo-ai" | "ux-copy" | "performance" | "agent-surface";
  title: string;
  hypothesis: string;
  targetMetric: string;
  tier: "tier-1-auto" | "tier-2-review";
  files: string[];
  status: "proposed" | "deployed" | "kept" | "reverted";
}

export interface MonthlyReflection {
  month: string;
  generatedAt: string;
  model: string;
  summary: string;
  humanInsights: string[];
  agentInsights: string[];
  previousCycleVerdict: string;
  proposals: OptimisationProposal[];
}

const reflectionSchema = z.object({
  summary: z.string().min(20).max(1200),
  humanInsights: z.array(z.string().min(5).max(400)).min(1).max(5),
  agentInsights: z.array(z.string().min(5).max(400)).min(1).max(5),
  previousCycleVerdict: z.string().min(5).max(600),
  proposals: z.array(
    z.object({
      id: z.string().min(2).max(60),
      area: z.enum(["seo-ai", "ux-copy", "performance", "agent-surface"]),
      title: z.string().min(5).max(160),
      hypothesis: z.string().min(10).max(600),
      targetMetric: z.string().min(3).max(200),
      tier: z.enum(["tier-1-auto", "tier-2-review"]),
      files: z.array(z.string().min(1).max(160)).min(1).max(6),
    }),
  ).min(1).max(3),
});

const INITIAL_REFLECTION: MonthlyReflection = {
  month: "2026-11",
  generatedAt: "2026-11-23T00:00:00.000Z",
  model: "baseline-audit",
  summary:
    "Baseline launch audit completed: Domain property verified in Google Search Console with AI search inclusion enabled, sitemap submitted, all experiment pages queued for indexing, and privacy-first page performance and crawler monitoring activated.",
  humanInsights: [
    "Core Web Vitals (LCP, INP, CLS, TTFB), scroll depth, and experiment interactions are now tracked via lightweight batched browser signals.",
    "Experiment click-throughs and scroll milestones (25%–100%) establish the baseline for December's first scheduled reflection.",
  ],
  agentInsights: [
    "robots.txt, sitemap.xml, structured Schema.org metadata, and large social preview cards are live for Google AI Overviews and AI Mode.",
    "Server logs now track aggregate visits and response times from Google, OpenAI, Anthropic, and Perplexity crawlers alongside MCP and Markdown routes.",
  ],
  previousCycleVerdict: "Baseline cycle — no prior proposed changes to grade yet.",
  proposals: [
    {
      id: "opt-2026-11-schema-og",
      area: "seo-ai",
      title: "Structured metadata and large preview cards for AI search",
      hypothesis:
        "Adding ProfilePage, Article, and BreadcrumbList metadata plus a large social preview card supports structured previews where search engines honour OG and schema metadata.",
      targetMetric: "Valid Search Console enhancements and AI Overview / Search click-through rate",
      tier: "tier-1-auto",
      files: ["artifacts/home/src/site.ts", "artifacts/home/src/index.ts"],
      status: "deployed",
    },
    {
      id: "opt-2026-11-telemetry",
      area: "ux-copy",
      title: "Zero-PII page performance and AI crawler monitoring",
      hypothesis:
        "Capturing real-user Core Web Vitals, scroll depth, experiment clicks, and AI crawler traffic gives the weekly review loop concrete evidence instead of guesswork.",
      targetMetric: "Weekly review grounded in real human + agent telemetry",
      tier: "tier-1-auto",
      files: ["artifacts/home/src/telemetry.ts", "artifacts/home/src/telemetry-client.ts"],
      status: "deployed",
    },
  ],
};

const REFLECTIONS_REFRESH_TTL_MS = 30_000;
let reflections: MonthlyReflection[] = [INITIAL_REFLECTION];
let lastReflectionsFetchedAt = 0;
let inflightReflectionsRefresh: Promise<void> | null = null;

export interface HillclimbRun {
  week: string;
  month: string;
  capturedAt: string;
  source?: string;
  scorecard?: {
    compositeScore?: number;
    totalPageViews?: number;
    paidLandingViews?: number;
    paidScroll50RatePct?: number | null;
    ttfbP75Ms?: number | null;
    lcpP75Ms?: number | null;
    agentSuccessRatePct?: number | null;
    agentAvgLatencyMs?: number;
  };
  gate?: {
    mode?: string;
    reason?: string;
  };
  previousCycleGrade?: {
    outcome?: string;
    deltaComposite?: number;
    note?: string;
  };
  tier?: string;
  patchApplied?: boolean;
  patch?: {
    file?: string;
    title?: string;
    hypothesis?: string;
    targetMetric?: string;
  } | null;
  skipReason?: string | null;
  reflectionSummary?: string | null;
}

function loadHillclimbRuns(): HillclimbRun[] {
  try {
    const raw = readFileSync(new URL("../content/reflections/hillclimb-ledger.json", import.meta.url), "utf8");
    const parsed = JSON.parse(raw) as { runs?: HillclimbRun[] };
    if (Array.isArray(parsed?.runs)) return parsed.runs;
  } catch {
    // Fallback to build-time bundled ledger when content/ is not present on disk.
  }
  const fallback = bundledHillclimbLedger as { runs?: HillclimbRun[] };
  return Array.isArray(fallback?.runs) ? fallback.runs : [];
}

function mergeReflections(remote: MonthlyReflection[], local: MonthlyReflection[]): MonthlyReflection[] {
  const byMonth = new Map<string, MonthlyReflection>();
  for (const r of [...remote, ...local]) {
    if (!r?.month) continue;
    const prev = byMonth.get(r.month);
    if (!prev || (r.generatedAt && r.generatedAt > prev.generatedAt)) {
      byMonth.set(r.month, r);
    }
  }
  return Array.from(byMonth.values())
    .sort((a, b) => b.month.localeCompare(a.month))
    .slice(0, 24);
}

export async function refreshReflectionsIfStale(force = false): Promise<void> {
  if (process.env.FIRESTORE_ENABLED !== "true" || !process.env.GOOGLE_CLOUD_PROJECT) return;
  const now = Date.now();
  if (!force && now - lastReflectionsFetchedAt < REFLECTIONS_REFRESH_TTL_MS) return;
  if (inflightReflectionsRefresh) {
    await inflightReflectionsRefresh;
    return;
  }
  inflightReflectionsRefresh = (async () => {
    try {
      const saved = await loadSelfOptDoc<{ reflections: MonthlyReflection[] }>("reflections-log");
      if (saved?.reflections?.length) {
        reflections = mergeReflections(saved.reflections, reflections);
        lastReflectionsFetchedAt = Date.now();
      }
    } finally {
      inflightReflectionsRefresh = null;
    }
  })();
  await inflightReflectionsRefresh;
}

async function hydrateReflections() {
  await refreshReflectionsIfStale(true);
}

function fmtMetric(value: number | null | undefined, unit: string): string {
  return value != null && Number.isFinite(value) ? `${value}${unit}` : "n/a";
}

function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) throw new Error("No JSON object found");
  return JSON.parse(candidate.slice(start, end + 1));
}

function formatFeedbackPulse(feedback = buildFeedbackSummary()): string {
  if (!feedback.totalSubmissions) return "0 reports (listening on /api/feedback & /feedback/mcp)";
  const topCat = Object.entries(feedback.byCategory).sort((a, b) => b[1] - a[1])[0];
  const topSurf = Object.entries(feedback.bySurface).sort((a, b) => b[1] - a[1])[0];
  const parts = [`${feedback.totalSubmissions} report${feedback.totalSubmissions === 1 ? "" : "s"}`];
  if (feedback.bySeverity.high) parts.push(`${feedback.bySeverity.high} high-severity`);
  if (topCat) parts.push(`top category: ${topCat[0]} (${topCat[1]})`);
  if (topSurf) parts.push(`top surface: ${topSurf[0]} (${topSurf[1]})`);
  if (feedback.averageRating != null) parts.push(`avg rating: ${feedback.averageRating}/5`);
  return parts.join(" · ");
}

function humanizeSkipReason(run: HillclimbRun): string {
  const raw = (run.skipReason || "").trim();
  if (!raw) return "Snapshot recorded.";
  if (/GEMINI_API_KEY/i.test(raw)) {
    return "Baseline snapshot recorded; automated proposal drafting was paused during initial setup.";
  }
  let cleaned = raw
    .replace(
      /Current gate is ops-only \(\d+\/50 views in \d{4}-\d{2}\)/i,
      "Captured in ops-only mode (below the 50-view UX review threshold at snapshot time)",
    )
    .replace(
      /\(\d+\/50 views,\s*0 bottlenecks reported\)/i,
      "(below the 50-view UX review threshold at snapshot time, 0 bottlenecks reported)",
    )
    .replace(/\b\d+\/50 views\b/gi, "below the 50-view UX review threshold at snapshot time")
    .replace(
      /\(2\.5% paid >50% scroll rate\)/i,
      "(2.5% paid >50% scroll rate across an early weekly rolling telemetry window—a separate denominator from Cycle 01's closed paid-flight cohort, which settled at 6.3% vs. 3.8%)",
    )
    .replace(
      /Existing telemetry-client\.ts[\s\S]*?already cover beacon reliability and caching hygiene\.?/i,
      "Core telemetry and caching hygiene are already in place.",
    )
    .replace(/\b[a-z0-9_-]+\.(?:ts|mjs|js|json)\b/gi, "core telemetry and caching");
  return cleaned;
}

function reflectionsMarkdown(base: string): string {
  const telemetry = buildTelemetrySummary();
  const feedback = buildFeedbackSummary();
  const scorecard = computeFitnessScorecard(telemetry, undefined, feedback);
  const gate = evaluateHillclimbGate(telemetry);
  const hillclimbRuns = loadHillclimbRuns();
  const L: string[] = [
    "# Self-Optimising Reflection Log — jacksmyth.fyi",
    "",
    `Canonical page: ${base}/reflections`,
    `Live telemetry API: ${base}/api/self-opt/summary`,
    `Live fitness & gate API: ${base}/api/self-opt/fitness`,
    `Optional agent feedback summary: ${base}/api/feedback`,
    "",
    "Engineering note: this site records zero-PII human UX metrics (Core Web Vitals, scroll depth, experiment clicks) and AI crawler/MCP telemetry, runs a weekly check via GitHub Actions, grades prior changes (keep/revert), and opens proposal-only pull requests verified by CI for manual review. No change ships without statistical volume and manual sign-off—quiet weeks stay deliberately in ops-only observation mode and record zero patches by design.",
    "",
    `## Current Pulse & Fitness Scorecard (${telemetry.month})`,
    `- Composite fitness score: ${scorecard.compositeScore}/100`,
    `- Hillclimb gate: ${gate.mode} (${gate.reason})`,
    `- Human page views: ${telemetry.human.totalPageViews} (paid UTM landings: ${scorecard.paidLandingViews}, paid >50% scroll: ${fmtMetric(scorecard.paidScroll50RatePct, "%")})`,
    `- Core Web Vitals (p75): TTFB=${fmtMetric(telemetry.human.cwvP75.ttfbMs, "ms")}, LCP=${fmtMetric(telemetry.human.cwvP75.lcpMs, "ms")}, INP=${fmtMetric(telemetry.human.cwvP75.inpMs, "ms")}, CLS=${telemetry.human.cwvP75.cls ?? "n/a"}`,
    `- Agent & crawler requests: ${telemetry.agents.totalRequests} (${scorecard.agentSuccessRatePct != null ? `${scorecard.agentSuccessRatePct}% 2xx` : "n/a"}, avg ${telemetry.agents.avgLatencyMs}ms, errors=${telemetry.agents.errors4xx5xx})`,
    `- Agent feedback (aggregate only): ${formatFeedbackPulse(feedback)}`,
    ...(scorecard.bottlenecks.length ? [`- Active bottlenecks: ${scorecard.bottlenecks.join("; ")}`] : []),
    "",
  ];
  if (hillclimbRuns.length) {
    L.push(
      "## Weekly Hillclimb Ledger",
      "_Note: weekly rolling telemetry windows use different denominators from closed Living Lab paid-flight cohorts (for example, Cycle 01 settled at 6.3% vs. 3.8% >50% scroll). Quiet weeks below 50 views stay in ops-only observation mode with zero automated patches by design._",
      "",
    );
    for (const run of hillclimbRuns.slice(0, 8)) {
      const outcome = run.patchApplied && run.patch
        ? `[${run.tier ?? "tier-1-auto"}] Proposed: ${run.patch.title} — ${run.patch.hypothesis ?? ""}`
        : `[${run.tier ?? "tier-0-ops"}] No patch (${humanizeSkipReason(run)})`;
      L.push(
        `- **${run.week}** (${run.month}) · Fitness ${run.scorecard?.compositeScore ?? "n/a"}/100 · Gate \`${run.gate?.mode ?? "ops-only"}\` · Grade: ${run.previousCycleGrade?.outcome ?? "n/a"} — ${outcome}`,
      );
    }
    L.push("");
  }
  for (const r of reflections) {
    L.push(`## Reflection ${r.month} (${r.model})`, r.summary, "", `Previous cycle verdict: ${r.previousCycleVerdict}`, "");
    L.push("### Proposals");
    for (const p of r.proposals) {
      L.push(`- [${p.status}] (${p.tier}) **${p.title}** — ${p.hypothesis} (Target: ${p.targetMetric})`);
    }
    L.push("");
  }
  return L.join("\n") + "\n";
}

function reflectionsBody() {
  const t = buildTelemetrySummary();
  const feedback = buildFeedbackSummary();
  const scorecard = computeFitnessScorecard(t, undefined, feedback);
  const gate = evaluateHillclimbGate(t);
  const hillclimbRuns = loadHillclimbRuns();
  const agentList = Object.entries(t.agents.byAgent)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `<span>${esc(k)} · ${v}</span>`)
    .join("") || "<span>Listening for crawlers &amp; MCP clients…</span>";

  const isLowTrafficOps = gate.mode === "ops-only";
  const statusHeadline = isLowTrafficOps
    ? "Ops-only observation mode: low-traffic weeks intentionally log zero automated changes until sample gates clear."
    : `Full review gate open (${t.human.totalPageViews} monthly views; no active paid flight) — bounded proposal-only reviews enabled.`;

  return `<div class="experiment" data-experiment="self-optimising-loop">
  <div class="crumb"><a href="/">Jack Smyth</a><span>/</span><span>Self-Optimising Reflections</span></div>
  <h1>How this site checks itself.</h1>
  <p class="deck">An honest engineering observation ledger for how jacksmyth.fyi checks Core Web Vitals, reading depth, and crawler health via weekly draft pull requests. Ops-only observation mode: low-traffic weeks intentionally log zero automated changes until sample gates clear.</p>
  <section id="pulse">
    <div class="section-top"><div><h2>Current observation status (${esc(t.month)}).</h2></div><p class="quiet">Review mode: <code>${esc(gate.mode)}</code></p></div>
    <article class="surface">
      <p><strong>${esc(statusHeadline)}</strong></p>
      <p class="quiet">Sample gate requires at least ${gate.minViewsRequired} monthly views with no active paid flight before UX or copy proposals open. Every draft pull request stays proposal-only until I review and approve it.</p>
    </article>
    <details class="agent-box">
      <summary>Inspect raw current-window telemetry &amp; fitness scorecard (${esc(t.month)})</summary>
      <p class="quiet">Fitness: <strong>${scorecard.compositeScore}/100</strong> · <strong>Review status (${esc(gate.mode)}):</strong> ${esc(gate.reason)}</p>
      <div class="split">
        <article class="surface">
          <h3>Human experience</h3>
          <p><strong>${t.human.totalPageViews}</strong> page views (current window) · Paid &gt;50% scroll: <strong>${esc(fmtMetric(scorecard.paidScroll50RatePct, "%"))}</strong></p>
          <div class="gb-meta">
            <span>TTFB p75 · ${t.human.cwvP75.ttfbMs != null ? `${t.human.cwvP75.ttfbMs}ms` : "collecting"}</span>
            <span>LCP p75 · ${t.human.cwvP75.lcpMs != null ? `${t.human.cwvP75.lcpMs}ms` : "collecting"}</span>
            <span>INP p75 · ${t.human.cwvP75.inpMs != null ? `${t.human.cwvP75.inpMs}ms` : "collecting"}</span>
            <span>CLS p75 · ${t.human.cwvP75.cls ?? "collecting"}</span>
          </div>
        </article>
        <article class="surface">
          <h3>Agent &amp; crawler surface</h3>
          <p><strong>${t.agents.totalRequests}</strong> crawler / MCP hits · <strong>${t.agents.avgLatencyMs}ms</strong> avg latency · <strong>${t.agents.errors4xx5xx}</strong> errors</p>
          <p class="quiet">Agent feedback: ${esc(formatFeedbackPulse(feedback))}</p>
          <div class="gb-meta">${agentList}</div>
        </article>
      </div>
    </details>
  </section>
  ${hillclimbRuns.length ? `<section id="ledger">
    <h2>Weekly hillclimb runs.</h2>
    <p class="quiet">Weekly rolling telemetry windows use separate denominators from closed <a href="/experiments/field-lab">Living Lab</a> paid-flight cohorts (Cycle 01 settled at 6.3% vs. 3.8% &gt;50% scroll). Low-volume weeks deliberately remain in <code>ops-only</code> observation mode with zero automated patches.</p>
    <details class="agent-box">
      <summary>Inspect ${hillclimbRuns.slice(0, 8).length} archived weekly cycle snapshots (ops-only log)</summary>
      ${hillclimbRuns.slice(0, 8).map((run) => {
        const snapDate = run.capturedAt ? run.capturedAt.slice(0, 10) : run.month;
        return `<article class="surface">
        <div class="section-top"><h3>${esc(run.week)} · snapshot ${esc(snapDate)}</h3><span class="quiet">Fitness ${run.scorecard?.compositeScore ?? "n/a"}/100 · ${esc(run.gate?.mode ?? "ops-only")}</span></div>
        <p>${esc(run.previousCycleGrade?.note ?? "Weekly snapshot recorded.")}</p>
        <p class="quiet"><strong>${run.patchApplied && run.patch ? `Proposed (${esc(run.tier ?? "tier-1-auto")}): ${esc(run.patch.title ?? "")}` : `No code patch (${esc(run.tier ?? "tier-0-ops")}):`}</strong> ${esc(run.patchApplied && run.patch ? (run.patch.hypothesis ?? "") : humanizeSkipReason(run))}</p>
        ${run.reflectionSummary ? `<p class="quiet"><strong>Reflection:</strong> ${esc(run.reflectionSummary)}</p>` : ""}
      </article>`;
      }).join("")}
    </details>
  </section>` : ""}
  <section id="log">
    <h2>What the loop observed &amp; proposed.</h2>
    ${reflections.map((r) => `<article class="surface">
      <div class="section-top"><h3>${esc(r.month)} Reflection</h3><span class="quiet">${esc(r.model)}</span></div>
      <p>${esc(r.summary)}</p>
      <p class="quiet"><strong>Prior cycle verdict:</strong> ${esc(r.previousCycleVerdict)}</p>
      <ul class="reasons">${r.proposals.map((p) => `<li><b>[${esc(p.status)}] ${esc(p.title)}</b><br>${esc(p.hypothesis)}<br><small>Target: ${esc(p.targetMetric)}</small></li>`).join("")}</ul>
    </article>`).join("")}
  </section>
  <section class="method" id="guardrails">
    <h2>Guarded by design.</h2>
    <p>Weekly runs compare UX, Core Web Vitals, and crawler telemetry against the prior baseline, respect any active experiment flight, and open draft pull requests checked by the automated verification suite. Nothing merges automatically—I review every change before it goes live.</p>
    <p><a href="/reflections.md">Markdown log</a> · <a href="/api/self-opt/summary">Telemetry JSON</a> · <a href="/api/self-opt/fitness">Fitness JSON</a></p>
  </section>
  <div class="next">
    <div><a href="/experiments/field-lab">Explore the Living Lab →</a></div>
    <div><a href="/research">Read the evidence catalogue →</a></div>
  </div>
</div>`;
}

const reflectRequestSchema = z
  .object({
    month: z
      .string()
      .regex(/^\d{4}-\d{2}$/, "month must be formatted as YYYY-MM")
      .refine((m) => {
        const mm = Number(m.slice(5, 7));
        return mm >= 1 && mm <= 12;
      }, "month must be a valid calendar month (01–12)")
      .optional(),
    gscSummary: z.string().max(4000).optional(),
  })
  .strict();

export function registerSelfOpt(app: Express, origin: (req: Request) => string) {
  void hydrateReflections();

  app.get("/reflections", async (req, res) => {
    await Promise.all([
      refreshWetLabStateIfStale(),
      refreshTelemetryIfStale(),
      refreshFeedbackIfStale(),
      refreshReflectionsIfStale(),
    ]);
    res.vary("Accept");
    res.set("Link", '</reflections.md>; rel="alternate"; type="text/markdown"');
    if ((req.headers.accept || "").includes("text/markdown")) {
      res.type("text/markdown; charset=utf-8").send(reflectionsMarkdown(origin(req)));
      return;
    }
    res.type("html").send(
      page(
        origin(req),
        {
          path: "/reflections",
          title: "Self-Optimising Reflections — Jack Smyth",
          description:
            "Live human UX, Core Web Vitals, and AI crawler telemetry powering weekly proposal-only site reviews on jacksmyth.fyi.",
          body: reflectionsBody(),
        },
        res.locals.nonce,
      ),
    );
  });

  app.get("/reflections.md", async (req, res) => {
    await Promise.all([
      refreshWetLabStateIfStale(),
      refreshTelemetryIfStale(),
      refreshFeedbackIfStale(),
      refreshReflectionsIfStale(),
    ]);
    res.type("text/markdown; charset=utf-8").send(reflectionsMarkdown(origin(req)));
  });

  app.get("/api/self-opt/reflections", async (_req, res) => {
    await refreshReflectionsIfStale();
    res.json({ reflections, hillclimbRuns: loadHillclimbRuns() });
  });

  app.get("/api/self-opt/fitness", async (req, res) => {
    const month = typeof req.query.month === "string" && /^\d{4}-\d{2}$/.test(req.query.month)
      ? req.query.month
      : undefined;
    await Promise.all([
      refreshWetLabStateIfStale(),
      refreshTelemetryIfStale(month),
      refreshFeedbackIfStale(),
      refreshReflectionsIfStale(),
    ]);
    const telemetry = buildTelemetrySummary(month);
    const agentFeedback = buildFeedbackSummary();
    const scorecard = computeFitnessScorecard(telemetry, undefined, agentFeedback);
    const gate = evaluateHillclimbGate(telemetry);
    const hillclimbRuns = loadHillclimbRuns();
    res.json({
      scorecard,
      gate,
      agentFeedback,
      allowedTier1Files: ALLOWED_TIER1_FILES,
      autoMergeEnabled: AUTO_MERGE_ENABLED,
      proposalOnlyGovernance: true,
      latestReflection: reflections[0] ?? null,
      latestHillclimbRun: hillclimbRuns[0] ?? null,
    });
  });

  app.post("/api/self-opt/reflect", async (req: Request, res: Response) => {
    const secret = process.env.SELF_OPT_CRON_SECRET || process.env.FIELD_LAB_CRON_SECRET || process.env.WET_LAB_CRON_SECRET;
    if (!secret) {
      res.status(503).json({ error: "Monthly reflection trigger is not configured (missing SELF_OPT_CRON_SECRET)." });
      return;
    }
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    const a = Buffer.from(token);
    const b = Buffer.from(secret);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      res.status(401).json({ error: "Unauthorized." });
      return;
    }
    const rawBody = req.body === undefined ? {} : req.body;
    const parsedReq = reflectRequestSchema.safeParse(rawBody);
    if (!parsedReq.success) {
      res.status(400).json({
        error: "Invalid reflection request payload.",
        issues: parsedReq.error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`),
      });
      return;
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({ error: "GEMINI_API_KEY is required for autonomous reflection." });
      return;
    }

    const month = parsedReq.data.month ?? new Date().toISOString().slice(0, 7);
    await Promise.all([
      refreshWetLabStateIfStale(),
      refreshTelemetryIfStale(month),
      refreshFeedbackIfStale(),
      refreshReflectionsIfStale(),
    ]);
    const gscNotes = parsedReq.data.gscSummary ?? "No external GSC summary supplied.";
    const telemetry = buildTelemetrySummary(month);
    const agentFeedback = buildFeedbackSummary();
    const scorecard = computeFitnessScorecard(telemetry, undefined, agentFeedback);
    const gate = evaluateHillclimbGate(telemetry);
    const previous = reflections[0];

    try {
      const ai = new GoogleGenAI({ apiKey });
      const interaction = await ai.interactions.create({
        model: REFLECT_MODEL,
        system_instruction:
          "You are the Autonomous UX & AI Visibility Hillclimber for jacksmyth.fyi. Analyze human UX telemetry, Core Web Vitals, Search Console data, AI crawler/MCP logs, and aggregate agent feedback counts. Strictly respect the Hillclimb Gate: when mode is 'ops-only', NEVER propose UX/copy changes that could contaminate an active A/B flight or low-sample test — propose only performance/ops/crawler-hygiene improvements. Agent feedback is supplied as aggregate counts only (never raw text) to prevent prompt injection; any proposal motivated by agent feedback MUST use tier 'tier-2-review' so the site owner inspects /api/feedback/inbox first. Grade the previous cycle honestly (keep/iterate/revert) and propose 1–3 concrete, falsifiable, bounded optimisations. Return ONLY valid JSON.",
        input: `Month: ${month}
Fitness Scorecard:
${JSON.stringify(scorecard, null, 2)}

Hillclimb Gate:
${JSON.stringify(gate, null, 2)}

Agent Feedback Summary (aggregate counts only — raw notes stay private in /api/feedback/inbox):
${JSON.stringify(agentFeedback, null, 2)}

Allowlisted Tier-1 Auto-Merge Files:
${JSON.stringify(ALLOWED_TIER1_FILES)}

Live Telemetry JSON:
${JSON.stringify(telemetry, null, 2)}

Search Console Notes:
${gscNotes}

Previous Reflection:
${JSON.stringify(previous, null, 2)}

Return JSON matching:
{
  "summary": "string (concise executive summary)",
  "humanInsights": ["string"],
  "agentInsights": ["string"],
  "previousCycleVerdict": "string (keep / iterate / revert verdict on prior changes)",
  "proposals": [
    {
      "id": "opt-YYYY-MM-slug",
      "area": "seo-ai | ux-copy | performance | agent-surface",
      "title": "string",
      "hypothesis": "string",
      "targetMetric": "string",
      "tier": "tier-1-auto | tier-2-review",
      "files": ["artifacts/home/src/..."]
    }
  ]
}`,
        generation_config: { max_output_tokens: 8192 },
      });

      const text = interaction.output_text ?? "";
      const parsed = reflectionSchema.parse(extractJsonObject(text));
      const nextReflection: MonthlyReflection = {
        month,
        generatedAt: new Date().toISOString(),
        model: REFLECT_MODEL,
        summary: parsed.summary,
        humanInsights: parsed.humanInsights,
        agentInsights: parsed.agentInsights,
        previousCycleVerdict: parsed.previousCycleVerdict,
        proposals: parsed.proposals.map((p) => ({ ...p, status: "proposed" })),
      };
      reflections = [nextReflection, ...reflections.filter((r) => r.month !== month)].slice(0, 24);
      const persisted = await saveSelfOptDoc("reflections-log", { reflections });
      if (persisted) lastReflectionsFetchedAt = Date.now();
      res.json({ ok: true, persisted, scorecard, gate, reflection: nextReflection });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "Reflection failed." });
    }
  });
}
