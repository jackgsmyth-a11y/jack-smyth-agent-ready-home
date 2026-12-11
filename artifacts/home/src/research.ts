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

const HUMAN_HEADLINES: Record<string, string> = {
  "ev-smoothing-vocab": "72% of identified distinctive website words were absent in sampled generic AI answers",
  "ev-smoothing-rival-proximity": "Two-thirds of rival pairs sound closer to each other in AI than to their own sites",
  "ev-smoothing-functional-sharpening": "Counterexample: functional software had 50% lower lexical overlap in AI",
  "ev-smoothing-utilities-flat": "Null finding: regulated utilities were already near-identical before AI arrived",
  "ev-selection-creator-share": "Independent creators hold almost all sampled Australian YouTube AI citations",
  "ev-selection-direct-answer": "Answering the buyer’s question directly wins 82% of within-creator pairs",
  "ev-selection-polish-null": "Null finding: production polish sat at a 50% pair win rate on its own rubric; perceived authenticity showed no lift",
  "ev-selection-multiplatform": "Multi-platform legitimacy beats raw YouTube subscriber count",
  "ev-selection-paid-observational": "Commercially backed creators appear more often in cited cohorts (observational only)",
  "ev-selection-muse-retail": "Unbranded Australian grocery queries in Meta Muse route straight to supermarkets",
  "ev-selection-muse-instability": "Retailer routing holds steady across repeat runs, while #1 brand picks fluctuate",
  "ev-expansion-spoken-tradeoffs": "Spoken trade-offs separate cited videos by the same creator (pilot)",
  "ev-expansion-visual-null": "Null finding: visual B-roll and overlays showed no citation separation at pilot size",
  "ev-expansion-brxnd-video": "One multimodal model extracted charts and visual gags absent from video metadata",
  "ev-translation-profound-named": "External reported US finding: higher agent selection win rate when a brand is named (untested in AU)",
  "ev-legacy-b2a-conversion": "Historical reported figure (The Drum, June 2025): browsing-agent conversion lift and 2026 agent forecast (unverified denominator)",
};

function renderEvidenceHeadline(ev: EvidenceObject): string {
  return HUMAN_HEADLINES[ev.id] || ev.metric;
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
        `- Version: ${ev.version}${ev.superseded_by ? ` (superseded by ${ev.superseded_by})` : " (current)"}`,
        "",
      );
    }

    L.push(
      "### Strongest Counterargument to This Lens",
      lens.strongestCounterargument,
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
  return `<article class="ev-card${ev.is_null_or_counterevidence ? " is-counter" : ""}" id="${esc(ev.id)}">
    <div class="ev-top">
      <span class="${statusCls}">${esc(STATUS_LABEL[ev.epistemic_status])}</span>
      ${ev.is_null_or_counterevidence ? `<span class="ev-badge is-null">Null / counterevidence</span>` : ""}
      <span class="ev-prov">${esc(PROV_LABEL[ev.provenance])}</span>
      <code class="ev-id">${esc(ev.id)} · v${esc(ev.version)}</code>
    </div>
    <h4>${esc(renderEvidenceHeadline(ev))}</h4>
    <p class="ev-measure"><strong>${esc(ev.metric)}:</strong> ${esc(ev.value)}</p>
    <p>${esc(ev.statement)}</p>
    <dl class="ev-meta">
      <div><dt>Sample &amp; denominator</dt><dd>${esc(ev.denominator_and_sample)}</dd></div>
      <div><dt>Context</dt><dd>${esc(ev.collection_context)}</dd></div>
      <div><dt>Limitations</dt><dd>${esc(ev.limitations_and_conflicts)}</dd></div>
      <div><dt>Strongest counterargument</dt><dd>${esc(ev.counterargument)}</dd></div>
      <div><dt>What would change our mind</dt><dd>${esc(ev.what_would_change_our_mind)}</dd></div>
    </dl>
    <details class="ev-method">
      <summary>Method, provenance &amp; source</summary>
      <p><strong>Method:</strong> ${esc(ev.method)}</p>
      <p><strong>Provenance:</strong> ${esc(ev.provenance_note)}</p>
      <p><strong>Source:</strong> ${(ev.source_urls?.length ? ev.source_urls : [ev.source_url]).map((u, idx) => `<a href="${esc(u)}" rel="noopener">${idx === 0 ? esc(ev.source_section) : esc(u.replace(/^https?:\/\/[^/]+/, ""))} ↗</a>`).join(" · ")}</p>
    </details>
  </article>`;
}

function researchHtml(base: string): string {
  const framesHtml = WORLDVIEW_AND_HYPOTHESES.map(
    (f) => `<article class="res-frame" id="${esc(f.id)}">
      <div class="ev-top">
        <span class="ev-badge ${f.kind === "HYPOTHESIS" ? "is-hyp" : ""}">${esc(f.kind)} · ${esc(STATUS_LABEL[f.epistemic_status])}</span>
        <span class="ev-prov">${esc(PROV_LABEL[f.provenance])}</span>
      </div>
      <h3>${esc(f.title)}</h3>
      <p>${esc(f.statement)}</p>
      <p class="res-boundary"><strong>Boundary:</strong> ${esc(f.not_claimed)}</p>
      ${f.how_to_test ? `<p class="res-boundary"><strong>How to test:</strong> ${esc(f.how_to_test)}</p>` : ""}
      ${f.what_would_falsify ? `<p class="res-boundary"><strong>What would falsify:</strong> ${esc(f.what_would_falsify)}</p>` : ""}
    </article>`,
  ).join("");

  const lensesHtml = LENSES.map((lens) => {
    const evs = evidenceForLens(lens.id);
    const works = lens.workIds
      .map((id) => WORKS.find((w) => w.id === id))
      .filter((w): w is (typeof WORKS)[number] => Boolean(w));
    const exps = lens.experimentIds
      .map((id) => EXPERIMENTS.find((e) => e.id === id))
      .filter((e): e is (typeof EXPERIMENTS)[number] => Boolean(e));
    return `<section class="res-lens" id="${esc(lens.id)}" data-agent-spec="LENS: ${esc(lens.id)} · EVIDENCE COUNT: ${evs.length} · LEGACY BETS: ${esc(lens.legacyBets.join(","))}">
      <div class="res-lens-head">
        <span class="chapter-num">${esc(lens.numeral)} · ${esc(lens.plate.toUpperCase())} · ${esc(lens.title.toUpperCase())}</span>
        <h2>${esc(lens.question)}</h2>
        <p class="res-lens-sub">${esc(lens.summary)}</p>
      </div>
      <div class="ev-grid">${evs.map(renderEvidenceCard).join("")}</div>
      <div class="res-counter-box">
        <div>
          <h3>Strongest counterargument</h3>
          <p>${esc(lens.strongestCounterargument)}</p>
        </div>
        <div>
          <h3>What would change our mind</h3>
          <p>${esc(lens.whatWouldChangeOurMind)}</p>
        </div>
      </div>
      <div class="res-links">
        <div>
          <h3>Linked studies &amp; work</h3>
          <ul>${works
            .map((w) => {
              const href = w.url || `/work/${w.id}.md`;
              const isExt = href.startsWith("http");
              return `<li><a href="${esc(href)}"${isExt ? ' rel="noopener"' : ""}>${esc(w.title)}</a> <span class="r-meta">(${esc(w.type)} · ${esc(w.status)})</span></li>`;
            })
            .join("")}</ul>
        </div>
        <div>
          <h3>Open questions &amp; experiments</h3>
          <ul>
            ${lens.openQuestions.map((q) => `<li>${esc(q)}</li>`).join("")}
            ${exps.map((e) => `<li><a href="${esc(e.path)}">Experiment: ${esc(e.id === "field-lab" ? "Living Lab" : e.title)} →</a></li>`).join("")}
          </ul>
        </div>
      </div>
    </section>`;
  }).join("");

  return `<div class="res-page">
  <div class="crumb"><a href="/">Jack Smyth</a><span>/</span><span>Research Catalogue</span></div>
  <h1>Research Catalogue</h1>
  <p class="res-lead">A standalone index of our empirical studies, null results, counterevidence, and open hypotheses on how machines mediate brand meaning—organised around four enduring questions rather than chronology.</p>
  <div class="res-meta-bar">
    <span>${EVIDENCE.length} evidence records, including ${EVIDENCE.filter((e) => e.is_null_or_counterevidence).length} counterexamples/nulls</span>
    <a href="/research.md">Read as Markdown (.md)</a>
    <a href="/knowledge.json">JSON (/knowledge.json)</a>
    <a href="/#mcp">Query via MCP →</a>
  </div>
  <div class="res-jump" role="navigation" aria-label="Enduring research questions">
    ${LENSES.map((l) => `<a href="#${esc(l.id)}"><span>${esc(l.numeral)} · ${esc(l.plate.toUpperCase())}</span><strong>${esc(l.title)}</strong><small>${esc(l.question)}</small></a>`).join("")}
  </div>
  <section aria-label="Worldview versus unproven hypotheses">
    <h2 class="res-section-title">Worldview vs. unproven hypotheses</h2>
    <div class="res-frames">${framesHtml}</div>
  </section>
  ${lensesHtml}
  <p class="r-meta res-foot-meta">Every quantitative record above derives from the same source of truth as <a href="/knowledge.json">/knowledge.json</a>, <a href="/research.md">/research.md</a>, and <a href="/#mcp">/mcp</a> (${SOURCES.length - 1} public sources indexed).</p>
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
