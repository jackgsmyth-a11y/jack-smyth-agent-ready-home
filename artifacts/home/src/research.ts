import { WORKS, SOURCES } from "./knowledge.js";
import { STANDALONE_TOOLS } from "./standalone-tools.js";
import {
  EVIDENCE,
  LENSES,
  WORLDVIEW_AND_HYPOTHESES,
  evidenceForLens,
  ownedEvidenceForLens,
  type EvidenceObject,
  type ProvenanceScope,
} from "./evidence.js";

const PROV_LABEL: Record<ProvenanceScope, string> = {
  "brandtech-enabled": "Brandtech-enabled (Share of Model / Brandtech Australia)",
  "jack-personal-inquiry": "Jack Smyth personal inquiry",
  "external-reported": "External reported source",
};

function renderEvidenceHeadline(ev: EvidenceObject): string {
  return `${ev.metric}: ${ev.value}`;
}

export function researchMarkdown(base: string): string {
  const L: string[] = [
    `← [Ways of Seeing](${base}/index.md) · [Ways of Making](${base}/making.md) · [llms.txt](${base}/llms.txt) · [JSON](${base}/knowledge.json)`,
    "",
    "# Evidence Index — Four Ways Machines See Brands",
    "",
    "> Canonical Markdown index of Jack Smyth's empirical studies, nulls, counterevidence, and open hypotheses on how machines mediate brand meaning.",
    "",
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
    const tools = STANDALONE_TOOLS.filter((t) => t.lensId === lens.id);

    L.push(
      `## ${lens.numeral}. ${lens.title} (${lens.plate}) — ${lens.question}`,
      "",
      lens.summary,
      "",
      `- Ways of Seeing section: ${base}/#${lens.id}`,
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
          ? [`- Supporting case (${ev.supporting_case.epistemic_status}): ${ev.supporting_case.statement} (${ev.supporting_case.denominator_note})`]
          : []),
        `- Version: ${ev.version}${ev.superseded_by ? ` (superseded by ${ev.superseded_by})` : " (current)"}`,
        "",
      );
    }

    if (secondaryEvs.length) {
      L.push(
        "### Cross-Referenced Records (Owned Elsewhere)",
        ...secondaryEvs.map((ev) => `- ${ev.id}: ${renderEvidenceHeadline(ev)}`),
        "",
      );
    }
    if (tools.length) {
      L.push(
        "### Standalone Working Tool (Ways of Making)",
        ...tools.map((t) => `- [${t.name}](${t.url}) — ${t.tagline} (MCP: ${t.mcpUrl})`),
        "",
      );
    }
    if (works.length) {
      L.push(
        "### Related Published Work",
        ...works.map((w) => `- ${w.title}${w.url ? ` (${w.url.startsWith("/") ? `${base}${w.url}` : w.url})` : ""}: ${w.humanSummary || w.summary}`),
        "",
      );
    }
    L.push(
      "### Strongest Counterargument & Open Questions",
      `- Counterargument: ${lens.strongestCounterargument}`,
      `- What would change our mind: ${lens.whatWouldChangeOurMind}`,
      ...lens.openQuestions.map((q) => `- Open question: ${q}`),
      "",
    );
  }

  return L.join("\n");
}
