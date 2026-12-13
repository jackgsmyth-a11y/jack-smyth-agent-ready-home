import type express from "express";
import { page } from "./site.js";
import { WORKS, SOURCES } from "./knowledge.js";
import { EXPERIMENTS } from "./experiment-catalog.js";
import {
  EVIDENCE,
  LENSES,
  WORLDVIEW_AND_HYPOTHESES,
  evidenceForLens,
  ownedEvidenceForLens,
  type EpistemicStatus,
  type EvidenceObject,
  type ProvenanceScope,
} from "./evidence.js";

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const STATUS_LABEL: Record<EpistemicStatus, string> = {
  OBSERVED: "Observed",
  INTERPRETED: "Interpreted",
  HYPOTHESISED: "Hypothesised",
  REPORTED_UNVERIFIED: "Reported · unverified",
};

const PROV_LABEL: Record<ProvenanceScope, string> = {
  "brandtech-enabled": "Brandtech Share of Model-enabled",
  "jack-personal-inquiry": "Jack Smyth personal inquiry",
  "external-reported": "External reported source",
};

const HUMAN_PROV_LABEL: Record<ProvenanceScope, string> = {
  "brandtech-enabled": "",
  "jack-personal-inquiry": "Personal inquiry",
  "external-reported": "External source",
};

interface HumanCardCopy {
  headline: string;
  takeaway: string;
  figure: string;
}

const HUMAN_CARDS: Record<string, HumanCardCopy> = {
  "ev-smoothing-vocab": {
    headline: "72% of a brand’s distinctive website words were absent in sampled generic AI answers",
    takeaway:
      "Generic category answers drop most signature homepage copy—measuring heavy wording compression, though not proven loss of brand meaning.",
    figure: "72% absent · 33 brands across 10 categories (1,369 AI answers)",
  },
  "ev-smoothing-rival-proximity": {
    headline: "Two-thirds of rival pairs sound closer to each other in AI than to their own sites",
    takeaway:
      "In generic category summaries, models paraphrase direct competitors into shared wording rather than preserving each brand’s own voice.",
    figure: "66% of pairs closer to a rival · 44 competitor pairs (1,369 AI answers)",
  },
  "ev-smoothing-functional-sharpening": {
    headline: "Counterexample: functional software rivals sounded less alike in AI than on their own sites",
    takeaway:
      "Smoothing is not universal—when tools own clear buying jobs, AI models walk past generic mission statements and separate them more sharply.",
    figure: "50% lower rival overlap across 3 Design Tools brands (Canva, Figma, Affinity); 28% lower in UK Baby Care",
  },
  "ev-smoothing-utilities-flat": {
    headline: "Null finding: regulated utilities were already near-identical before AI arrived",
    takeaway:
      "Where compliance boilerplate had already flattened competitors’ homepages, AI left their sameness unchanged—you cannot blame the model for copy that was already flat.",
    figure: "33% blind brand ID across 3 UK Breakdown Cover brands (chance level)",
  },
  "ev-selection-creator-share": {
    headline: "Independent creators held almost all sampled Australian YouTube AI citations",
    takeaway:
      "Models overwhelmingly cited independent people testing products over official brand channels, making third-party proof far harder to replace with owned copy.",
    figure: "96.1% independent creators (396 of 412; plus 8 retailers/publishers = 404 third-party) vs. 1.9% official brand channels (8 of 412) · 7-brand benchmark (separate from the 38-brand, 2,409-video creator graph)",
  },
  "ev-selection-direct-answer": {
    headline: "Answering the buyer’s question directly won 82% of within-creator pairs",
    takeaway:
      "Comparing a creator’s cited and uncited uploads shows that clear verdicts, real trade-offs, and hands-on demonstrations separate what AI retrieves.",
    figure: "82% pair win rate · 28 within-creator pairs (from 113 scored videos)",
  },
  "ev-selection-polish-null": {
    headline: "Null finding: production polish and unscripted feel did not separate cited videos",
    takeaway:
      "Once a creator clears a basic quality floor, paying extra for studio gloss—or chasing raw vlog style—did not lift AI citations within the same channel.",
    figure: "50% pair win rate on polish (79 vs. 78); authenticity flat · 28 within-creator pairs",
  },
  "ev-selection-multiplatform": {
    headline: "Cross-platform legitimacy beat raw YouTube subscriber count",
    takeaway:
      "Smaller specialists active and verified across multiple platforms were cited far more often than single-platform channels with larger follower counts.",
    figure: "2.3× creator-level citation odds across 2+ platforms · 744 resolved creators, 403 social profiles (38-brand, 2,409-video creator graph, separate from the 7-brand benchmark)",
  },
  "ev-selection-paid-observational": {
    headline: "Commercially backed creators appeared more often in cited cohorts (observational)",
    takeaway:
      "Paid partnerships did not appear to penalise creators in AI citations—likely because brands already vet and fund the specialists who publish useful proof, though causality is untested.",
    figure: "64.9% vs. 35.0% entity citation rate with Meta Partnership Ads · 779 creators; 676 videos",
  },
  "ev-selection-muse-retail": {
    headline: "Unbranded Australian grocery queries in Meta Muse routed straight to supermarkets",
    takeaway:
      "In everyday grocery runs, assistants named multiple brands yet routed 94.6% of shopping paths straight to Coles, Woolworths, or Aldi rather than brand websites (Coles-aligned shoppers were sent to Coles 85–92%, and Woolworths-aligned shoppers to Woolworths 80–93%); in car insurance, 100% of click-outs routed to comparison sites while named insurer mentions locked onto local state providers (Melbourne got Victoria-only RACV 100% vs. 0% in Sydney and Brisbane).",
    figure: "94.6% to Coles, Woolworths, or Aldi; 2.7% brand.com · Coles 85–92% / Woolworths 80–93% by shopper context · 111 unbranded AU grocery runs (245 total)",
  },
  "ev-selection-muse-instability": {
    headline: "Retailer routing held steady across repeat runs while #1 brand picks fluctuated",
    takeaway:
      "Asking the exact same prompt twice kept the supermarket steady but shuffled the top brand pick—showing AI shortlists are not fixed rankings.",
    figure: "79% retailer overlap vs. low repeat agreement on #1 brand · 86 repeat pairs",
  },
  "ev-expansion-spoken-tradeoffs": {
    headline: "Spoken trade-offs separated cited videos by the same creator (pilot)",
    takeaway:
      "In the Travel and Auto pilot, spoken comparison language (‘versus’, ‘worth it’, ‘pros and cons’) appeared more than twice as often per minute in cited long-form videos.",
    figure: "2.3× spoken comparison cues per minute (80% of decided pairs) · 16 long-form pairs",
  },
  "ev-expansion-visual-null": {
    headline: "Null finding: static visual B-roll and overlays showed no citation lift at pilot size",
    takeaway:
      "Across the same 16 video pairs (checked across 8 chronological keyframes via lightweight Qwen2.5-VL-3B), on-screen specs and product shots did not separate cited uploads—so visual retrieval lift remains unproven pending the Transcript Blindfold Test.",
    figure: "No separation on product frames, overlays (12% vs. 12%), or brand visibility (88% vs. 88%) · 8-keyframe Qwen2.5-VL-3B check",
  },
  "ev-expansion-brxnd-video": {
    headline: "One multimodal model extracted charts and visual gags absent from video metadata",
    takeaway:
      "Handing an 11-minute talk directly to Gemini surfaced on-screen charts and visual gags missing from its text description—showing vision capability, not proven search retrieval lift. The Delta 91% / rank 7 slide shown in that talk is Reported · unverified (BRXND 2025 talk; denominator unpublished).",
    figure:
      "3 metadata-absent moments from 11:22 talk · Delta 91% / rank 7: Reported · unverified (BRXND 2025 talk; denominator unpublished)",
  },
  "ev-translation-profound-named": {
    headline: "External US finding: higher agent win rates when a shopper names the brand",
    takeaway:
      "Profound’s US benchmark suggests naming a challenger brand in the prompt sharply raises its selection rate, though it has not yet been tested in Australia.",
    figure: "#2 challenger 9.2% → 72.4% when named · 294 US runs across 98 categories (external)",
  },
  "ev-legacy-b2a-conversion": {
    headline: "Historical 2025 forecast: browsing-agent conversion lift and 2026 agent adoption",
    takeaway:
      "Early 2025 figures cited in The Drum lacked published denominators and overestimated near-term consumer checkout adoption—kept here for transparency.",
    figure: "Up to 69% reported conversion lift; 7-agent forecast · denominator unpublished",
  },
};

function renderEvidenceHeadline(ev: EvidenceObject): string {
  return HUMAN_CARDS[ev.id]?.headline || ev.metric;
}

function clarifyCounterargument(text: string): string {
  return text.replace(
    /in functional software \(Canva, Figma, Affinity\), AI answers actually showed 50% lower lexical overlap than their own websites/i,
    "rival tools across three Design Tools brands (Canva, Figma, Affinity) showed 50% lower brand-to-brand lexical overlap in AI answers than on their own websites—AI sharpened their positioning rather than smoothing it",
  );
}

function humanizeResearchText(text: string): string {
  return clarifyCounterargument(text)
    .replace(/\s*\((?:exp|ev)-[a-z0-9-]+(?:,\s*[^)]*)?\)/gi, "")
    .replace(/\s*\[(?:exp|ev)-[a-z0-9-]+\]/gi, "")
    .replace(/\b(?:exp|ev)-[a-z0-9-]+\b/gi, "")
    .replace(/\bREPORTED_UNVERIFIED\b/g, "Reported · unverified")
    .replace(/\bPROPOSED\s*·\s*NOT YET RUN\b/g, "proposed — not yet run")
    .replace(/\bNOT YET RUN\b/g, "not yet run")
    .replace(/\bOBSERVED\b/g, "Observed")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .trim();
}

function humanFrameStatement(frame: (typeof WORLDVIEW_AND_HYPOTHESES)[number]): string {
  if (frame.id === "wv-one-audience") {
    return "In 2025 I called AI agents a new audience; today I see one human audience mediated by machines across 1.5B–2B+ monthly Google AI Overviews and conversational assistants. In Australian Meta Muse runs, 94.6% of unbranded grocery paths routed to Coles, Woolworths, or Aldi—85–92% to Coles and 80–93% to Woolworths by shopper alignment—while repeat prompts shifted #1 picks; fixed-brand copy re-composition remains an open test. You don’t control that edit; you control the footage—every product page, creator clip, and brand film becomes a brief machines compose from.";
  }
  return humanizeResearchText(frame.statement);
}

export function researchMarkdown(base: string): string {
  const L: string[] = [
    `← [All pages](${base}/llms.txt) · [Homepage essay](${base}/) · [JSON knowledge base](${base}/knowledge.json)`,
    "",
    "# Research Catalogue — Four Enduring Questions",
    "",
    "> Canonical, standalone index of Jack Smyth's empirical studies, experiments, nulls, counterevidence, and open hypotheses on how machines mediate brand meaning.",
    "",
    `- Canonical URL: ${base}/research`,
    `- Markdown URL: ${base}/research.md`,
    `- Machine-readable JSON: ${base}/knowledge.json`,
    `- Read-only MCP endpoint: ${base}/mcp`,
    `- Coverage: ${EVIDENCE.length} evidence records (including ${EVIDENCE.filter((e) => e.is_null_or_counterevidence).length} counterexamples/nulls) distilled from ${SOURCES.length - 1} published sources`,
    "",
    "## Worldview vs. Hypotheses (Not Empirical Findings)",
    "",
  ];

  for (const frame of WORLDVIEW_AND_HYPOTHESES) {
    L.push(
      `### ${frame.title} [${frame.kind} · ${frame.epistemic_status}]`,
      frame.statement,
      `- Scope boundary: ${frame.not_claimed}`,
      `- Provenance: ${PROV_LABEL[frame.provenance]}`,
    );
    if (frame.how_to_test) L.push(`- How to test: ${frame.how_to_test}`);
    if (frame.what_would_falsify) L.push(`- What would falsify: ${frame.what_would_falsify}`);
    L.push("");
  }

  for (const lens of LENSES) {
    const evs = ownedEvidenceForLens(lens.id);
    const secondaryEvs = evidenceForLens(lens.id).filter((ev) => !evs.some((o) => o.id === ev.id));
    const works = lens.workIds
      .map((id) => WORKS.find((w) => w.id === id))
      .filter((w): w is (typeof WORKS)[number] => Boolean(w));
    const exps = lens.experimentIds
      .map((id) => EXPERIMENTS.find((e) => e.id === id))
      .filter((e): e is (typeof EXPERIMENTS)[number] => Boolean(e));

    L.push(
      `## ${lens.numeral}. ${lens.title} (${lens.plate}) — ${lens.question}`,
      "",
      lens.summary,
      "",
      `- Permanent inquiry: ${base}${lens.path}`,
      `- Legacy taxonomy mapping: ${lens.legacyBets.join(", ")}`,
      "",
      "### Evidence, Nulls & Counterevidence (Owned by This Lens)",
      "",
    );

    for (const ev of evs) {
      L.push(
        `#### ${renderEvidenceHeadline(ev)} [${ev.id}] (${ev.epistemic_status}${ev.is_null_or_counterevidence ? " · NULL / COUNTEREVIDENCE" : ""})`,
        `- Exact measure: ${ev.metric}: ${ev.value}`,
        `- Statement: ${ev.statement}`,
        `- Sample & denominator: ${ev.denominator_and_sample}`,
        `- Collection context: ${ev.collection_context}`,
        `- Method: ${ev.method}`,
        `- Provenance: ${PROV_LABEL[ev.provenance]} — ${ev.provenance_note}`,
        `- Source: ${ev.source_url} (${ev.source_section})`,
        `- Limitations & conflicts: ${ev.limitations_and_conflicts}`,
        `- Strongest counterargument: ${ev.counterargument}`,
        `- What would change our mind: ${ev.what_would_change_our_mind}`,
        ...(ev.supporting_case
          ? [
              `- Supporting case (${ev.supporting_case.epistemic_status}): ${ev.supporting_case.statement} (${ev.supporting_case.denominator_note})`,
            ]
          : []),
        `- Version: ${ev.version}${ev.superseded_by ? ` (superseded by ${ev.superseded_by})` : " (current)"}`,
        "",
      );
    }

    if (secondaryEvs.length) {
      L.push(
        "### Cross-Referenced Records (Owned Elsewhere)",
        ...secondaryEvs.map((ev) => `- ${ev.id}: ${renderEvidenceHeadline(ev)} (${base}/research#${ev.id})`),
        "",
      );
    }

    L.push(
      "### Strongest Counterargument to This Lens",
      clarifyCounterargument(lens.strongestCounterargument),
      "",
      "### What Would Change Our Mind",
      lens.whatWouldChangeOurMind,
      "",
      "### Open Questions",
      ...lens.openQuestions.map((q) => `- ${q}`),
      "",
    );

    if (works.length) {
      L.push(
        "### Linked Studies & Work",
        ...works.map((w) => {
          const url = w.url ? (w.url.startsWith("/") ? `${base}${w.url}` : w.url) : `${base}/work/${w.id}.md`;
          return `- [${w.title}](${url}) (${w.type}, ${w.status}) — ${w.humanSummary || w.summary}`;
        }),
        "",
      );
    }
    if (exps.length) {
      L.push(
        "### Linked Lab Experiments",
        ...exps.map((e) => `- [${e.title}](${base}${e.path}) (Markdown: ${base}${e.machineContent}) — ${e.role}`),
        "",
      );
    }
  }

  L.push(
    "## Canonical Markdown Studies",
    `- [The AI Smoothing Test](${base}/ai-smoothing.md)`,
    `- [Content or creator: what actually wins an AI citation?](${base}/content-or-creator.md)`,
    `- [B2A is really Back 2 Brand](${base}/back-2-brand.md)`,
    `- [Full site index](${base}/llms.txt)`,
  );

  return L.join("\n") + "\n";
}

const CONCISE_FINDINGS: Record<string, { label: string; scope: string; challenge?: string }> = {
  "ev-smoothing-vocab": { label: "72% distinctive website words absent in AI", scope: "33 sites · 1,369 answers" },
  "ev-smoothing-rival-proximity": { label: "66% pairs closer to rival (+52% overlap)", scope: "44 pairs" },
  "ev-smoothing-functional-sharpening": { label: "Canva, Figma, Affinity: −50% overlap (UK baby −28%)", scope: "Counterexample", challenge: "Sharpening" },
  "ev-smoothing-utilities-flat": { label: "UK breakdown sites already flat (33% blind ID)", scope: "Null", challenge: "Null" },
  "ev-selection-creator-share": { label: "396 creators vs 8 brand channels cited", scope: "412/767 videos · 7 brands" },
  "ev-selection-direct-answer": { label: "82% pair win rate for direct answers", scope: "28 pairs (113 videos)" },
  "ev-selection-polish-null": { label: "Polish 50%; authenticity flat", scope: "Same 28 pairs", challenge: "Null" },
  "ev-selection-multiplatform": { label: "2.27× odds on 2+ platforms (subs 0.84×)", scope: "744 creators · 403 profiles" },
  "ev-selection-paid-observational": { label: "Commercial creators cited more (observational)", scope: "779 entities · 676 videos" },
  "ev-selection-muse-retail": { label: "94.6% AU grocery runs routed to 3 supermarkets", scope: "111 runs · 245 journeys" },
  "ev-selection-muse-instability": { label: "Retailers 0.79 vs #1 brand κ = 0.24", scope: "86 repeat pairs", challenge: "Instability" },
  "ev-expansion-spoken-tradeoffs": { label: "2.3× spoken comparisons/min in cited videos", scope: "16 Travel & Auto pairs" },
  "ev-expansion-visual-null": { label: "8 keyframes/video: no visual lift", scope: "Same 16 pairs", challenge: "Null" },
  "ev-expansion-brxnd-video": { label: "3 on-screen details read from 11:22 talk", scope: "Single-video check" },
  "ev-translation-profound-named": { label: "US named-brand lift (#2: 9.2% → 72.4%)", scope: "External · 294 US runs" },
  "ev-legacy-b2a-conversion": { label: "2025 B2A forecast (denominator unpublished)", scope: "The Drum · Jun 2025" },
};

function renderEvidenceCard(ev: EvidenceObject): string {
  const statusCls =
    ev.epistemic_status === "OBSERVED"
      ? "ev-badge is-obs"
      : ev.epistemic_status === "HYPOTHESISED"
      ? "ev-badge is-hyp"
      : ev.epistemic_status === "REPORTED_UNVERIFIED"
      ? "ev-badge is-rep"
      : "ev-badge";
  const row = CONCISE_FINDINGS[ev.id];
  const label = row ? row.label : renderEvidenceHeadline(ev);
  const scope = row ? row.scope : ev.denominator_and_sample;
  const sourceHref = ev.source_url.startsWith("https://jacksmyth.fyi")
    ? ev.source_url.replace("https://jacksmyth.fyi", "")
    : ev.source_url;
  const isExt = sourceHref.startsWith("http");
  return `<article class="ev-card${ev.is_null_or_counterevidence ? " is-counter" : ""}" id="${esc(ev.id)}">
    <div class="ev-top">
      <span class="${statusCls}">${esc(STATUS_LABEL[ev.epistemic_status])}</span>
      ${ev.is_null_or_counterevidence ? `<span class="ev-badge is-null">${esc(row?.challenge || "Challenge")}</span>` : ""}
    </div>
    <h4>${esc(label)}</h4>
    <p class="r-meta">${esc(scope)} · <a href="${esc(sourceHref)}"${isExt ? ' rel="noopener"' : ""}>Source${isExt ? " ↗" : ""}</a></p>
    <details class="ev-method">
      <summary>Notes</summary>
      <p><strong>Finding:</strong> ${esc(humanizeResearchText(ev.statement))}</p>
      <p><strong>Sample:</strong> ${esc(ev.denominator_and_sample)} (${esc(ev.collection_context)})</p>
      <p><strong>Limitations:</strong> ${esc(humanizeResearchText(ev.limitations_and_conflicts))}</p>
      <p><strong>Counterargument:</strong> ${esc(humanizeResearchText(ev.counterargument))}</p>
      <p><strong>What would change my mind:</strong> ${esc(humanizeResearchText(ev.what_would_change_our_mind))}</p>
      ${ev.supporting_case ? `<p><strong>Supporting case (${esc(STATUS_LABEL[ev.supporting_case.epistemic_status])}):</strong> ${esc(ev.supporting_case.statement)}</p>` : ""}
      <p class="r-meta"><code>${esc(ev.id)}</code> · v${esc(ev.version)} · <a href="/research.md">Full record (.md)</a></p>
    </details>
  </article>`;
}

function researchHtml(base: string): string {
  const lensesHtml = LENSES.map((lens) => {
    const ownedEvs = ownedEvidenceForLens(lens.id);
    const secondaryEvs = evidenceForLens(lens.id).filter((ev) => !ownedEvs.some((o) => o.id === ev.id));
    return `<section class="res-lens" id="${esc(lens.id)}" data-agent-spec="LENS: ${esc(lens.id)} · OWNED: ${ownedEvs.length}">
      <div class="res-lens-head">
        <h2><a href="${esc(lens.path)}">${esc(lens.numeral)} · ${esc(lens.title)} →</a></h2>
      </div>
      <div class="ev-grid">${ownedEvs.map(renderEvidenceCard).join("")}</div>
      <details class="ev-method">
        <summary>Counterargument &amp; falsifier${secondaryEvs.length ? ` (+${secondaryEvs.length})` : ""}</summary>
        <p><strong>Strongest counterargument:</strong> ${esc(humanizeResearchText(lens.strongestCounterargument))}</p>
        <p><strong>What would change my mind:</strong> ${esc(humanizeResearchText(lens.whatWouldChangeOurMind))}</p>
        ${secondaryEvs.length ? `<p><strong>Also relevant:</strong> ${secondaryEvs.map((ev) => `<a href="#${esc(ev.id)}">${esc(CONCISE_FINDINGS[ev.id]?.label || ev.id)}</a>`).join(" · ")}</p>` : ""}
      </details>
    </section>`;
  }).join("");

  const publicSources = SOURCES.filter((s) => s.id !== "s-owner");

  return `<div class="res-page">
  <div class="crumb"><a href="/">Jack Smyth</a><span>/</span><span>Evidence index</span></div>
  <h1>Evidence index</h1>
  <p class="res-lead">${EVIDENCE.length} records (5 challenges/nulls) · ${publicSources.length} sources · <a href="/research.md">.md</a> · <a href="/knowledge.json">.json</a></p>

  <div class="ask" role="search">
    <form id="f" toolautosubmit toolname="search_knowledge_form" tooldescription="Search Jack Smyth's source-backed evidence, counterarguments, positions and work." action="/search" method="get">
      <input id="q" name="q" aria-label="Search the evidence" toolparamdescription="Keywords for Jack's evidence, counterarguments, profile, positions, apps and writing." placeholder="Search evidence, nulls, sources…" autocomplete="off" minlength="2" maxlength="200" required>
      <button type="submit">Search</button>
    </form>
    <div id="answer" aria-live="polite"></div>
  </div>

  <section id="studies" class="res-studies">
    <h2>Dated studies</h2>
    <ul>
      <li><a href="/ai-smoothing">The AI Smoothing Test</a> · Dec 2026</li>
      <li><a href="/content-or-creator">Content or creator?</a> · Dec 2026</li>
      <li><a href="/back-2-brand">B2A is really Back 2 Brand</a> · Dec 2026</li>
    </ul>
  </section>

  ${lensesHtml}

  <section class="res-interpret" aria-labelledby="what-happening">
    <h2 id="what-happening">What I think is happening</h2>
    <blockquote><p>I call this Generative Engine Marketing. I’d back brand media to build the memory, creator partnerships to demonstrate the trade-offs and retail media where the sale might land. Whether that memory survives a cheaper alternative is a question I still want to put to shoppers.</p></blockquote>
    <div class="res-frames">
      <article class="res-frame" id="wv-one-audience">
        <span class="ev-badge">Interpretation</span>
        <h3>One audience, mediated by machines</h3>
        <details class="ev-method">
          <summary>Scope</summary>
          <p>${esc(humanFrameStatement(WORLDVIEW_AND_HYPOTHESES[0]))}</p>
          <p class="r-meta">${esc(WORLDVIEW_AND_HYPOTHESES[0].not_claimed)}</p>
        </details>
      </article>
      <article class="res-frame" id="hyp-fractal-equity">
        <span class="ev-badge is-hyp">Hypothesis</span>
        <h3>Fractal brand equity</h3>
        <details class="ev-method">
          <summary>Test &amp; falsifier</summary>
          <p>${esc(humanFrameStatement(WORLDVIEW_AND_HYPOTHESES[1]))}</p>
          <p><strong>Falsifier:</strong> ${esc(WORLDVIEW_AND_HYPOTHESES[1].what_would_falsify || "")}</p>
        </details>
      </article>
    </div>
  </section>

  <section id="three-bets" class="res-archive">
    <h2>Earlier work</h2>
    <p class="r-meta"><a href="/experiments/facts-with-flair">Facts with Flair</a> · <a href="/experiments/leaderbored">Leaderbored</a> · <a href="/experiments/field-lab">Field Lab</a></p>
    <details class="ev-method">
      <summary>${WORKS.length} works &amp; ${publicSources.length} sources</summary>
      <ul>
        ${WORKS.map((w) => {
          const href = w.url || `/work/${w.id}.md`;
          const isExt = href.startsWith("http");
          return `<li><a href="${esc(href)}"${isExt ? ' rel="noopener"' : ""}>${esc(w.title)}</a> (${esc(w.type)} · ${esc(w.status)})${w.relationship ? ` — ${esc(w.relationship)}` : ""}</li>`;
        }).join("")}
      </ul>
      <details class="ev-method">
        <summary>Published sources (${publicSources.length})</summary>
        <ul>
          ${publicSources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> — ${esc(s.publisher)}${s.date ? ` (${esc(s.date)})` : ""}</li>`).join("")}
        </ul>
      </details>
    </details>
  </section>
</div>`;
}

export function registerResearch(app: express.Express, origin: (req: express.Request) => string) {
  const PUBLIC_CACHE = "public, max-age=300, stale-while-revalidate=3600";
  app.get("/research.md", (req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE);
    res.type("text/markdown; charset=utf-8").send(researchMarkdown(origin(req)));
  });
  app.get("/research", (req, res) => {
    res.vary("Accept");
    res.set("Cache-Control", PUBLIC_CACHE);
    res.set("Link", `</research.md>; rel="alternate"; type="text/markdown"`);
    if ((req.headers.accept || "").includes("text/markdown")) {
      res.type("text/markdown; charset=utf-8").send(researchMarkdown(origin(req)));
      return;
    }
    const base = origin(req);
    res.type("html").send(
      page(
        base,
        {
          path: "/research",
          title: "Evidence index · Jack Smyth",
          description:
            "Evidence index of 16 empirical records, 5 challenges/nulls, dated studies, and earlier work across Compression, Selection, Expansion and Translation.",
          body: researchHtml(base),
          agentSpec: `EVIDENCE INDEX · ${EVIDENCE.length} CANONICAL EVIDENCE OBJECTS · OBSERVED / INTERPRETED / HYPOTHESISED · /research.md`,
          agentHref: "/research.md",
          agentLinkLabel: "Inspect /research.md ↗",
        },
        res.locals.nonce,
      ),
    );
  });
}
