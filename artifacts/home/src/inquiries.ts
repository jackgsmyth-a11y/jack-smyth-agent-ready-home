// Four permanent, independently shareable inquiry pages:
// /compression, /selection, /expansion, /translation (HTML + .md + Accept: text/markdown).
// Single typed editorial map validated at startup against evidence.ts, lab-protocol.ts,
// knowledge.ts, and experiment-catalog.ts.
// Private preview switch (FOUR_WAYS_PRIVATE_PREVIEW=1, server-only env var, OFF by default)
// swaps only the /expansion opening paragraph and adds the private method drawer per Section 03B.

import type express from "express";
import { existsSync, readFileSync } from "node:fs";
import { EVIDENCE, EVIDENCE_OWNERS, LENSES, type LensId } from "./evidence.js";
import { LAB_EXPERIMENTS } from "./lab-protocol.js";
import { WORKS } from "./knowledge.js";
import { EXPERIMENTS } from "./experiment-catalog.js";
import { registerEssay } from "./essay.js";
import {
  renderLabelReturn,
  renderPlateI,
  renderPlateII,
  renderPlateIII,
  renderPlateIV,
} from "./plates.js";

export interface InquirySpec {
  id: LensId;
  numeral: "I" | "II" | "III" | "IV";
  name: string;
  path: `/${LensId}`;
  homeAnchor: string;
  h1: string;
  title: string;
  description: string;
  agentSpec: string;
  companionQuestion: string;
  evidenceIds: string[];
  protocolRoles: Array<{ id: string; role: "lead" | "secondary" | "related" }>;
  workIds: string[];
  experimentIds: string[];
  nextHref: string;
  nextLabel: string;
}

export const INQUIRY_MAP: Record<LensId, InquirySpec> = {
  compression: {
    id: "compression",
    numeral: "I",
    name: "Compression",
    path: "/compression",
    homeAnchor: "/#compression",
    h1: "What if a summary made you more distinctive?",
    title: "Compression · What if a summary made you more distinctive? · Jack Smyth",
    description:
      "Across 44 rival pairs, brands shared 52% more vocabulary in AI answers than on their websites. For Canva, Figma and Affinity, overlap fell by half.",
    agentSpec:
      "Inquiry I (Compression): 52% higher rival lexical overlap across 44 pairs vs 50% lower overlap in Canva/Figma/Affinity; self-study fidelity test pre-registered.",
    companionQuestion: "What survives a summary?",
    evidenceIds: [
      "ev-smoothing-vocab",
      "ev-smoothing-rival-proximity",
      "ev-smoothing-functional-sharpening",
    ],
    protocolRoles: [
      { id: "exp-self-study-fidelity", role: "lead" },
      { id: "exp-fractal-fragments", role: "secondary" },
    ],
    workIds: ["w-ai-smoothing"],
    experimentIds: ["facts-with-flair"],
    nextHref: "/selection",
    nextLabel: "What if we kept the creator and changed the video?",
  },
  selection: {
    id: "selection",
    numeral: "II",
    name: "Selection",
    path: "/selection",
    homeAnchor: "/#selection",
    h1: "What if we kept the creator and changed the video?",
    title: "Selection · What if we kept the creator and changed the video? · Jack Smyth",
    description:
      "Across 28 within-creator YouTube pairs, the AI-cited video scored higher for answering the question directly in 82% of pairs; polish was a coin toss.",
    agentSpec:
      "Inquiry II (Selection): 8 of 412 cited videos brand-owned; 28 within-creator pairs 82% direct-answer win vs 50% polish null; explicit-vs-generic test proposed.",
    companionQuestion: "Whose account supplies the proof?",
    evidenceIds: [
      "ev-selection-creator-share",
      "ev-selection-direct-answer",
      "ev-selection-polish-null",
    ],
    protocolRoles: [{ id: "exp-explicit-vs-generic", role: "lead" }],
    workIds: ["w-content-or-creator", "w-back-2-brand"],
    experimentIds: ["field-lab"],
    nextHref: "/expansion",
    nextLabel: "What does a model need eyes and ears for?",
  },
  expansion: {
    id: "expansion",
    numeral: "III",
    name: "Expansion",
    path: "/expansion",
    homeAnchor: "/#expansion",
    h1: "What does a model need eyes and ears for?",
    title: "Expansion · What does a model need eyes and ears for? · Jack Smyth",
    description:
      "In 16 matched video pairs, cited uploads carried 2.3x as many spoken comparisons per minute while eight keyframes showed no clear visual separation.",
    agentSpec:
      "Inquiry III (Expansion): 16-pair spoken trade-offs (2.3x) vs 8-frame visual null; BRXND talk (06:01/05:12/10:45); 12-ad Transcript Blindfold Test proposed v1.1.",
    companionQuestion: "What does the asset give you beyond its words?",
    evidenceIds: [
      "ev-expansion-spoken-tradeoffs",
      "ev-expansion-visual-null",
      "ev-expansion-brxnd-video",
    ],
    protocolRoles: [{ id: "exp-multimodal-increment", role: "lead" }],
    workIds: ["w-brxnd-talk", "w-content-or-creator"],
    experimentIds: ["field-lab"],
    nextHref: "/translation",
    nextLabel: "Would I recognise my bank by the way a tick moves?",
  },
  translation: {
    id: "translation",
    numeral: "IV",
    name: "Translation",
    path: "/translation",
    homeAnchor: "/#translation",
    h1: "Would I recognise my bank by the way a tick moves?",
    title: "Translation · Would I recognise my bank by the way a tick moves? · Jack Smyth",
    description:
      "A composer can brief a silent confirmation without writing a word. Whether people recognise the brand—or refuse a cheaper substitute—remains an open question.",
    agentSpec:
      "Inquiry IV (Translation): Authored 3-note silent tick thought experiment; open question on cross-modal brand recognition and shopper refusal; related protocols linked.",
    companionQuestion: "Would I recognise this brand in another medium?",
    evidenceIds: ["ev-selection-muse-retail", "ev-translation-profound-named"],
    protocolRoles: [
      { id: "exp-fractal-fragments", role: "related" },
      { id: "exp-explicit-vs-generic", role: "related" },
    ],
    workIds: ["w-back-2-brand"],
    experimentIds: ["leaderbored"],
    nextHref: "/#work-with-me",
    nextLabel: "What are your brand assets communicating to and through machines?",
  },
};

export const INQUIRY_LIST: readonly InquirySpec[] = [
  INQUIRY_MAP.compression,
  INQUIRY_MAP.selection,
  INQUIRY_MAP.expansion,
  INQUIRY_MAP.translation,
];

/**
 * Startup/build integrity validator required by Section 06.
 * Throws if any evidence ID, protocol ID, work ID, experiment ID, editorial owner,
 * or evidence counterargument/caveat is missing or duplicated.
 */
export function validateInquiryRegistry(): void {
  const evidenceById = new Map(EVIDENCE.map((e) => [e.id, e]));
  const labById = new Map(LAB_EXPERIMENTS.map((e) => [e.id, e]));
  const workById = new Map(WORKS.map((w) => [w.id, w]));
  const expById = new Map(EXPERIMENTS.map((x) => [x.id, x]));
  const lensIds = new Set(LENSES.map((l) => l.id));

  // Verify every EvidenceObject has exactly one valid editorial owner in EVIDENCE_OWNERS
  const ownedIds = new Set<string>();
  for (const ev of EVIDENCE) {
    const owner = EVIDENCE_OWNERS[ev.id];
    if (!owner || !lensIds.has(owner)) {
      throw new Error(`Missing or invalid editorial owner for evidence record: ${ev.id}`);
    }
    if (ownedIds.has(ev.id)) {
      throw new Error(`Duplicate evidence record ID: ${ev.id}`);
    }
    ownedIds.add(ev.id);
    if (!ev.limitations_and_conflicts?.trim() || !ev.counterargument?.trim()) {
      throw new Error(`Missing caveat or counterargument on evidence record: ${ev.id}`);
    }
  }
  for (const ownerKey of Object.keys(EVIDENCE_OWNERS)) {
    if (!evidenceById.has(ownerKey)) {
      throw new Error(`EVIDENCE_OWNERS references unknown evidence ID: ${ownerKey}`);
    }
  }

  for (const iq of INQUIRY_LIST) {
    if (!lensIds.has(iq.id)) {
      throw new Error(`Inquiry references unknown lens ID: ${iq.id}`);
    }
    for (const evId of iq.evidenceIds) {
      const ev = evidenceById.get(evId);
      if (!ev) throw new Error(`Inquiry ${iq.id} references unknown evidence ID: ${evId}`);
      if (!ev.limitations_and_conflicts?.trim()) {
        throw new Error(`Inquiry ${iq.id} cites evidence without caveat: ${evId}`);
      }
    }
    for (const p of iq.protocolRoles) {
      if (!labById.has(p.id)) {
        throw new Error(`Inquiry ${iq.id} references unknown protocol ID: ${p.id}`);
      }
    }
    for (const wId of iq.workIds) {
      if (!workById.has(wId)) {
        throw new Error(`Inquiry ${iq.id} references unknown work ID: ${wId}`);
      }
    }
    for (const xId of iq.experimentIds) {
      if (!expById.has(xId)) {
        throw new Error(`Inquiry ${iq.id} references unknown experiment ID: ${xId}`);
      }
    }
  }
}

function labMeta(id: string): { title: string; status: string; date: string; version: string } {
  const rec = LAB_EXPERIMENTS.find((e) => e.id === id);
  if (!rec) throw new Error(`Unknown lab record: ${id}`);
  return { title: rec.title, status: rec.status, date: rec.date, version: rec.version };
}

interface PrivateExpansionInset {
  paragraphs: string[];
  caption: string;
  sourceLabel: string;
  sourceUrl: string;
  drawerSummary: string;
  drawerText: string;
  corroborating?: Array<{ label: string; url: string }>;
  corroboratingNote?: string;
}

function escapeHtmlText(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function loadPrivateExpansionInset(): PrivateExpansionInset | null {
  if (process.env.FOUR_WAYS_PRIVATE_PREVIEW !== "1") return null;
  const insetPath = process.env.FOUR_WAYS_PRIVATE_INSET_FILE;
  if (!insetPath || !existsSync(insetPath)) return null;
  try {
    const parsed = JSON.parse(readFileSync(insetPath, "utf8")) as Partial<PrivateExpansionInset>;
    if (!Array.isArray(parsed.paragraphs) || !parsed.paragraphs.length || !parsed.caption || !parsed.sourceUrl) {
      return null;
    }
    return parsed as PrivateExpansionInset;
  } catch {
    return null;
  }
}

function inquiryHeader(iq: InquirySpec): string {
  return `<header class="iq-head">
  <p class="iq-kicker"><a href="/">How machines see brands</a> <span>·</span> <strong>${iq.numeral} · ${iq.name}</strong></p>
  <h1>${iq.h1}</h1>
</header>`;
}

function inquiryFoot(iq: InquirySpec): string {
  return `<nav class="iq-foot" aria-label="Continue">
  <div class="iq-foot-cta">
    <a class="btn primary" href="/?lens=${iq.id}#mcp">Try your brand</a>
    <a class="iq-back" href="${iq.homeAnchor}">Back to the essay</a>
  </div>
  <p class="iq-next"><a href="${iq.nextHref}">${iq.nextLabel} →</a></p>
</nav>`;
}

function renderCompressionHtml(): string {
  const iq = INQUIRY_MAP.compression;
  const selfStudy = labMeta("exp-self-study-fidelity");
  const fragments = labMeta("exp-fractal-fragments");
  return `${inquiryHeader(iq)}
<p class="iq-lead">I went looking for brands that sounded more alike in AI answers. Three design tools gave me precisely the opposite problem.</p>

<section id="plate" class="iq-plate-sec">
  ${renderPlateI("inquiry")}
</section>

<section id="evidence" class="iq-sec">
  <p>Across 44 rival pairs, brands shared <a href="/research#ev-smoothing-rival-proximity">52% more vocabulary</a> in AI answers than on their websites. For Canva, Figma and Affinity, <a href="/research#ev-smoothing-functional-sharpening">overlap fell by half</a>. The tools did different jobs. A summary could make that easier to see.</p>
  <p class="iq-link-line"><a href="/ai-smoothing">Read The AI Smoothing Test →</a></p>
</section>

<section id="next-test" class="iq-lab">
  <p>I’ve volunteered my own site. Can a machine give you a more faithful account of what I think without making me unbearable to read?</p>
  <p class="iq-test-row"><a href="/experiments/field-lab#exp-self-study-fidelity"><strong>Self-study: faithful machine understanding</strong></a> <span class="iq-meta">${selfStudy.status} · ${selfStudy.date}</span></p>
  <p class="iq-falsifier">If the structured version buys no accuracy, or readers reject the prose, I’ll have to rethink it. <a href="/experiments/field-lab/protocol.md">Protocol</a></p>
  <p class="iq-secondary">Also open: <a href="/experiments/field-lab#exp-fractal-fragments">What if a single fragment gave the brand away?</a> <span class="iq-meta">${fragments.status} · ${fragments.date}</span></p>
</section>

${inquiryFoot(iq)}`;
}

function renderSelectionHtml(): string {
  const iq = INQUIRY_MAP.selection;
  const explicit = labMeta("exp-explicit-vs-generic");
  return `${inquiryHeader(iq)}
<p class="iq-lead">Of 412 videos cited, eight came from brand channels. If I were selling influencer marketing I’d stop there. Trouble is, I don’t know how many videos each side had in the running.</p>

<section id="plate" class="iq-plate-sec">
  ${renderPlateII("inquiry")}
</section>

<section id="evidence" class="iq-sec">
  <p class="iq-sub">28 pairs. Same creator in each pair.</p>
  <p>In <a href="/research#ev-selection-direct-answer">82% of pairs</a> the cited video scored higher for answering the question directly. <a href="/research#ev-selection-polish-null">For polish it was a coin toss.</a> We can’t tell you why either video was cited.</p>
  <p class="iq-link-line"><a href="/content-or-creator">Read Content or Creator →</a></p>
</section>

<section id="next-test" class="iq-lab">
  <p>The creator is one person who can put a brand into the answer. What happens when the customer puts it into the question?</p>
  <p class="iq-test-row"><a href="/experiments/field-lab#exp-explicit-vs-generic"><strong>Explicit human preference vs. generic prompts</strong></a> <span class="iq-meta">${explicit.status} · ${explicit.date}</span></p>
  <p class="iq-falsifier">If naming the brand barely changes the recommendation, I’ve given the customer’s head start too much credit. <a href="/experiments/field-lab/protocol.md">Protocol</a></p>
  <p class="iq-secondary"><a href="/back-2-brand">Where did the shopper get sent? →</a></p>
</section>

${inquiryFoot(iq)}`;
}

function renderExpansionHtml(): string {
  const iq = INQUIRY_MAP.expansion;
  const blindfold = labMeta("exp-multimodal-increment");
  const priv = loadPrivateExpansionInset();

  const openingHtml = priv
    ? `<div class="iq-private-inset" data-private-preview="1">
  ${priv.paragraphs.map((p) => `<p class="iq-lead">${escapeHtmlText(p)}</p>`).join("\n  ")}
  <p class="iq-private-cap">${escapeHtmlText(priv.caption)} · <a href="${escapeHtmlText(priv.sourceUrl)}" target="_blank" rel="noopener">${escapeHtmlText(priv.sourceLabel)} ↗</a></p>
  <details class="iq-drawer">
    <summary>${escapeHtmlText(priv.drawerSummary)}</summary>
    <p>${escapeHtmlText(priv.drawerText)}</p>
    ${
      priv.corroborating?.length
        ? `<p>${priv.corroborating.map((c) => `<a href="${escapeHtmlText(c.url)}" target="_blank" rel="noopener">${escapeHtmlText(c.label)} ↗</a>`).join(" · ")}${priv.corroboratingNote ? ` — ${escapeHtmlText(priv.corroboratingNote)}` : ""}</p>`
        : ""
    }
  </details>
</div>`
    : `<p class="iq-lead">Imagine a transcript that tells you what two serums cost, what’s in them and what they promise. You’re standing in the chemist. Which bottle is yours?</p>`;

  return `${inquiryHeader(iq)}
${openingHtml}

<section id="plate" class="iq-plate-sec">
  ${renderPlateIII("inquiry")}
</section>

<section id="evidence" class="iq-sec">
  <p>In 16 matched pairs of travel and car videos, the cited videos contained <a href="/research#ev-expansion-spoken-tradeoffs">2.3 times as many spoken comparisons per minute</a>. Checking eight frames per video, we found <a href="/research#ev-expansion-visual-null">no clear visual difference</a>. Eight frames can miss a great deal.</p>
  <details id="brxnd-exhibit" class="iq-drawer">
    <summary>One talk compared with its description</summary>
    <p class="iq-drawer-note">Historical single-video capability observation (<a href="/research#ev-expansion-brxnd-video">BRXND LA 2025 talk</a> · <a href="https://www.youtube.com/watch?v=MHm_zAgki1s" target="_blank" rel="noopener">source video ↗</a>). Separate from the 16-pair pilot and the proposed Blindfold test.</p>
    <ul class="iq-pins">
      <li><a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=361s" target="_blank" rel="noopener"><strong>06:01 ↗</strong></a> — American Airlines takes a generous share of first recommendations from Llama 3.1 and a sliver from Gemini 1.5.</li>
      <li><a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=312s" target="_blank" rel="noopener"><strong>05:12 ↗</strong></a> — The slide separates being mentioned from coming first. The Delta figure is unverified. Its denominator wasn’t published.</li>
      <li><a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=645s" target="_blank" rel="noopener"><strong>10:45 ↗</strong></a> — The critique of the leaf-blower gag was already on screen. Gemini recovered an earlier judgement.</li>
    </ul>
  </details>
</section>

<section id="next-test" class="iq-lab">
  <p>Give Gemini 12 ads. In a separate comparison, give it just the transcripts, on-screen words, titles and descriptions. What can it verify from the films alone?</p>
  <p class="iq-test-row"><a href="/experiments/field-lab#exp-multimodal-increment"><strong>The Transcript Blindfold Test</strong></a> <span class="iq-meta">${blindfold.status} · v${blindfold.version} · ${blindfold.date}</span></p>
  <p class="iq-falsifier">If the films add fewer than one verified non-textual brand cue per ad on average, or unsupported claims outnumber verified additions, we’ll publish the null. <a href="/experiments/field-lab/protocol.md">Protocol</a></p>
</section>

${inquiryFoot(iq)}`;
}

function renderTranslationHtml(): string {
  const iq = INQUIRY_MAP.translation;
  const fragments = labMeta("exp-fractal-fragments");
  const explicit = labMeta("exp-explicit-vs-generic");
  return `${inquiryHeader(iq)}
<p class="iq-lead">I can tell you what a tick means. I’m interested in whether I could tell you whose it was.</p>

<section id="plate" class="iq-plate-sec">
  ${renderPlateIV("inquiry")}
  ${renderLabelReturn("inquiry")}
</section>

<section id="evidence" class="iq-sec">
  <p>A composer has given a designer a brief without writing a word. What would a machine have to preserve for you to know the two belonged together?</p>
  <p class="iq-open-q"><strong>Open question:</strong> Could people pick the right bank from several silent confirmations, even if they understood all of them?</p>
</section>

<section id="next-test" class="iq-lab">
  <p>There’s a commercial version of the question. If my assistant offers me a cheaper substitute, do I insist on mine? We haven’t asked the shopper yet.</p>
  <p class="iq-related-label">Related tests (neither studies the tick or measures actual refusal):</p>
  <ul class="iq-related-list">
    <li><a href="/experiments/field-lab#exp-fractal-fragments">Brand-fragment recognition</a> <span class="iq-meta">${fragments.status} · ${fragments.date}</span></li>
    <li><a href="/experiments/field-lab#exp-explicit-vs-generic">Explicit human preference vs. generic prompts</a> <span class="iq-meta">${explicit.status} · ${explicit.date}</span></li>
    <li><a href="/back-2-brand">Back 2 Brand</a> — where an assistant sends you vs. what you buy</li>
  </ul>
</section>

${inquiryFoot(iq)}`;
}

function renderInquiryMarkdown(id: LensId, base: string): string {
  const iq = INQUIRY_MAP[id];
  if (id === "compression") {
    const selfStudy = labMeta("exp-self-study-fidelity");
    const fragments = labMeta("exp-fractal-fragments");
    return [
      `# ${iq.numeral} · ${iq.name} — ${iq.h1}`,
      "",
      "I went looking for brands that sounded more alike in AI answers. Three design tools gave me precisely the opposite problem.",
      "",
      "## Plate I · The Stack — How to lose a vineyard (fictional label)",
      "- Step 0 (Original): Three sisters in Marananga hand-picked this Barossa Grenache. Eighteen days on skins. Wild fennel on the nose.",
      "- Step 5 (Category wallpaper): Our winemakers made this red wine. Carefully crafted. A smooth, balanced finish.",
      "- Depth comparison: Keep the words (locks original copy while removing the five printed ink marks).",
      "",
      "## Evidence",
      `Across 44 rival pairs, brands shared [52% more vocabulary](${base}/research#ev-smoothing-rival-proximity) in AI answers than on their websites. For Canva, Figma and Affinity, [overlap fell by half](${base}/research#ev-smoothing-functional-sharpening). The tools did different jobs. A summary could make that easier to see.`,
      "",
      `- [Read The AI Smoothing Test](${base}/ai-smoothing.md)`,
      "",
      "## Next test",
      "I’ve volunteered my own site. Can a machine give you a more faithful account of what I think without making me unbearable to read?",
      `- [Self-study: faithful machine understanding](${base}/experiments/field-lab#exp-self-study-fidelity) (${selfStudy.status} · ${selfStudy.date}) — If the structured version buys no accuracy, or readers reject the prose, I’ll have to rethink it.`,
      `- [What if a single fragment gave the brand away?](${base}/experiments/field-lab#exp-fractal-fragments) (${fragments.status} · ${fragments.date})`,
      "",
      `- [Try your brand](${base}/?lens=compression#mcp) · [Back to the essay](${base}/#compression) · [Next: ${iq.nextLabel}](${base}${iq.nextHref}.md)`,
    ].join("\n");
  }
  if (id === "selection") {
    const explicit = labMeta("exp-explicit-vs-generic");
    return [
      `# ${iq.numeral} · ${iq.name} — ${iq.h1}`,
      "",
      "Of 412 videos cited, eight came from brand channels. If I were selling influencer marketing I’d stop there. Trouble is, I don’t know how many videos each side had in the running.",
      "",
      "## Plate II · The Mask — Would you buy 'easy to use'? (illustration · fictional product)",
      "- Question 1 (“Can I open it in gloves?”): The tag makes a claim. The glove gives you something to check.",
      "- Question 2 (“Will it keep my gear dry?”): There’s no evidence of that here.",
      "",
      "## Evidence (28 pairs. Same creator in each pair.)",
      `In [82% of pairs](${base}/research#ev-selection-direct-answer) the cited video scored higher for answering the question directly. [For polish it was a coin toss.](${base}/research#ev-selection-polish-null) We can’t tell you why either video was cited.`,
      "",
      `- [Read Content or Creator](${base}/content-or-creator.md)`,
      "",
      "## Next test",
      "The creator is one person who can put a brand into the answer. What happens when the customer puts it into the question?",
      `- [Explicit human preference vs. generic prompts](${base}/experiments/field-lab#exp-explicit-vs-generic) (${explicit.status} · ${explicit.date}) — If naming the brand barely changes the recommendation, I’ve given the customer’s head start too much credit.`,
      `- [Where did the shopper get sent?](${base}/back-2-brand.md)`,
      "",
      `- [Try your brand](${base}/?lens=selection#mcp) · [Back to the essay](${base}/#selection) · [Next: ${iq.nextLabel}](${base}${iq.nextHref}.md)`,
    ].join("\n");
  }
  if (id === "expansion") {
    const blindfold = labMeta("exp-multimodal-increment");
    const priv = loadPrivateExpansionInset();
    const opening = priv
      ? [...priv.paragraphs, "", `_${priv.caption} (${priv.sourceLabel}: ${priv.sourceUrl})_`].join("\n\n")
      : "Imagine a transcript that tells you what two serums cost, what’s in them and what they promise. You’re standing in the chemist. Which bottle is yours?";
    return [
      `# ${iq.numeral} · ${iq.name} — ${iq.h1}`,
      "",
      opening,
      "",
      "## Plate III · The Strip — Is someone coming home?",
      "- One identical six-second loop (shadow crosses light, latch turns). Soundtrack A: warm rising chord. Soundtrack B: unresolved close notes.",
      "- Could the soundtrack change a model’s reading too?",
      "",
      "## Evidence",
      `In 16 matched pairs of travel and car videos, the cited videos contained [2.3 times as many spoken comparisons per minute](${base}/research#ev-expansion-spoken-tradeoffs). Checking eight frames per video, we found [no clear visual difference](${base}/research#ev-expansion-visual-null). Eight frames can miss a great deal.`,
      "",
      "### One talk compared with its description (BRXND LA 2025)",
      "Historical single-video capability observation — separate from the 16-pair pilot and the proposed Blindfold test.",
      "- 06:01 (https://www.youtube.com/watch?v=MHm_zAgki1s&t=361s): American Airlines takes a generous share of first recommendations from Llama 3.1 and a sliver from Gemini 1.5.",
      "- 05:12 (https://www.youtube.com/watch?v=MHm_zAgki1s&t=312s): The slide separates being mentioned from coming first. The Delta figure is unverified. Its denominator wasn’t published.",
      "- 10:45 (https://www.youtube.com/watch?v=MHm_zAgki1s&t=645s): The critique of the leaf-blower gag was already on screen. Gemini recovered an earlier judgement.",
      "",
      "## Next test",
      "Give Gemini 12 ads. In a separate comparison, give it just the transcripts, on-screen words, titles and descriptions. What can it verify from the films alone?",
      `- [The Transcript Blindfold Test](${base}/experiments/field-lab#exp-multimodal-increment) (${blindfold.status} · v${blindfold.version} · ${blindfold.date}) — If the films add fewer than one verified non-textual brand cue per ad on average, or unsupported claims outnumber verified additions, we’ll publish the null.`,
      "",
      `- [Try your brand](${base}/?lens=expansion#mcp) · [Back to the essay](${base}/#expansion) · [Next: ${iq.nextLabel}](${base}${iq.nextHref}.md)`,
    ].join("\n");
  }
  const fragments = labMeta("exp-fractal-fragments");
  const explicit = labMeta("exp-explicit-vs-generic");
  return [
    `# ${iq.numeral} · ${iq.name} — ${iq.h1}`,
    "",
    "I can tell you what a tick means. I’m interested in whether I could tell you whose it was.",
    "",
    "## Plate IV · The Fan — A thought experiment",
    "- Three notes (392, 494, 587 Hz at 0, 180, 660 ms) and a silent two-stroke tick composed for this page. Adjustable middle beat (100–560 ms).",
    "- Return to the label: plays the rhythm silently through the three etched sisters from Plate I (“Your table is booked.”).",
    "",
    "## Open question",
    "A composer has given a designer a brief without writing a word. What would a machine have to preserve for you to know the two belonged together?",
    "",
    "Open question: Could people pick the right bank from several silent confirmations, even if they understood all of them?",
    "",
    "## Related tests",
    "There’s a commercial version of the question. If my assistant offers me a cheaper substitute, do I insist on mine? We haven’t asked the shopper yet (neither test below studies the tick or measures actual refusal).",
    `- [Brand-fragment recognition](${base}/experiments/field-lab#exp-fractal-fragments) (${fragments.status} · ${fragments.date})`,
    `- [Explicit human preference vs. generic prompts](${base}/experiments/field-lab#exp-explicit-vs-generic) (${explicit.status} · ${explicit.date})`,
    `- [Back 2 Brand](${base}/back-2-brand.md) — where an assistant sends you vs. what you buy`,
    "",
    `- [Try your brand](${base}/?lens=translation#mcp) · [Back to the essay](${base}/#translation) · [Return to the final question](${base}/#work-with-me)`,
  ].join("\n");
}

export function registerInquiries(app: express.Express, origin: (req: express.Request) => string): void {
  validateInquiryRegistry();

  const renderers: Record<LensId, () => string> = {
    compression: renderCompressionHtml,
    selection: renderSelectionHtml,
    expansion: renderExpansionHtml,
    translation: renderTranslationHtml,
  };

  for (const iq of INQUIRY_LIST) {
    registerEssay(app, origin, {
      path: iq.path,
      title: iq.title,
      description: iq.description,
      agentSpec: iq.agentSpec,
      variant: "inquiry",
      markdown: (base) => renderInquiryMarkdown(iq.id, base),
      bodyHtml: renderers[iq.id](),
      renderBodyHtml: () => renderers[iq.id](),
    });
  }
}
