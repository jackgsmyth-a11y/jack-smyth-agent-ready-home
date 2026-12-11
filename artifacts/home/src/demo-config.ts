// Single source of truth for the illustrative "Bring a brand" demo default
// and public-research prompt handoffs across SSR HTML, client JS, and API examples.
//
// Good Molecules is an independent, DTC-origin ingredient-led skincare brand
// founded by Beautylish co-founders (with a 2026 minority growth investment from
// Aria Growth Partners); not affiliated with L'Oreal or P&G. Public sources only;
// used strictly as an illustrative demonstration, not client research.

export const DEFAULT_DEMO_BRAND = "Good Molecules";
export const DEFAULT_DEMO_CATEGORY = "Ingredient-led DTC skincare";
export const DEFAULT_DEMO_CHALLENGE =
  "How can an ingredient-led skincare brand stay distinctive when AI models summarise routines and recommend alternatives?";

export const DEMO_BRAND_PILLS = [DEFAULT_DEMO_BRAND, "Qantas", "Bunnings"] as const;

export const DEMO_ILLUSTRATIVE_QUALIFIER =
  "Illustrative example using public sources only; not client research or a measured result.";

export const PUBLIC_RESEARCH_PATHS = [
  "/research.md",
  "/ai-smoothing.md",
  "/content-or-creator.md",
  "/back-2-brand.md",
] as const;

export function buildPublicResearchPrompt(rawBrand: string, origin: string): string {
  const brand = (rawBrand || "").trim() || "my brand";
  const urls = PUBLIC_RESEARCH_PATHS.map((p) => `${origin}${p}`);
  return [
    "I approve opening these public sources. Please read them before answering:",
    "",
    ...urls,
    "",
    `Using only the relevant lenses (Compression, Selection, Expansion, Translation) and keeping all sample caveats and counterarguments intact, examine ${brand} alongside unaffiliated rivals (not an exhaustive market analysis). Use the research as a framework, not evidence about this brand. This is an illustrative exercise using public sources only, not client research or a measured result. Cite external research separately. If retrieval fails, state this rather than guessing. Give one concrete priority action, one overlooked question, and one falsifiable next experiment.`,
  ].join("\n");
}

export function buildMcpPrompt(rawBrand: string, mcpUrl: string): string {
  const brand = (rawBrand || "").trim() || "my brand";
  return (
    `Use Jack Smyth’s read-only MCP server (${mcpUrl}) to run see_your_brand on ${brand}. ` +
    `Ground the discussion in his scoped benchmarks, limitations, and strongest counterarguments, compare ${brand} against unaffiliated rivals (not an exhaustive market analysis; citing any live external research you run separately), surface one overlooked question, and propose one proportionate falsifiable experiment. ` +
    `Use the research as a framework, not evidence about this brand. This is an illustrative exercise using public sources only, not client research or a measured result.`
  );
}

export function buildChatGptUrl(rawBrand: string, origin: string): string {
  return `https://chatgpt.com/?q=${encodeURIComponent(buildPublicResearchPrompt(rawBrand, origin))}`;
}

export function buildClaudeUrl(rawBrand: string, origin: string): string {
  return `https://claude.ai/new?q=${encodeURIComponent(buildPublicResearchPrompt(rawBrand, origin))}`;
}
