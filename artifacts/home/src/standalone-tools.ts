// Single source of truth for Jack Smyth's four standalone working experiments
// ("Ways of Making"). Drives /making, /making.md, /llms.txt, /knowledge.json,
// Schema.org SoftwareApplication JSON-LD, Poppy 1.0 federation, and MCP tools.

export interface StandaloneTool {
  id: string;
  numeral: "01" | "02" | "03" | "04" | "05";
  slug: string;
  name: string;
  tagline: string;
  lensId: "compression" | "parallels" | "affinity" | "expression";
  lensLabel: string;
  explainer: string;
  url: string;
  displayHost: string;
  mcpUrl: string;
  mcpAuth: "none" | "oauth-2.1-or-bearer" | "bearer-api-key";
  llmsUrl?: string;
  agentCardUrl?: string;
  openApiUrl?: string;
  webmcp: boolean;
  region: string;
  stackNote: string;
  disclaimer?: string;
  provenanceNote: string;
}

export const STANDALONE_TOOLS: readonly StandaloneTool[] = [
  {
    id: "brand-smoothing-test",
    numeral: "01",
    slug: "smoothing",
    name: "The Brand Smoothing Test",
    tagline: "Optimise yourself into invisibility.",
    lensId: "compression",
    lensLabel: "I · Compression",
    explainer:
      "Every GEO tool checks whether AI can read you. This checks whether it can still tell you apart. Compare 33 audited brands against 1,369 live LLM answers—or paste your own URL to see which distinctive words survive summarisation.",
    url: "https://agent-audit-smoothing-ep4mbcxloq-uc.a.run.app/",
    displayHost: "agent-audit-smoothing (Cloud Run)",
    mcpUrl: "https://agent-audit-smoothing-ep4mbcxloq-uc.a.run.app/mcp",
    mcpAuth: "none",
    llmsUrl: "https://agent-audit-smoothing-ep4mbcxloq-uc.a.run.app/llms.txt",
    webmcp: false,
    region: "us-central1",
    stackNote: "Zero-dependency Node.js · Optical Venn + live URL audit",
    provenanceNote: "Grounded in n=1,369 live LLM answers across 33 brands and 44 competitor pairs.",
  },
  {
    id: "layer-cake",
    numeral: "02",
    slug: "layer-cake",
    name: "Layer Cake",
    tagline: "Pull a video apart the way Gemini 4 does.",
    lensId: "parallels",
    lensLabel: "II · Parallels",
    explainer:
      "Separates any YouTube video or uploaded clip into Gemini 4’s four parallel modalities—Image (70 tok/frame), Voice (32 tok/sec), Video (1 FPS or Agentic timeline), and Text—estimating each layer’s share of a Google AI Mode recommendation and exposing what a text-only blindfold misses.",
    url: "https://layer-cake-ep4mbcxloq-ts.a.run.app/",
    displayHost: "layer-cake (Sydney Cloud Run)",
    mcpUrl: "https://layer-cake-ep4mbcxloq-ts.a.run.app/mcp",
    mcpAuth: "none",
    llmsUrl: "https://layer-cake-ep4mbcxloq-ts.a.run.app/llms.txt",
    agentCardUrl: "https://layer-cake-ep4mbcxloq-ts.a.run.app/.well-known/agent-card.json",
    openApiUrl: "https://layer-cake-ep4mbcxloq-ts.a.run.app/openapi.json",
    webmcp: true,
    region: "australia-southeast1",
    stackNote: "Gemini 4 Interactions API (Static 1 FPS + Agentic) · Live YouTube URL & clip teardown · Nano Banana horology layers",
    provenanceNote: "3 real Gemini 4 teardowns (Headphones 65% non-text, Skincare 75% non-text, B2B SaaS 58% non-text) + live upload/URL runs.",
  },
  {
    id: "myna",
    numeral: "03",
    slug: "myna",
    name: "Myna",
    tagline: "Annoyingly well-informed, inside Claude, ChatGPT & Gemini.",
    lensId: "affinity",
    lensLabel: "III · Affinity",
    explainer:
      "Headless Australian competitive intelligence built as a remote MCP connector rather than another SaaS dashboard. Pull live Meta AU ad longevity, Google Search AUD CPCs, YouTube tactics, and AI shopping share inside your assistant in under 10 seconds.",
    url: "https://myna-ep4mbcxloq-ts.a.run.app/",
    displayHost: "myna (Sydney Cloud Run)",
    mcpUrl: "https://myna-ep4mbcxloq-ts.a.run.app/api/mcp",
    mcpAuth: "oauth-2.1-or-bearer",
    llmsUrl: "https://myna-ep4mbcxloq-ts.a.run.app/llms.txt",
    webmcp: false,
    region: "australia-southeast1",
    stackNote: "Remote MCP (OAuth 2.1 + PKCE) · Every claim tagged OBSERVED / INFERRED / MODELED",
    provenanceNote: "Showcase receipt: Temple & Webster (326 live AU ads, 1.42M/mo AU search, 50% AI SOV).",
  },
  {
    id: "invisibility-audit",
    numeral: "04",
    slug: "invisibility",
    name: "Invisibility Audit",
    tagline: "Stop optimising into the category average.",
    lensId: "compression",
    lensLabel: "I · Compression",
    explainer:
      "Autonomous, MCP-first monitoring that tracks whether your live website and ads are converging toward category competitors (Axis A, 65%) or drifting from your Brand Anchor (Axis B, 35%). Built on a strict derived-analytics-only legal posture.",
    url: "https://invisibility-insurance-ep4mbcxloq-ts.a.run.app/",
    displayHost: "invisibility-insurance (Sydney Cloud Run)",
    mcpUrl: "https://invisibility-insurance-ep4mbcxloq-ts.a.run.app/mcp",
    mcpAuth: "bearer-api-key",
    webmcp: false,
    region: "australia-southeast1",
    stackNote: "9-tool Stateless Streamable HTTP MCP · Derived-analytics-only (zero raw competitor copy stored)",
    disclaimer:
      "Invisibility Insurance is a brand-analytics software service, not an APRA/ASIC-regulated insurance or financial product.",
    provenanceNote: "Dual-Axis Invisibility Risk Score (0–100): 0–24 Distinctive, 75–100 Invisible.",
  },
  {
    id: "australian-agent-audit",
    numeral: "05",
    slug: "agent-audit",
    name: "Australian Agent Audit",
    tagline: "Live map of AI agents meeting Australian brands.",
    lensId: "expression",
    lensLabel: "IV · Expression",
    explainer:
      "Ten ABS-grounded Australian consumer AI agents (Google Gemini and Meta Muse) attempt real, read-only customer-service tasks across 12 major Australian brands every month—surfacing exact friction points, WAF blocks, and satisfaction scores.",
    url: "https://agentaudit.com.au/",
    displayHost: "agentaudit.com.au",
    mcpUrl: "https://agentaudit.com.au/mcp",
    mcpAuth: "none",
    llmsUrl: "https://agentaudit.com.au/llms.txt",
    agentCardUrl: "https://agentaudit.com.au/.well-known/agent-card.json",
    openApiUrl: "https://agentaudit.com.au/openapi.json",
    webmcp: true,
    region: "australia-southeast1",
    stackNote: "WebMCP + Remote MCP + A2A 1.0 + OpenAPI · Monthly automated refresh",
    provenanceNote: "2026-12 snapshot: 15% resolved, 2.8/5 mean satisfaction, top blocker WAF 403, leader Hnry (4.1/5).",
  },
];

export function makingMarkdown(base: string): string {
  const lines: string[] = [
    `← [Ways of Seeing (${base}/)](${base}/index.md) · [llms.txt](${base}/llms.txt) · [Identity MCP](${base}/mcp)`,
    "",
    "# Ways of Making — Curated Experiments · Jack Smyth",
    "",
    "> Working instruments built to test how models compress, read in parallel, triangulate, and express brands. Each runs independently at its own URL with its own MCP surface.",
    "",
    "Each tool corresponds to one of the four lenses in the companion essay (`/` — Ways of Seeing: Compression, Parallels, Affinity, Expression):",
    "",
  ];
  for (const t of STANDALONE_TOOLS) {
    lines.push(
      `## ${t.numeral} · ${t.name} (${t.lensLabel})`,
      `> ${t.tagline}`,
      "",
      t.explainer,
      "",
      `- **Live URL:** ${t.url}`,
      `- **MCP Endpoint:** ${t.mcpUrl} (auth: ${t.mcpAuth})`,
      ...(t.llmsUrl ? [`- **llms.txt:** ${t.llmsUrl}`] : []),
      ...(t.agentCardUrl ? [`- **A2A Agent Card:** ${t.agentCardUrl}`] : []),
      ...(t.openApiUrl ? [`- **OpenAPI:** ${t.openApiUrl}`] : []),
      `- **WebMCP:** ${t.webmcp ? "Yes (document.modelContext.registerTool)" : "No"}`,
      `- **Evidence / Provenance:** ${t.provenanceNote}`,
      ...(t.disclaimer ? [`- **Legal Notice:** ${t.disclaimer}`] : []),
      "",
    );
  }
  lines.push(
    "## Agent Federation Note",
    `Start at ${base}/mcp (read-only identity, thesis, and 16 empirical evidence records) or call \`list_standalone_tools\` to discover and route directly to any experiment's MCP endpoint above.`,
    "",
  );
  return lines.join("\n");
}
