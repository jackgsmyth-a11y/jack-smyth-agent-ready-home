// Automated verification for Phase 3 (The Living Lab) + Phase 2 precision corrections.
// Usage: node artifacts/home/scripts/phase3-test.mjs [baseUrl]
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const base = (process.argv[2] || "http://127.0.0.1:5181").replace(/\/$/, "");
let n = 0;
const check = (name, ok) => { assert.ok(ok, name); console.log("PASS ", name); n++; };

// ---- 1. Phase 2 precision corrections ----
const kj = await fetch(base + "/knowledge.json").then((r) => r.json());
const paidObs = kj.evidence.find((e) => e.id === "ev-selection-paid-observational");
check(
  "ev-selection-paid-observational avoids categorical Meta ads claim and links both underlying studies",
  Boolean(paidObs) &&
    !paidObs.limitations_and_conflicts.includes("LLMs do not read, crawl, or reward Meta ads") &&
    paidObs.limitations_and_conflicts.includes("did not establish") &&
    Array.isArray(paidObs.source_urls) &&
    paidObs.source_urls.some((u) => u.endsWith("/content-or-creator")) &&
    paidObs.source_urls.some((u) => u.endsWith("/back-2-brand")),
);

const legacyD11 = kj.claims.find((c) => c.id === "d-11");
const legacyD12 = kj.claims.find((c) => c.id === "d-12");
check(
  "Legacy CLAIMS preserve IDs while using bounded language",
  Boolean(legacyD11 && legacyD12) &&
    legacyD11.text.includes("sampled") &&
    !legacyD12.text.includes("2.9x-3.0x more often"),
);

const [homeHtml, researchHtml] = await Promise.all([
  fetch(base + "/").then((r) => r.text()),
  fetch(base + "/research").then((r) => r.text()),
]);
check(
  "Homepage primary nav links to four inquiries and /research shows natural 16-record count",
  homeHtml.includes('href="/compression">Compression</a>') &&
    homeHtml.includes('href="/selection">Selection</a>') &&
    homeHtml.includes('href="/expansion">Expansion</a>') &&
    homeHtml.includes('href="/translation">Translation</a>') &&
    researchHtml.includes("16 records (5 challenges/nulls)"),
);

// ---- 2. Phase 3 Living Lab Protocol JSON & Markdown ----
const protoRes = await fetch(base + "/api/experiments/field-lab/protocol");
assert.equal(protoRes.status, 200);
const proto = await protoRes.json();
check(
  "Protocol API exposes schema 1.0, 5-step loop, and governance boundaries",
  proto.schema_version === "1.0" &&
    proto.research_loop.length === 5 &&
    proto.governance.autonomous_editorial_rewrites === false &&
    proto.governance.autonomous_budget_changes === false &&
    proto.governance.auto_publish_submissions === false &&
    proto.governance.fidelity_trumps_discovery === true,
);

const frontier = proto.experiments.filter((x) => x.family === "frontier-protocol");
const paidTrials = proto.experiments.filter((x) => x.family === "paid-media-trial");
check(
  "Protocol seeds 4 frontier protocols (zero invented results) + 2 paid-trial records with resolved predecessor evidence",
  frontier.length === 4 &&
    paidTrials.length === 2 &&
    proto.experiments.every((x) => x.predecessor_evidence.length === x.predecessor_evidence_ids.length && x.predecessor_evidence.length >= 1) &&
    frontier.every((x) => x.results.epistemic_status === "NOT_YET_RUN" && x.results.observed === null) &&
    frontier.every((x) => Boolean(x.hypothesis && x.competing_hypothesis && x.intervention && x.comparator && x.failure_criterion && x.human_editorial_criterion && x.cost_and_permission_boundary)),
);

const cycle01 = paidTrials.find((x) => x.id === "exp-paid-cycle-01");
check(
  "Archived Cycle 01 records observed CTR win alongside scroll-depth trade-off",
  cycle01?.status === "complete" &&
    cycle01?.results?.epistemic_status === "OBSERVED" &&
    cycle01?.results?.observed?.includes("+29.4%") &&
    cycle01?.results?.observed?.includes("3.8%") &&
    cycle01?.results?.observed?.includes("6.3%"),
);

const protoMdRes = await fetch(base + "/experiments/field-lab/protocol.md");
assert.equal(protoMdRes.status, 200);
const protoMd = await protoMdRes.text();
check(
  "Protocol Markdown renders all 4 frontier IDs and explicitly labels simulated fixtures",
  protoMdRes.headers.get("content-type")?.includes("text/markdown") &&
    protoMd.includes("exp-self-study-fidelity") &&
    protoMd.includes("exp-fractal-fragments") &&
    protoMd.includes("exp-explicit-vs-generic") &&
    protoMd.includes("exp-multimodal-increment") &&
    protoMd.includes("SIMULATED_FIXTURE_ONLY"),
);

// ---- 3. Proposal-only learning loops & honest telemetry audit ----
const sciProp = proto.scientific_next_proposals.find((p) => p.proposal_id === "prop-after-exp-paid-cycle-01");
check(
  "Scientific loop derives proposal-only next question from Cycle 01 without auto-promotion",
  Boolean(sciProp) &&
    sciProp.auto_promoted === false &&
    sciProp.requires_human_approval === true &&
    sciProp.label === "PROPOSAL_ONLY" &&
    sciProp.linked_counterarguments.length >= 1,
);

const fixtures = proto.experiential_loop_fixtures.decisions;
const passFixture = fixtures.find((d) => d.candidate_id === "cand-fix-01-counterarg-summaries");
const rejectFixture = fixtures.find((d) => d.candidate_id === "cand-fix-02-keyword-stuffed-headings");
check(
  "Experiential proposal-only harness enforces fidelity/editorial guardrails over raw discovery gains",
  passFixture?.decision === "recommend_for_human_review" &&
    passFixture?.auto_applied === false &&
    passFixture?.run_mode === "SIMULATED_FIXTURE_ONLY" &&
    rejectFixture?.decision === "reject_guardrail_failed" &&
    rejectFixture?.deltas?.discovery_delta > 0 &&
    rejectFixture?.failed_guardrails?.includes("human_editorial_appeal_pass") &&
    rejectFixture?.auto_applied === false,
);

check(
  "Telemetry & automation audit reports verified running state, unmeasured gaps, and workflow auto-merge risk",
  proto.telemetry_and_automation_audit.what_runs_today.length >= 3 &&
    proto.telemetry_and_automation_audit.what_is_not_measured_yet.length >= 3 &&
    proto.telemetry_and_automation_audit.governance_gaps_flagged.some((g) => g.includes("monthly-self-opt.yml")),
);

// ---- 4. Discovery surfaces & Read-only MCP ----
const [agentsMd, sitemapXml] = await Promise.all([
  fetch(base + "/agents.md").then((r) => r.text()),
  fetch(base + "/sitemap.xml").then((r) => r.text()),
]);
check(
  "/knowledge.json, /agents.md, and /sitemap.xml expose Living Lab protocol endpoints",
  Boolean(kj.lab_protocols?.experiments?.length === 6) &&
    agentsMd.includes("/experiments/field-lab/protocol.md") &&
    sitemapXml.includes("/experiments/field-lab/protocol.md</loc>"),
);

const client = new Client({ name: "phase3-mcp-test", version: "1.0.0" });
try {
  await client.connect(new StreamableHTTPClientTransport(new URL(base + "/mcp")));
  const { tools } = await client.listTools();
  check(
    "Identity MCP preserves exact 8 read-only tools (zero write tools added)",
    tools.length === 8 && tools.every((t) => t.annotations?.readOnlyHint === true),
  );

  const searchFractal = JSON.parse(
    (await client.callTool({ name: "search", arguments: { query: "fractal brand equity masked fragments protocol" } })).content[0].text,
  );
  check(
    "Identity MCP search discovers lab_protocol records with honest NOT_YET_RUN status",
    searchFractal.results.some((r) => r.type === "lab_protocol" && r.item.id === "exp-fractal-fragments" && r.item.results_status === "NOT_YET_RUN"),
  );

  const companion = JSON.parse(
    (await client.callTool({ name: "see_your_brand", arguments: { brand: "Figma", challenge: "How do we stop models compressing our distinctive design vocabulary?" } })).content[0].text,
  );
  const expScaffold = companion.research_companion_output?.proportionate_next_experiment;
  check(
    "see_your_brand outputs exploratory-pilot experiment scaffold with matched comparator and >=20 runs",
    Boolean(expScaffold) &&
      expScaffold.design_stage.includes("exploratory-pilot") &&
      Boolean(expScaffold.single_intervention) &&
      expScaffold.what_to_measure.includes(">=20"),
  );
} finally {
  await client.close();
}

// ---- 5. Fellow-traveller submission sanitization & zero public leak ----
const sentinel = "PRIVATE_SENTINEL_XYZ_987";
const subRes = await fetch(base + "/api/experiments/field-lab/suggest", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    question: `<script>alert(1)</script> Does masking logos test ${sentinel} coherence across video frames?`,
    submittedBy: "<b>Test Fellow</b>",
  }),
});
const subJson = await subRes.json();
check(
  "Fellow-traveller submission strips HTML tags and marks pending editorial review (zero auto-publish)",
  subRes.status === 201 &&
    subJson.moderation_status === "pending_editorial_review" &&
    subJson.auto_published === false &&
    !subJson.submission.question.includes("<script>") &&
    !subJson.submission.submittedBy.includes("<b>"),
);

const labHtml = await fetch(base + "/experiments/field-lab").then((r) => r.text());
check(
  "Living Lab HTML leads with Currently testing, exposes all 4 frontier + 2 paid anchors, never leaks unmoderated submissions, and has zero inline style attributes",
  labHtml.includes("<h1>Currently testing</h1>") &&
    labHtml.includes('id="exp-multimodal-increment"') &&
    labHtml.includes('id="exp-self-study-fidelity"') &&
    labHtml.includes('id="exp-fractal-fragments"') &&
    labHtml.includes('id="exp-explicit-vs-generic"') &&
    labHtml.includes('id="exp-paid-cycle-01"') &&
    labHtml.includes('id="cycle-02-proof"') &&
    labHtml.includes('id="exp-paid-cycle-02"') &&
    !labHtml.includes(sentinel) &&
    !labHtml.includes('style="'),
);

// ---- 6. Release-readiness governance closure & frozen pre-launch baseline ----
import { readFile } from "node:fs/promises";
const workflowYml = await readFile(new URL("../../../.github/workflows/monthly-self-opt.yml", import.meta.url), "utf8");
check(
  "monthly-self-opt.yml disables auto-merge for all tiers and defaults enable_auto_patch to false",
  !workflowYml.includes("gh pr merge") &&
    !/--auto\b/.test(workflowYml) &&
    workflowYml.includes('default: "false"') &&
    workflowYml.includes("proposal-only"),
);

const hillclimbJs = await readFile(new URL("./weekly-hillclimb.mjs", import.meta.url), "utf8");
check(
  "weekly-hillclimb.mjs defaults auto-patch to opt-in only, uses defense-in-depth deny list, and never emits tier-1-auto",
  hillclimbJs.includes('process.env.ENABLE_AUTO_PATCH === "true"') &&
    hillclimbJs.includes("isAutoApplyAllowed(") &&
    !hillclimbJs.includes("tier-1-auto"),
);

const scorecardRes = await fetch(base + "/api/self-opt/fitness");
const scorecard = await scorecardRes.json();
const deniedFiles = ["site.ts", "index.ts", "self-opt.ts", "knowledge.ts", "evidence.ts", "lab-protocol.ts", "mcp.ts", "research.ts", "wet-lab.ts"];
check(
  "/api/self-opt/fitness enforces autoMergeEnabled=false, proposalOnlyGovernance=true, and excludes all editorial/claim/schema/experiment/governance files",
  scorecardRes.status === 200 &&
    scorecard.autoMergeEnabled === false &&
    scorecard.proposalOnlyGovernance === true &&
    Array.isArray(scorecard.allowedTier1Files) &&
    deniedFiles.every((f) => !scorecard.allowedTier1Files.some((allowed) => allowed.endsWith(f))),
);

check(
  "Frozen pre-launch production baseline (main SHA, 10 surfaces, 8 MCP tools, 12 held-out queries) is attached to protocol API",
  proto.governance.auto_merge_enabled === false &&
    proto.prelaunch_baseline?.baseline_id === "prelaunch-baseline-2026-12-10" &&
    proto.prelaunch_baseline?.surfaces_archived === 10 &&
    proto.prelaunch_baseline?.mcp_tools_archived === 8 &&
    proto.prelaunch_baseline?.frozen_held_out_query_count === 12 &&
    Boolean(proto.prelaunch_baseline?.methodological_distinction?.retrospective_paired_snapshot_comprehension) &&
    Boolean(proto.prelaunch_baseline?.methodological_distinction?.prospective_unassisted_external_discovery),
);

console.log(`\n${n}/${n} Phase 3 Living Lab, governance & release-readiness checks passed.`);
