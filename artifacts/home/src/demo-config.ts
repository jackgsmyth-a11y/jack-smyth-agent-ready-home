// Single source of truth for the "Try your brand" companion task builder
// across SSR HTML (site.ts), client JS (home-client.ts), and API/MCP examples.

export type CompanionLens = "compression" | "selection" | "expansion" | "translation";

export const COMPANION_LENS_QUESTIONS: Record<CompanionLens, string> = {
  compression: "What survives a summary?",
  selection: "Whose account supplies the proof?",
  expansion: "What does the asset give you beyond its words?",
  translation: "Would I recognise this brand in another medium?",
};

export const COMPANION_LENS_LABELS: Record<CompanionLens, string> = {
  compression: "I · Compression — What survives a summary?",
  selection: "II · Selection — Whose account supplies the proof?",
  expansion: "III · Expansion — What does the asset give you beyond its words?",
  translation: "IV · Translation — Would I recognise this brand in another medium?",
};

export const DEFAULT_DEMO_BRAND = "Good Molecules";
export const DEFAULT_DEMO_CATEGORY = "Ingredient-led DTC skincare";
export const DEFAULT_DEMO_CHALLENGE =
  "How can an ingredient-led skincare brand stay distinctive when AI models summarise routines and recommend alternatives?";

export const DEMO_BRAND_PILLS = [DEFAULT_DEMO_BRAND, "Qantas", "Bunnings"] as const;

export const DEMO_ILLUSTRATIVE_QUALIFIER =
  "Illustrative example using public sources only; not client research or a measured result.";

export const PUBLIC_RESEARCH_PATHS = [
  "/research.md",
  "/compression.md",
  "/selection.md",
  "/expansion.md",
  "/translation.md",
  "/ai-smoothing.md",
  "/content-or-creator.md",
  "/back-2-brand.md",
] as const;

export const COMPANION_CORE_TASK =
  "Start with the asset I’ve supplied. If you can’t inspect it, say so. What can you recover from it? Pick one detail you’d be tempted to leave out. What might that detail do in another medium? Change the customer’s question. Would you still leave it out? Separate observation from conjecture. Give me one change, one overlooked question and one comparison that could prove you wrong.";

export const MAX_ASSISTANT_URL_LEN = 2000;

export function sanitizeField(raw: string): string {
  return (raw || "").replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
}

export function normalizeLens(raw?: string | null): CompanionLens | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v === "compression" || v === "selection" || v === "expansion" || v === "translation") {
    return v;
  }
  return null;
}

export interface CompanionInput {
  brand: string;
  challenge?: string;
  lens?: CompanionLens | null;
}

export function buildTaskBlock(input: CompanionInput): string {
  const brand = sanitizeField(input.brand) || "my brand";
  const challenge = sanitizeField(input.challenge || "");
  const lensQ = input.lens ? COMPANION_LENS_QUESTIONS[input.lens] : null;
  const lines: string[] = [];
  if (lensQ) lines.push(`Question in focus: ${lensQ}`);
  lines.push(`Brand: ${brand}`);
  if (challenge) {
    lines.push(`Public asset URL or question: ${challenge}`);
  } else {
    lines.push(
      "Asset: none supplied yet — ask me which public asset matters most for this brand, and offer one provisional test to start with.",
    );
  }
  lines.push("");
  lines.push(COMPANION_CORE_TASK);
  return lines.join("\n");
}

export function buildPublicResearchPrompt(rawBrand: string, origin: string, challenge?: string, lens?: CompanionLens | null): string {
  const task = buildTaskBlock({ brand: rawBrand, challenge, lens });
  const urls = PUBLIC_RESEARCH_PATHS.map((p) => `${origin}${p}`);
  return [
    task,
    "",
    "Public research context (use as a framework with all sample caveats and counterarguments intact; cite any outside research separately; if you cannot inspect a source, say so):",
    ...urls,
  ].join("\n");
}

export function buildSelfContainedBrief(rawBrand: string, origin: string, challenge?: string, lens?: CompanionLens | null): string {
  const task = buildTaskBlock({ brand: rawBrand, challenge, lens });
  return [
    task,
    "",
    "Scoped research context (jacksmyth.fyi — use as a framework, not evidence about this brand; cite outside research separately):",
    "- Compression (33 websites, 10 categories, 1,369 AI answers, 44 rival pairs): 72% of distinctive website words did not appear; rival lexical overlap was 52% higher in AI answers. Counterexample: Canva, Figma and Affinity showed 50% lower rival overlap in AI answers; UK breakdown cover was already flat on its own sites. Missing words cannot measure missing meaning.",
    "- Selection (767 AU YouTube videos across 7 brands, 412 cited): 396 independent creators, 8 brand channels, 8 retailers/publishers (supply also differs). In 28 same-creator pairs, direct-answer structure won 82% of pairs; polish was 50%. In 111 AU Meta Muse grocery runs, 94.6% routed to Coles, Woolworths or Aldi; across 86 repeat pairs, retailer overlap was 0.79 while #1 brand Cohen's kappa was 0.24.",
    "- Expansion (16 matched AU pairs): cited videos carried 2.3x as many spoken comparisons per minute; 8-frame visual checks showed no clear separation. Single-video BRXND 2025 capability check is separate from retrieval lift. 12-ad Transcript Blindfold Test is proposed (v1.1, not yet run).",
    "- Translation: shopper refusal of cheaper AI substitutes is untested; US Profound named-brand benchmark is reported/unverified.",
    "",
    `Full index: ${origin}/research.md`,
  ].join("\n");
}

export function buildMcpPrompt(rawBrand: string, mcpUrl: string, challenge?: string, lens?: CompanionLens | null): string {
  const brand = sanitizeField(rawBrand) || "my brand";
  const cleanChallenge = sanitizeField(challenge || "");
  const lensQ = lens ? COMPANION_LENS_QUESTIONS[lens] : null;
  const argParts = [`brand: ${JSON.stringify(brand)}`];
  if (cleanChallenge) argParts.push(`challenge: ${JSON.stringify(cleanChallenge)}`);
  if (lensQ) argParts.push(`context: ${JSON.stringify(lensQ)}`);
  return [
    ...(lensQ ? [`Question in focus: ${lensQ}`] : []),
    `Use Jack Smyth’s read-only MCP server (${mcpUrl}) to call see_your_brand({ ${argParts.join(", ")} }).`,
    "",
    cleanChallenge
      ? COMPANION_CORE_TASK
      : `Ask which public asset matters most for ${brand} and offer one provisional test. ${COMPANION_CORE_TASK}`,
    "",
    "Keep all sample limits and rival caveats intact; cite any outside research separately.",
  ].join("\n");
}

export function buildChatGptUrl(rawBrand: string, origin: string, challenge?: string, lens?: CompanionLens | null): string {
  const url = `https://chatgpt.com/?q=${encodeURIComponent(buildPublicResearchPrompt(rawBrand, origin, challenge, lens))}`;
  return url.length <= MAX_ASSISTANT_URL_LEN ? url : "https://chatgpt.com/";
}

export function buildClaudeUrl(rawBrand: string, origin: string, challenge?: string, lens?: CompanionLens | null): string {
  const url = `https://claude.ai/new?q=${encodeURIComponent(buildPublicResearchPrompt(rawBrand, origin, challenge, lens))}`;
  return url.length <= MAX_ASSISTANT_URL_LEN ? url : "https://claude.ai/new";
}
