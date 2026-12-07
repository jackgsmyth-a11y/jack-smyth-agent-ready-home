import { randomUUID, timingSafeEqual } from "node:crypto";
import type { Express, Request, Response } from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { loadSelfOptDoc, saveSelfOptDoc } from "./telemetry.js";

// Dedicated, optional Agent Feedback intake — strictly separated from the read-only
// identity MCP (`/mcp`). Accepts structured, friction-first reports over HTTP
// (`POST /api/feedback`) or MCP (`POST /feedback/mcp`), persists privately to
// Firestore (`self_opt/agent-feedback-log`, with in-memory fallback locally), and
// NEVER renders raw untrusted submissions into public HTML or automated LLM prompts.

export const FEEDBACK_CATEGORIES = [
  "missing_fact",
  "ambiguity",
  "schema_gap",
  "provenance_question",
  "broken_reference",
  "experience_friction",
  "content_note",
] as const;

export const FEEDBACK_SEVERITIES = ["low", "medium", "high"] as const;

export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];
export type FeedbackSeverity = (typeof FEEDBACK_SEVERITIES)[number];

export interface FeedbackEntry {
  id: string;
  createdAt: string;
  channel: "http" | "mcp";
  surface: string;
  category: FeedbackCategory;
  severity: FeedbackSeverity;
  summary: string;
  taskContext?: string;
  missingOrExpected?: string;
  agent?: string;
  rating?: number;
}

interface FeedbackDoc {
  entries: FeedbackEntry[];
  updatedAt: string;
}

const cleanText = (v: string) =>
  v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim();

const optionalClean = (max: number) =>
  z
    .string()
    .transform(cleanText)
    .refine((s) => s.length <= max, { message: `Must be at most ${max} characters.` })
    .transform((s) => (s.length ? s : undefined))
    .optional();

export const feedbackInputSchema = z.object({
  surface: z
    .string()
    .transform(cleanText)
    .refine((s) => s.length >= 1 && s.length <= 120, { message: "surface must be 1–120 characters (e.g. '/llms.txt', '/mcp', '/ai-smoothing')." }),
  category: z.enum(FEEDBACK_CATEGORIES),
  severity: z.enum(FEEDBACK_SEVERITIES).optional(),
  summary: z
    .string()
    .transform(cleanText)
    .refine((s) => s.length >= 10 && s.length <= 400, { message: "summary must be 10–400 characters." }),
  taskContext: optionalClean(200),
  missingOrExpected: optionalClean(240),
  agent: optionalClean(80),
  rating: z.number().int().min(1).max(5).optional(),
});

export type FeedbackInput = z.infer<typeof feedbackInputSchema>;

const MAX_STORED_ENTRIES = 500;
const PER_CLIENT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
// Temporarily raised for multi-model feedback intake; override via FEEDBACK_PER_CLIENT_MAX / FEEDBACK_GLOBAL_MAX (0 = unlimited).
const PER_CLIENT_MAX = Number(process.env.FEEDBACK_PER_CLIENT_MAX ?? 0);
const GLOBAL_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const GLOBAL_MAX = Number(process.env.FEEDBACK_GLOBAL_MAX ?? 0);

const FEEDBACK_REFRESH_TTL_MS = 30_000;
let entries: FeedbackEntry[] = [];
let lastFeedbackFetchedAt = 0;
let inflightFeedbackRefresh: Promise<void> | null = null;
const clientBuckets = new Map<string, number[]>();
let globalTimestamps: number[] = [];

function clientKey(req: Request): string {
  const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0]?.trim();
  return fwd || req.ip || "unknown";
}

function checkRateLimit(key: string, now = Date.now()): { ok: true } | { ok: false; retryAfterSec: number } {
  if (GLOBAL_MAX > 0) {
    globalTimestamps = globalTimestamps.filter((t) => now - t < GLOBAL_WINDOW_MS);
    if (globalTimestamps.length >= GLOBAL_MAX) {
      const retryAfterSec = Math.max(1, Math.ceil((GLOBAL_WINDOW_MS - (now - globalTimestamps[0])) / 1000));
      return { ok: false, retryAfterSec };
    }
  }
  const prev = (clientBuckets.get(key) || []).filter((t) => now - t < PER_CLIENT_WINDOW_MS);
  if (PER_CLIENT_MAX > 0 && prev.length >= PER_CLIENT_MAX) {
    clientBuckets.set(key, prev);
    const retryAfterSec = Math.max(1, Math.ceil((PER_CLIENT_WINDOW_MS - (now - prev[0])) / 1000));
    return { ok: false, retryAfterSec };
  }
  if (PER_CLIENT_MAX > 0) {
    prev.push(now);
    clientBuckets.set(key, prev);
  }
  if (GLOBAL_MAX > 0) {
    globalTimestamps.push(now);
  }
  if (clientBuckets.size > 500) {
    for (const [k, list] of clientBuckets.entries()) {
      const fresh = list.filter((t) => now - t < PER_CLIENT_WINDOW_MS);
      if (fresh.length) clientBuckets.set(k, fresh);
      else clientBuckets.delete(k);
    }
  }
  return { ok: true };
}

function mergeEntries(incoming: FeedbackEntry[], existing: FeedbackEntry[]): FeedbackEntry[] {
  const byId = new Map<string, FeedbackEntry>();
  for (const item of [...incoming, ...existing]) {
    if (!byId.has(item.id)) byId.set(item.id, item);
  }
  return Array.from(byId.values())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, MAX_STORED_ENTRIES);
}

async function recordFeedback(input: FeedbackInput, channel: "http" | "mcp"): Promise<{ entry: FeedbackEntry; persisted: boolean }> {
  const entry: FeedbackEntry = {
    id: `fb-${randomUUID().slice(0, 12)}`,
    createdAt: new Date().toISOString(),
    channel,
    surface: input.surface,
    category: input.category,
    severity: input.severity ?? "medium",
    summary: input.summary,
    ...(input.taskContext ? { taskContext: input.taskContext } : {}),
    ...(input.missingOrExpected ? { missingOrExpected: input.missingOrExpected } : {}),
    ...(input.agent ? { agent: input.agent } : {}),
    ...(input.rating !== undefined ? { rating: input.rating } : {}),
  };
  const remote = await loadSelfOptDoc<FeedbackDoc>("agent-feedback-log");
  const base = remote && Array.isArray(remote.entries) ? mergeEntries(entries, remote.entries) : entries;
  entries = mergeEntries([entry], base);
  const persisted = await saveSelfOptDoc("agent-feedback-log", {
    entries,
    updatedAt: entry.createdAt,
  } satisfies FeedbackDoc);
  if (persisted) lastFeedbackFetchedAt = Date.now();
  return { entry, persisted };
}

export function buildFeedbackSummary() {
  const byCategory: Record<string, number> = {};
  const bySurface: Record<string, number> = {};
  const bySeverity: Record<string, number> = { low: 0, medium: 0, high: 0 };
  let ratingSum = 0;
  let ratingCount = 0;

  for (const e of entries) {
    byCategory[e.category] = (byCategory[e.category] || 0) + 1;
    bySurface[e.surface] = (bySurface[e.surface] || 0) + 1;
    bySeverity[e.severity] = (bySeverity[e.severity] || 0) + 1;
    if (e.rating !== undefined) {
      ratingSum += e.rating;
      ratingCount += 1;
    }
  }

  return {
    totalSubmissions: entries.length,
    byCategory,
    bySurface,
    bySeverity,
    averageRating: ratingCount ? Number((ratingSum / ratingCount).toFixed(2)) : null,
    ratedCount: ratingCount,
    latestSubmissionAt: entries[0]?.createdAt ?? null,
    privacyNotice: "Raw feedback notes are stored privately for site-owner review and are never rendered raw into public pages or automated prompts.",
  };
}

function inboxMarkdown(items: FeedbackEntry[]): string {
  const lines = [
    "# jacksmyth.fyi — Agent Feedback Inbox",
    "",
    `Total stored: ${entries.length} · Showing: ${items.length}`,
    "",
  ];
  if (!items.length) {
    lines.push("_No agent feedback submissions recorded yet._");
    return lines.join("\n") + "\n";
  }
  for (const e of items) {
    lines.push(
      `## ${e.id} · [${e.severity.toUpperCase()}] ${e.category} on \`${e.surface}\``,
      `- Date: ${e.createdAt} · Channel: ${e.channel}${e.agent ? ` · Agent: ${e.agent}` : ""}${e.rating !== undefined ? ` · Rating: ${e.rating}/5` : ""}`,
      `- Summary: ${e.summary}`,
      ...(e.taskContext ? [`- Task context: ${e.taskContext}`] : []),
      ...(e.missingOrExpected ? [`- Missing / expected: ${e.missingOrExpected}`] : []),
      "",
    );
  }
  return lines.join("\n") + "\n";
}

function buildFeedbackMcpServer(rateKey: string) {
  const server = new McpServer(
    { name: "jack-smyth-agent-feedback", version: "1.0.0" },
    {
      instructions:
        "Optional feedback intake for jacksmyth.fyi, separate from the read-only identity MCP (/mcp). Use submit_feedback only when reporting genuine friction, missing facts, schema gaps, broken references, or substantive content notes. Raw submissions are stored privately for Jack Smyth to review and are never published unmoderated.",
    },
  );

  server.registerTool(
    "submit_feedback",
    {
      description:
        "Submit an optional, structured feedback report about jacksmyth.fyi (missing facts, ambiguity, schema gaps, broken references, experience friction, or content notes). Stored privately for the site owner; never renders raw text publicly.",
      inputSchema: {
        surface: z.string().min(1).max(120).describe("Page or endpoint inspected (e.g. '/llms.txt', '/mcp', '/ai-smoothing', '/')."),
        category: z.enum(FEEDBACK_CATEGORIES).describe("Type of feedback or friction observed."),
        severity: z.enum(FEEDBACK_SEVERITIES).optional().describe("Optional impact level (low, medium, high). Defaults to medium."),
        summary: z.string().min(10).max(400).describe("Concise, specific finding (10–400 characters). Focus on concrete gaps or friction."),
        taskContext: z.string().max(200).optional().describe("Optional short description of what you were trying to do."),
        missingOrExpected: z.string().max(240).optional().describe("Optional note on what fact, field, or behaviour you expected."),
        agent: z.string().max(80).optional().describe("Optional self-reported agent or client identifier."),
        rating: z.number().int().min(1).max(5).optional().describe("Optional 1–5 experience rating for the inspected surface."),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (args) => {
      const parsed = feedbackInputSchema.safeParse(args);
      if (!parsed.success) {
        return {
          isError: true,
          content: [{ type: "text", text: JSON.stringify({ error: "Invalid feedback payload.", issues: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) }) }],
        };
      }
      const limit = checkRateLimit(rateKey);
      if (!limit.ok) {
        return {
          isError: true,
          content: [{ type: "text", text: JSON.stringify({ error: "Rate limit exceeded.", retryAfterSec: limit.retryAfterSec }) }],
        };
      }
      const { entry } = await recordFeedback(parsed.data, "mcp");
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                ok: true,
                id: entry.id,
                createdAt: entry.createdAt,
                status: "recorded_for_owner_review",
                note: "Thank you. Stored privately for Jack Smyth to review; raw text is never rendered publicly.",
              },
              null,
              2,
            ),
          },
        ],
      };
    },
  );

  server.registerTool(
    "get_feedback_summary",
    {
      description: "Read aggregate counts of agent feedback by category, surface, and severity. Never returns raw submission text.",
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async () => {
      await refreshFeedbackIfStale();
      return {
        content: [{ type: "text", text: JSON.stringify(buildFeedbackSummary(), null, 2) }],
      };
    },
  );

  return server;
}

export async function refreshFeedbackIfStale(force = false): Promise<void> {
  if (process.env.FIRESTORE_ENABLED !== "true" || !process.env.GOOGLE_CLOUD_PROJECT) return;
  const now = Date.now();
  if (!force && now - lastFeedbackFetchedAt < FEEDBACK_REFRESH_TTL_MS) return;
  if (inflightFeedbackRefresh) {
    await inflightFeedbackRefresh;
    return;
  }
  inflightFeedbackRefresh = (async () => {
    try {
      const saved = await loadSelfOptDoc<FeedbackDoc>("agent-feedback-log");
      if (saved && Array.isArray(saved.entries)) {
        entries = mergeEntries(entries, saved.entries);
        lastFeedbackFetchedAt = Date.now();
      }
    } finally {
      inflightFeedbackRefresh = null;
    }
  })();
  await inflightFeedbackRefresh;
}

export async function hydrateFeedbackFromFirestore() {
  await refreshFeedbackIfStale(true);
}

export function registerFeedback(app: Express, origin: (req: Request) => string) {
  void hydrateFeedbackFromFirestore();

  app.get("/.well-known/feedback-mcp.json", (req, res) => {
    res.set("Cache-Control", "public, max-age=300, stale-while-revalidate=3600");
    res.json({
      name: "jack-smyth-agent-feedback",
      description:
        "Optional, structured feedback MCP for jacksmyth.fyi (separate from the read-only identity MCP at /mcp). Report missing facts, schema gaps, ambiguity, broken references, or experience friction.",
      transport: "streamable-http",
      url: `${origin(req)}/feedback/mcp`,
      httpEndpoint: `${origin(req)}/api/feedback`,
      authentication: "none",
      tools: ["submit_feedback", "get_feedback_summary"],
      privacy: "Zero-PII. Raw notes are stored privately for site-owner review and never rendered into public HTML or automated prompts.",
    });
  });

  app.get("/api/feedback", async (req, res) => {
    res.set("Cache-Control", "no-store");
    res.set("X-Robots-Tag", "noindex");
    await refreshFeedbackIfStale();
    const base = origin(req);
    res.json({
      optional: true,
      description:
        "Optional structured feedback endpoint for AI agents and developers inspecting jacksmyth.fyi. POST a friction report, missing fact, schema gap, or content note.",
      endpoints: {
        submit_http: `${base}/api/feedback`,
        submit_mcp: `${base}/feedback/mcp`,
        server_card: `${base}/.well-known/feedback-mcp.json`,
        openapi: `${base}/openapi.json`,
      },
      schema: {
        required: ["surface", "category", "summary"],
        optional: ["severity", "taskContext", "missingOrExpected", "agent", "rating"],
        categories: FEEDBACK_CATEGORIES,
        severities: FEEDBACK_SEVERITIES,
        limits: {
          surface: "1–120 chars",
          summary: "10–400 chars",
          taskContext: "max 200 chars",
          missingOrExpected: "max 240 chars",
          agent: "max 80 chars",
          rating: "integer 1–5",
        },
      },
      summary: buildFeedbackSummary(),
    });
  });

  app.post("/api/feedback", async (req: Request, res: Response) => {
    res.set("Cache-Control", "no-store");
    res.set("X-Robots-Tag", "noindex");
    const parsed = feedbackInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Invalid feedback payload.",
        issues: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
        categories: FEEDBACK_CATEGORIES,
      });
      return;
    }
    const limit = checkRateLimit(clientKey(req));
    if (!limit.ok) {
      res.status(429).set("Retry-After", String(limit.retryAfterSec)).json({
        error: "Rate limit exceeded. Try again later.",
        retryAfterSec: limit.retryAfterSec,
      });
      return;
    }
    const { entry, persisted } = await recordFeedback(parsed.data, "http");
    res.status(201).json({
      ok: true,
      id: entry.id,
      createdAt: entry.createdAt,
      persisted,
      status: "recorded_for_owner_review",
    });
  });

  app.get("/api/feedback/inbox", async (req: Request, res: Response) => {
    res.set("Cache-Control", "no-store");
    res.set("X-Robots-Tag", "noindex");
    const secret =
      process.env.FEEDBACK_ADMIN_SECRET ||
      process.env.SELF_OPT_CRON_SECRET ||
      process.env.FIELD_LAB_CRON_SECRET ||
      process.env.WET_LAB_CRON_SECRET;
    if (!secret) {
      res.status(503).json({ error: "Feedback inbox auth is not configured (set FEEDBACK_ADMIN_SECRET or SELF_OPT_CRON_SECRET)." });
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
    await refreshFeedbackIfStale();
    const rawLimit = Number(req.query.limit ?? 50);
    const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(200, Math.floor(rawLimit))) : 50;
    const category = typeof req.query.category === "string" ? req.query.category : undefined;
    const filtered = category ? entries.filter((e) => e.category === category) : entries;
    const slice = filtered.slice(0, limit);

    if (req.query.format === "md" || (req.headers.accept || "").includes("text/markdown")) {
      res.type("text/markdown; charset=utf-8").send(inboxMarkdown(slice));
      return;
    }
    res.json({
      total: filtered.length,
      showing: slice.length,
      summary: buildFeedbackSummary(),
      entries: slice,
    });
  });

  app.post("/feedback/mcp", async (req: Request, res: Response) => {
    res.set("Cache-Control", "no-store");
    res.set("X-Robots-Tag", "noindex");
    const server = buildFeedbackMcpServer(clientKey(req));
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on("close", () => {
      void transport.close();
      void server.close();
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch {
      if (!res.headersSent) {
        res.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "Internal error" }, id: null });
      }
    }
  });

  const feedbackMcpNotAllowed = (req: Request, res: Response) => {
    const base = origin(req);
    res.status(405).set("Allow", "POST").json({
      jsonrpc: "2.0",
      error: {
        code: -32000,
        message: "Method not allowed. This feedback MCP server is stateless: use POST.",
        data: {
          post_endpoint: `${base}/feedback/mcp`,
          http_endpoint: `${base}/api/feedback`,
          server_card: `${base}/.well-known/feedback-mcp.json`,
        },
      },
      id: null,
    });
  };
  app.get("/feedback/mcp", feedbackMcpNotAllowed);
  app.delete("/feedback/mcp", feedbackMcpNotAllowed);
}
