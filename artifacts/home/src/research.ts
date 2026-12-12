import type express from "express";
import { page } from "./site.js";
import { WORKS, SOURCES } from "./knowledge.js";
import { EXPERIMENTS } from "./experiment-catalog.js";
import {
  EVIDENCE,
  LENSES,
  WORLDVIEW_AND_HYPOTHESES,
  evidenceForLens,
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
    const evs = evidenceForLens(lens.id);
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
      `- Essay chapter anchor: ${base}${lens.anchor}`,
      `- Legacy taxonomy mapping: ${lens.legacyBets.join(", ")}`,
      "",
      "### Evidence, Nulls & Counterevidence",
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

function renderEvidenceCard(ev: EvidenceObject): string {
  const statusCls =
    ev.epistemic_status === "OBSERVED"
      ? "ev-badge is-obs"
      : ev.epistemic_status === "HYPOTHESISED"
      ? "ev-badge is-hyp"
      : ev.epistemic_status === "REPORTED_UNVERIFIED"
      ? "ev-badge is-rep"
      : "ev-badge";
  const card = HUMAN_CARDS[ev.id];
  const provNote = HUMAN_PROV_LABEL[ev.provenance];
  const isBrxndDelta = ev.id === "ev-expansion-brxnd-video";
  const statusPill = isBrxndDelta
    ? `<span class="ev-badge is-obs">Observed (video test)</span><span class="ev-badge is-rep">Delta case: Reported · unverified</span>`
    : `<span class="${statusCls}">${esc(STATUS_LABEL[ev.epistemic_status])}</span>`;
  const sourcesHtml = (ev.source_urls?.length ? ev.source_urls : [ev.source_url])
    .map((u, idx) => `<a href="${esc(u)}" rel="noopener">${idx === 0 ? esc(ev.source_section) : esc(u.replace(/^https?:\/\/[^/]+/, ""))} ↗</a>`)
    .join(" · ");
  const supportingNote =
    ev.supporting_case && !isBrxndDelta
      ? `<p><strong>Supporting case (${esc(STATUS_LABEL[ev.supporting_case.epistemic_status])}):</strong> Delta 91% mention / average rank 7 slide — Reported · unverified (BRXND 2025 talk; denominator unpublished).</p>`
      : "";
  return `<article class="ev-card${ev.is_null_or_counterevidence ? " is-counter" : ""}" id="${esc(ev.id)}">
    <div class="ev-top">
      ${statusPill}
      ${ev.is_null_or_counterevidence ? `<span class="ev-badge is-null">Null / counterevidence</span>` : ""}
      ${provNote ? `<span class="ev-prov">${esc(provNote)}</span>` : ""}
    </div>
    <h4>${esc(renderEvidenceHeadline(ev))}</h4>
    <p>${esc(card ? card.takeaway : humanizeResearchText(ev.statement))}</p>
    <p class="ev-measure"><strong>${esc(card ? card.figure : humanizeResearchText(ev.value))}</strong></p>
    <p class="r-meta">${sourcesHtml}</p>
    <details class="ev-method">
      <summary>Method, stats &amp; caveat</summary>
      <p><strong>Exact measure:</strong> ${esc(humanizeResearchText(ev.value))} · ${esc(ev.denominator_and_sample)}</p>
      ${ev.id === "ev-expansion-visual-null" ? `<p><strong>Method:</strong> 8 chronological keyframes per video scored via Qwen2.5-VL-3B-Instruct (a lightweight 3B vision model, not a frontier native video encoder); paired sign tests.</p>` : ""}
      <p><strong>Caveat:</strong> ${esc(humanizeResearchText(ev.counterargument))}</p>
      ${supportingNote}
      <p class="r-meta"><a href="/research.md">Full record &amp; method (.md) →</a></p>
    </details>
  </article>`;
}

function researchHtml(base: string): string {
  const framesHtml = WORLDVIEW_AND_HYPOTHESES.map(
    (f) => `<article class="res-frame" id="${esc(f.id)}">
      <div class="ev-top">
        <span class="ev-badge ${f.kind === "HYPOTHESIS" ? "is-hyp" : ""}">${esc(f.kind === "HYPOTHESIS" ? "Hypothesis" : "Worldview")} · ${esc(STATUS_LABEL[f.epistemic_status])}</span>
      </div>
      <h3>${esc(f.title)}</h3>
      <p>${esc(humanFrameStatement(f))}</p>
      <p class="res-boundary">${esc(f.not_claimed)}${f.what_would_falsify ? ` <a href="/research.md">Test design (.md) →</a>` : ""}</p>
    </article>`,
  ).join("");

  const lensesHtml = LENSES.map((lens) => {
    const allEvs = evidenceForLens(lens.id);
    const primaryEvs = allEvs.filter((ev) => ev.lenses[0] === lens.id);
    const crossEvs = allEvs.filter((ev) => ev.lenses[0] !== lens.id);
    const works = lens.workIds
      .map((id) => WORKS.find((w) => w.id === id))
      .filter((w): w is (typeof WORKS)[number] => Boolean(w));
    const exps = lens.experimentIds
      .map((id) => EXPERIMENTS.find((e) => e.id === id))
      .filter((e): e is (typeof EXPERIMENTS)[number] => Boolean(e));
    const crossRefsHtml = crossEvs.length
      ? `<p class="r-meta"><strong>Also relevant:</strong> ${crossEvs
          .map((ev) => `<a href="#${esc(ev.id)}">${esc(renderEvidenceHeadline(ev))}</a>`)
          .join(" · ")}</p>`
      : "";
    return `<section class="res-lens" id="${esc(lens.id)}" data-agent-spec="LENS: ${esc(lens.id)} · EVIDENCE COUNT: ${allEvs.length} · LEGACY BETS: ${esc(lens.legacyBets.join(","))}">
      <div class="res-lens-head">
        <span class="chapter-num">${esc(lens.numeral)} · ${esc(lens.plate.toUpperCase())} · ${esc(lens.title.toUpperCase())}</span>
        <h2>${esc(lens.question)}</h2>
      </div>
      <div class="ev-grid">${primaryEvs.map(renderEvidenceCard).join("")}</div>
      ${crossRefsHtml}
      <div class="res-counter-box">
        <div>
          <h3>Strongest counterargument</h3>
          <p>${esc(humanizeResearchText(lens.strongestCounterargument))}</p>
        </div>
        <div>
          <h3>What would change my mind</h3>
          <p>${esc(humanizeResearchText(lens.whatWouldChangeOurMind))}</p>
        </div>
      </div>
      <div class="res-links">
        <div>
          <h3>Studies &amp; experiments</h3>
          <ul>${works
            .map((w) => {
              const href = w.url || `/work/${w.id}.md`;
              const isExt = href.startsWith("http");
              return `<li><a href="${esc(href)}"${isExt ? ' rel="noopener"' : ""}>${esc(w.title)}</a></li>`;
            })
            .join("")}${exps.map((e) => `<li><a href="${esc(e.path)}">${esc(e.id === "field-lab" ? "Living Lab" : e.title)} →</a></li>`).join("")}</ul>
        </div>
        <div>
          <h3>Open questions</h3>
          <ul>${lens.openQuestions.map((q) => `<li>${esc(humanizeResearchText(q))}</li>`).join("")}</ul>
        </div>
      </div>
    </section>`;
  }).join("");

  return `<div class="res-page">
  <div class="crumb"><a href="/">Jack Smyth</a><span>/</span><span>Research Catalogue</span></div>
  <h1>Research Catalogue</h1>
  <p class="res-lead">The empirical backing behind <em>How machines see brands</em>—wins, nulls, and counterarguments organised by four enduring questions. Unless marked as a personal inquiry or external source, empirical studies below are Brandtech Share of Model-enabled (zero client data). Full methods and raw statistics live in <a href="/research.md">/research.md</a> and <a href="/knowledge.json">/knowledge.json</a>.</p>
  <div class="res-meta-bar">
    <span>${EVIDENCE.length} evidence records, including ${EVIDENCE.filter((e) => e.is_null_or_counterevidence).length} counterexamples/nulls (distilled from ${SOURCES.length - 1} published sources)</span>
    <a href="/research.md">Markdown (.md)</a>
    <a href="/knowledge.json">JSON</a>
    <a href="/#mcp">MCP →</a>
  </div>
  <div class="res-jump" role="navigation" aria-label="Enduring research questions">
    ${LENSES.map((l) => `<a href="#${esc(l.id)}"><span>${esc(l.numeral)} · ${esc(l.plate.toUpperCase())}</span><strong>${esc(l.title)}</strong><small>${esc(l.question)}</small></a>`).join("")}
  </div>
  <section aria-label="Worldview versus unproven hypotheses">
    <h2 class="res-section-title">Worldview vs. unproven hypotheses</h2>
    <div class="res-frames">${framesHtml}</div>
  </section>
  ${lensesHtml}
  <p class="r-meta res-foot-meta">Shared source of truth with <a href="/knowledge.json">/knowledge.json</a>, <a href="/research.md">/research.md</a>, and <a href="/#mcp">/mcp</a> (${EVIDENCE.length} evidence records distilled from ${SOURCES.length - 1} published sources).</p>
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
          title: "Research Catalogue — How Machines Mediate Brands · Jack Smyth",
          description:
            "Canonical index of empirical studies, null results, counterevidence, and open hypotheses organised by four enduring questions: Compression, Selection, Expansion, and Translation.",
          body: researchHtml(base),
          agentSpec: `RESEARCH CATALOGUE · ${EVIDENCE.length} CANONICAL EVIDENCE OBJECTS · OBSERVED / INTERPRETED / HYPOTHESISED · /research.md`,
          agentHref: "/research.md",
          agentLinkLabel: "Inspect /research.md ↗",
        },
        res.locals.nonce,
      ),
    );
  });
}
