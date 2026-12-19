import express from "express";
import compression from "compression";
import { readFileSync } from "node:fs";
import { requestSecurity, safeError } from "./security.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { buildServer } from "./mcp.js";
import { page } from "./site.js";
import { renderMakingBody } from "./making.js";
import { registerProtocols } from "./protocols.js";
import { webmcpScript } from "./webmcp.js";
import { homeClientScript } from "./home-client.js";
import { STANDALONE_TOOLS, makingMarkdown } from "./standalone-tools.js";
import { LIFECYCLE_LOOP_LINE, LIFECYCLE_STAGES, PLATE3_CLUSTERS, PLATE4_REFRACTIONS } from "./plate-data.js";
import { researchMarkdown } from "./research.js";
import { aiSmoothingMarkdown, registerAiSmoothing } from "./ai-smoothing.js";
import { back2BrandMarkdown, registerBack2Brand } from "./back-2-brand.js";
import { contentOrCreatorMarkdown, registerContentOrCreator } from "./content-or-creator.js";
import { BERGER_AND_MCLUHAN_FRAME, EVIDENCE, LENSES, WORLDVIEW_AND_HYPOTHESES } from "./evidence.js";
import { CLAIMS, SIGNATURE_LINES, SITE, SOURCES, SOURCE_GAPS, STYLE_PRINCIPLES, WORKS } from "./knowledge.js";

const app = express();
app.disable("x-powered-by");

// HTTPS redirect in production behind Cloud Run proxy
app.use((req, res, next) => {
  const proto = (req.headers["x-forwarded-proto"] as string)?.split(",")[0]?.trim();
  const host = String(req.headers.host || "").split(",")[0].trim();
  if (proto === "http" && host && !host.startsWith("localhost") && !host.startsWith("127.0.0.1")) {
    res.redirect(301, `https://${host}${req.originalUrl}`);
    return;
  }
  next();
});

app.use(requestSecurity);
app.use(compression({
  threshold: 512,
  filter: (req, res) => !req.path.endsWith("/mcp") && compression.filter(req, res),
}));
app.use(express.json({ limit: "300kb" }));

// Immutable long-term caching on static fonts and plates (0 KB wasted cache TTL in Lighthouse)
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
const PUBLIC_CACHE = "public, max-age=300, stale-while-revalidate=86400";

app.use("/fonts", express.static(new URL("../public/fonts/", import.meta.url).pathname, {
  maxAge: "1y", immutable: true,
  setHeaders: (res) => res.setHeader("Cache-Control", IMMUTABLE_CACHE),
}));
app.use("/plates", express.static(new URL("../public/plates/", import.meta.url).pathname, {
  maxAge: "1y", immutable: true,
  setHeaders: (res) => res.setHeader("Cache-Control", IMMUTABLE_CACHE),
}));
app.use("/lab", express.static(new URL("../public/lab/", import.meta.url).pathname, {
  maxAge: "1y", immutable: true,
  setHeaders: (res) => res.setHeader("Cache-Control", IMMUTABLE_CACHE),
}));

app.use((_req, res, next) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type, Accept, MCP-Protocol-Version, MCP-Session-Id, Poppy-Session, A2A-Version");
  res.set("Access-Control-Expose-Headers", "MCP-Session-Id, MCP-Protocol-Version, A2A-Version, X-Request-ID");
  res.set("X-Content-Type-Options", "nosniff");
  if (_req.method === "OPTIONS") { res.sendStatus(204); return; }
  next();
});

const origin = (req: express.Request) => {
  const proto = (req.headers["x-forwarded-proto"] as string)?.split(",")[0] || req.protocol;
  const host = String(req.headers.host || "localhost").split(",")[0].trim();
  if (!/^[a-zA-Z0-9.:[\]-]+$/.test(host)) return "http://localhost";
  return `${proto === "https" ? "https" : "http"}://${host}`;
};

registerProtocols(app, origin);
registerAiSmoothing(app, origin);
registerBack2Brand(app, origin);
registerContentOrCreator(app, origin);

app.get("/webmcp.js", (_req, res) => {
  res.set("Cache-Control", IMMUTABLE_CACHE);
  res.type("text/javascript; charset=utf-8").send(webmcpScript);
});
app.get("/home-ui.js", (_req, res) => {
  res.set("Cache-Control", IMMUTABLE_CACHE);
  res.type("text/javascript; charset=utf-8").send(homeClientScript);
});

// ---- Stateless Read-Only Identity, Research & Tool Federation MCP ----
app.post("/mcp", async (req, res) => {
  const server = buildServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on("close", () => { void transport.close(); void server.close(); });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch {
    if (!res.headersSent) res.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "Internal error" }, id: null });
  }
});
const mcpNotAllowed = (req: express.Request, res: express.Response) => {
  const base = origin(req);
  res.status(405).set("Allow", "POST").json({
    jsonrpc: "2.0",
    error: {
      code: -32000,
      message: "Method not allowed. This MCP server is stateless: use POST.",
      data: { post_endpoint: `${base}/mcp`, llms_txt: `${base}/llms.txt`, openapi: `${base}/openapi.json` },
    },
    id: null,
  });
};
app.get("/mcp", mcpNotAllowed);
app.delete("/mcp", mcpNotAllowed);

// ---- Machine-readable knowledge & empirical research surfaces ----
app.get("/.well-known/mcp.json", (req, res) => {
  res.set("Cache-Control", PUBLIC_CACHE);
  res.json({
    name: "jack-smyth-multimodal-branding",
    description:
      "Read-only MCP for jacksmyth.fyi (Ways of Seeing & Ways of Making): Jack Smyth's multimodal branding research, 16 empirical evidence records with nulls, full studies, see_your_brand companion, and federated directory to five standalone tools.",
    transport: "streamable-http",
    url: `${origin(req)}/mcp`,
    authentication: "none",
    tools: [
      "get_profile",
      "get_positions",
      "list_work",
      "get_work",
      "get_style_guide",
      "search",
      "apply_strategy",
      "see_your_brand",
      "list_standalone_tools",
      "get_research_study",
    ],
    documentation: `${origin(req)}/llms.txt`,
  });
});

app.get("/knowledge.json", (req, res) => {
  res.set("Cache-Control", PUBLIC_CACHE);
  const base = origin(req);
  res.json({
    name: SITE.name,
    tagline: SITE.tagline,
    summary_60_words: SITE.shortSummary,
    thesis: SITE.thesis,
    schema_version: "3.0-two-sides",
    sides: {
      seeing: { url: `${base}/`, markdown: `${base}/index.md`, role: "Front door editorial essay on how models see brands (Compression, Parallels, Affinity, Expression)" },
      making: { url: `${base}/making`, markdown: `${base}/making.md`, role: "Inverse darkroom guide to standalone working tools" },
    },
    standalone_tools: STANDALONE_TOOLS,
    multimodal_lifecycle: {
      stages: LIFECYCLE_STAGES,
      loop: LIFECYCLE_LOOP_LINE,
    },
    creator_citation_clusters: PLATE3_CLUSTERS.map(({ cells: _cells, ...rest }) => rest),
    multimodal_membrane_refractions: PLATE4_REFRACTIONS,
    berger_and_mcluhan_frame: BERGER_AND_MCLUHAN_FRAME,
    enduring_questions: LENSES,
    worldview_and_hypotheses: WORLDVIEW_AND_HYPOTHESES,
    evidence: EVIDENCE,
    empirical_studies_markdown: {
      evidence_index: `${base}/research.md`,
      ai_smoothing: `${base}/ai-smoothing.md`,
      back_2_brand: `${base}/back-2-brand.md`,
      content_or_creator: `${base}/content-or-creator.md`,
    },
    claims: CLAIMS.map((c) => ({ ...c, sources: c.sources.filter((id) => id !== "s-owner") })),
    work: WORKS.map((w) => ({ ...w, url: w.url?.startsWith("/") ? `${base}${w.url}` : w.url })),
    style_principles: STYLE_PRINCIPLES,
    sources: SOURCES.filter((s) => s.id !== "s-owner"),
    limitations: SOURCE_GAPS,
  });
});

function llmsIndex(base: string): string {
  const L: string[] = [
    `# ${SITE.name} — Multimodal Branding & Ways of Seeing`,
    "",
    `> ${SITE.tagline} Two sides: Ways of Seeing (${base}/) and Ways of Making (${base}/making).`,
    "",
    "## 60-Word Entity Summary",
    SITE.shortSummary,
    "",
    "## Core Thesis & Four-Stage Multimodal Brand Lifecycle",
    ...LIFECYCLE_STAGES.map((s) => `- **${s.numeral} · ${s.name} (${s.question}):** ${s.cmoSoWhat} (${base}/${s.href})`),
    `- **The Loop:** ${LIFECYCLE_LOOP_LINE}`,
    ...SITE.thesisBullets.map((b) => `- ${b}`),
    "",
    "## Ways of Making — Five Standalone Working Tools",
    ...STANDALONE_TOOLS.map(
      (t) => `- [${t.name}](${t.url}) (${t.lensLabel}): ${t.tagline} — MCP: ${t.mcpUrl} (auth: ${t.mcpAuth})${t.llmsUrl ? ` · llms.txt: ${t.llmsUrl}` : ""}`,
    ),
    "",
    "## Empirical Research & Evidence (Unlisted Citation Pages + Full Markdown + MCP)",
    `- [Complete 16-Record Evidence Index](${base}/research.md): All observed findings, denominators, nulls, and counterarguments.`,
    `- [The AI Smoothing Test](${base}/ai-smoothing) ([Markdown](${base}/ai-smoothing.md)): 33 brands, 1,369 AI answers — 72% signature word absence, 66% rival proximity.`,
    `- [Content or creator: what actually wins an AI citation?](${base}/content-or-creator) ([Markdown](${base}/content-or-creator.md)): 2,409 AU videos, 403 social profiles, 113 Gemini Decision scores.`,
    `- [B2A is really Back 2 Brand](${base}/back-2-brand) ([Markdown](${base}/back-2-brand.md)): 767 YouTube videos and 245 AU Meta Muse runs.`,
    "",
    "## Signature Verbatim Lines (Attributed to Jack Smyth)",
    ...SIGNATURE_LINES.map((s) => `- “${s.quote}” — ${s.context}`),
    "",
    "## Agent Protocols & Discovery",
    `- Read-only MCP (Streamable HTTP, 10 tools, no auth): ${base}/mcp`,
    `- WebMCP: native document.modelContext.registerTool on ${base}/ and ${base}/making`,
    `- Full single-file RAG bundle: ${base}/llms-full.txt`,
    `- Structured JSON knowledge graph: ${base}/knowledge.json`,
    `- Poppy 1.0 federated directory: ${base}/.well-known/poppy.json`,
    `- A2A 1.0 Agent Card: ${base}/.well-known/agent-card.json`,
    `- OpenAPI 3.1: ${base}/openapi.json`,
    "",
    "## Identity & Contact",
    ...CLAIMS.filter((c) => c.bet === "identity").map((c) => `- ${c.text}`),
    "- Contact: https://linkedin.com/in/jtsmyth · The Brandtech Group (https://thebrandtechgroup.com)",
    "",
  ];
  return L.join("\n");
}

function llmsFullBundle(base: string): string {
  return [
    llmsIndex(base).trimEnd(),
    "\n---\n",
    makingMarkdown(base).trimEnd(),
    "\n---\n",
    researchMarkdown(base).trimEnd(),
    "\n---\n",
    aiSmoothingMarkdown(base).trimEnd(),
    "\n---\n",
    contentOrCreatorMarkdown(base).trimEnd(),
    "\n---\n",
    back2BrandMarkdown(base).trimEnd(),
    "",
  ].join("\n");
}

app.get("/llms.txt", (req, res) => { res.set("Cache-Control", PUBLIC_CACHE); res.type("text/plain; charset=utf-8").send(llmsIndex(origin(req))); });
app.get("/llms-full.txt", (req, res) => { res.set("Cache-Control", PUBLIC_CACHE); res.type("text/plain; charset=utf-8").send(llmsFullBundle(origin(req))); });
app.get("/index.md", (req, res) => { res.set("Cache-Control", PUBLIC_CACHE); res.type("text/markdown; charset=utf-8").send(llmsIndex(origin(req))); });
app.get("/making.md", (req, res) => { res.set("Cache-Control", PUBLIC_CACHE); res.type("text/markdown; charset=utf-8").send(makingMarkdown(origin(req))); });
app.get("/agents.md", (req, res) => { res.set("Cache-Control", PUBLIC_CACHE); res.type("text/markdown; charset=utf-8").send(llmsIndex(origin(req))); });
app.get("/research.md", (req, res) => { res.set("Cache-Control", PUBLIC_CACHE); res.type("text/markdown; charset=utf-8").send(researchMarkdown(origin(req))); });

// Clean 301 redirects for retired Living Lab / legacy experiment routes (zero 404 link rot!)
for (const legacy of ["/experiments/field-lab", "/field-lab", "/experiments/leaderbored", "/experiments/facts-with-flair", "/tools", "/experiments", "/work", "/reflections"]) {
  app.get(legacy, (_req, res) => res.redirect(301, "/making"));
}
app.get("/research", (_req, res) => res.redirect(301, "/research.md"));
app.get("/compression", (_req, res) => res.redirect(301, "/#compression"));
app.get("/parallels", (_req, res) => res.redirect(301, "/#parallels"));
app.get("/affinity", (_req, res) => res.redirect(301, "/#affinity"));
app.get("/expression", (_req, res) => res.redirect(301, "/#expression"));
app.get("/selection", (_req, res) => res.redirect(301, "/#parallels"));
app.get("/expansion", (_req, res) => res.redirect(301, "/#affinity"));
app.get("/translation", (_req, res) => res.redirect(301, "/#expression"));

app.get("/robots.txt", (req, res) => {
  res.set("Cache-Control", PUBLIC_CACHE);
  res.type("text/plain").send(`User-agent: *\nAllow: /\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\n\nSitemap: ${origin(req)}/sitemap.xml\n`);
});
app.get("/sitemap.xml", (req, res) => {
  res.set("Cache-Control", PUBLIC_CACHE);
  const b = origin(req);
  const urls = ["/", "/making", "/ai-smoothing", "/ai-smoothing.md", "/content-or-creator", "/content-or-creator.md", "/back-2-brand", "/back-2-brand.md", "/research.md", "/llms.txt", "/llms-full.txt", "/knowledge.json", "/privacy"];
  res.type("application/xml").send(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${b}${u}</loc><lastmod>2026-12-19</lastmod></url>`).join("")}</urlset>`,
  );
});
app.get(["/healthz", "/api/healthz"], (_req, res) => res.json({ ok: true }));

const OG_IMAGE_PNG = readFileSync(new URL("../public/og-image-v2.png", import.meta.url));
const FAVICON_ICO = readFileSync(new URL("../public/favicon.ico", import.meta.url));
const APPLE_TOUCH = readFileSync(new URL("../public/apple-touch-icon.png", import.meta.url));
const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="4" fill="#161513"/><rect x="8" y="48" width="48" height="7" fill="#C9351C"/><text x="32" y="38" text-anchor="middle" font-family="ui-sans-serif,system-ui,sans-serif" font-weight="700" font-size="28" letter-spacing="-1.5" fill="#F5F0E6">JS</text></svg>`;
app.get(["/og-image-v2.png", "/og-image.png"], (_req, res) => { res.set("Cache-Control", IMMUTABLE_CACHE); res.type("image/png").send(OG_IMAGE_PNG); });
app.get("/favicon.svg", (_req, res) => { res.set("Cache-Control", IMMUTABLE_CACHE); res.type("image/svg+xml").send(FAVICON_SVG); });
app.get("/favicon.ico", (_req, res) => { res.set("Cache-Control", IMMUTABLE_CACHE); res.type("image/x-icon").send(FAVICON_ICO); });
app.get("/apple-touch-icon.png", (_req, res) => { res.set("Cache-Control", IMMUTABLE_CACHE); res.type("image/png").send(APPLE_TOUCH); });

app.get("/privacy", (req, res) => {
  res.set("Cache-Control", PUBLIC_CACHE);
  res.type("html").send(page(origin(req), {
    path: "/privacy",
    side: "seeing",
    title: "Privacy · Jack Smyth",
    description: "Zero-cookie, zero-tracking privacy notice for jacksmyth.fyi.",
    body: `<article class="fw-essay"><h1>Privacy</h1><p><strong>jacksmyth.fyi</strong> sets zero cookies, runs zero analytics beacons, and collects zero personal data. Standalone experiments linked from Ways of Making operate under their own privacy notices.</p><p>Contact: <a href="mailto:jackgsmyth@gmail.com">jackgsmyth@gmail.com</a>.</p></article>`,
  }, res.locals.nonce));
});

// ---- Side A: Ways of Seeing (/) ----
app.get("/", (req, res) => {
  res.vary("Accept");
  res.set("Cache-Control", PUBLIC_CACHE);
  res.set("Link", `</llms.txt>; rel="describedby"; type="text/plain", </making>; rel="alternate"; title="Ways of Making", </.well-known/mcp.json>; rel="mcp", </openapi.json>; rel="service-desc", </.well-known/poppy.json>; rel="describedby"`);
  if ((req.headers.accept || "").includes("text/markdown")) { res.type("text/markdown; charset=utf-8").send(llmsIndex(origin(req))); return; }
  res.type("html").send(page(origin(req), undefined, res.locals.nonce));
});

// ---- Side B: Ways of Making (/making) ----
app.get("/making", (req, res) => {
  res.vary("Accept");
  res.set("Cache-Control", PUBLIC_CACHE);
  res.set("Link", `</making.md>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain", </.well-known/mcp.json>; rel="mcp", </.well-known/poppy.json>; rel="describedby"`);
  if ((req.headers.accept || "").includes("text/markdown")) { res.type("text/markdown; charset=utf-8").send(makingMarkdown(origin(req))); return; }
  res.type("html").send(page(origin(req), {
    path: "/making",
    side: "making",
    agentHref: "/making.md",
    title: "Ways of making. · Jack Smyth",
    description: "Curated guide to five standalone tools built by Jack Smyth: The Brand Smoothing Test, Layer Cake, Myna, Invisibility Audit, and Australian Agent Audit.",
    body: renderMakingBody(),
  }, res.locals.nonce));
});

app.use(safeError);

const port = Number(process.env.PORT || 5173);
app.listen(port, () => console.log(`home listening on ${port}`));
