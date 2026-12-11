// Phase 2 regression suite & 10-query reproducible retrieval/fidelity evaluation corpus.
// Runs locally against the built server (no external spend, no paid actions).
import assert from "node:assert/strict";

const base = (process.argv[2] || "http://127.0.0.1:5173").replace(/\/$/, "");
let count = 0;
function check(name, cond, detail = "") {
  assert.ok(cond, detail ? `${name} — ${detail}` : name);
  count += 1;
  console.log(`PASS  ${name}`);
}

const get = async (path, headers) => {
  const res = await fetch(base + path, { headers, signal: AbortSignal.timeout(15000) });
  return res;
};
const callTool = async (name, args) => {
  const res = await fetch(base + "/api/tools/call", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, arguments: args }),
    signal: AbortSignal.timeout(15000),
  });
  const body = await res.json();
  let parsed = body;
  if (body?.content?.[0]?.text) {
    try { parsed = JSON.parse(body.content[0].text); } catch { parsed = { rawText: body.content[0].text }; }
  }
  return { status: res.status, body, parsed };
};

// 1. Canonical Research Catalogue (/research & /research.md)
const [resHtmlResp, resMdResp, resNegResp, knowledgeResp, sitemapResp, agentsMdResp, homeResp] = await Promise.all([
  get("/research"),
  get("/research.md"),
  get("/research", { accept: "text/markdown" }),
  get("/knowledge.json"),
  get("/sitemap.xml"),
  get("/agents.md"),
  get("/"),
]);

check("GET /research returns 200 HTML with Link alternate", resHtmlResp.status === 200 && (resHtmlResp.headers.get("link") || "").includes('</research.md>; rel="alternate"; type="text/markdown"'));
check("GET /research.md returns 200 text/markdown", resMdResp.status === 200 && (resMdResp.headers.get("content-type") || "").includes("text/markdown"));
const [resHtml, resMd, resNeg, knowledge, sitemap, agentsMd, homeHtml] = await Promise.all([
  resHtmlResp.text(),
  resMdResp.text(),
  resNegResp.text(),
  knowledgeResp.json(),
  sitemapResp.text(),
  agentsMdResp.text(),
  homeResp.text(),
]);
check("GET /research Accept: text/markdown matches /research.md exactly", resNegResp.status === 200 && resNeg === resMd);
check("Research page contains all four enduring questions and worldview vs hypothesis separation", ["Compression", "Selection", "Expansion", "Translation", "Fractal brand equity", "Worldview vs. unproven hypotheses"].every((t) => resHtml.includes(t)));
check("Research page has zero hardcoded #fffefa", !/#fffefa/i.test(resHtml));

// 2. Canonical Evidence Architecture & Epistemic Hygiene in /knowledge.json
check("/knowledge.json exposes schema_version 2.0, 4 enduring_questions, worldview_and_hypotheses, and evidence", knowledge.schema_version === "2.0" && knowledge.enduring_questions?.length === 4 && knowledge.worldview_and_hypotheses?.length >= 2 && knowledge.evidence?.length >= 10);
const statuses = new Set(knowledge.evidence.map((e) => e.epistemic_status));
check("Evidence objects cover OBSERVED and REPORTED_UNVERIFIED; worldview/hypotheses cover INTERPRETED and HYPOTHESISED",
  statuses.has("OBSERVED") &&
  statuses.has("REPORTED_UNVERIFIED") &&
  knowledge.worldview_and_hypotheses.some((f) => f.epistemic_status === "INTERPRETED" && f.kind === "WORLDVIEW") &&
  knowledge.worldview_and_hypotheses.some((f) => f.epistemic_status === "HYPOTHESISED" && f.kind === "HYPOTHESIS")
);
const provenances = new Set(knowledge.evidence.map((e) => e.provenance));
check("Provenance distinguishes brandtech-enabled, jack-personal-inquiry, and external-reported",
  provenances.has("brandtech-enabled") && provenances.has("jack-personal-inquiry") && provenances.has("external-reported")
);
check("Every evidence object has required provenance, denominator, method, limits, counterargument, and version",
  knowledge.evidence.every((e) => e.id && e.version && e.statement && e.metric && e.denominator_and_sample && e.method && e.source_url && e.limitations_and_conflicts && e.counterargument && e.what_would_change_our_mind)
);
const nullCount = knowledge.evidence.filter((e) => e.is_null_or_counterevidence).length;
check("Nulls and counterevidence are first-class (>= 4 records)", nullCount >= 4, `found ${nullCount}`);
check("Legacy bets and claim IDs preserved alongside new architecture", Boolean(knowledge.bets?.differentiation) && knowledge.claims.some((c) => c.id === "d-12"));

// 3. Discovery, Sitemap, & Prompt Launcher Fallback
check("/sitemap.xml includes /research and /research.md and excludes /brand.css", sitemap.includes("/research</loc>") && sitemap.includes("/research.md</loc>") && !sitemap.includes("/brand.css</loc>"));
check("/agents.md advertises eight read-only tools and /research.md", agentsMd.includes("eight read-only tools") && agentsMd.includes("/research.md"));
check("Homepage includes no-MCP public-research fallback button and honest client-support notice", homeHtml.includes('id="mcp-copy-nomcp"') && homeHtml.includes("do not install or connect MCP automatically") && homeHtml.includes('href="/research"'));
check("Homepage preserves precision edits (lexical absence != semantic loss, Cohen's kappa = 0.24, separated 2.9x/3.0x odds)",
  homeHtml.includes("Lexical absence is not proof of semantic loss") &&
  homeHtml.includes("Cohen’s κ = 0.24") &&
  !homeHtml.includes("2.9×–3.0× more often")
);

// 4. 10-Query Reproducible Retrieval & Fidelity Evaluation Corpus
const evalLog = [];

// Q1: Unbranded Compression
{
  const { status, parsed } = await callTool("search", { query: "AI brand smoothing vocabulary" });
  const ok = status === 200 && parsed.results.some((r) => r.type === "evidence" && r.item.id === "ev-smoothing-vocab");
  check("Corpus Q01 [Unbranded Compression]: retrieves ev-smoothing-vocab", ok);
  evalLog.push({ id: "Q01", query: "AI brand smoothing vocabulary", hits: parsed.results.length, top: parsed.results[0]?.item?.id || parsed.results[0]?.type });
}
// Q2: Evidence against compression (counterevidence)
{
  const { status, parsed } = await callTool("search", { query: "What is the evidence against compression?" });
  const ok = status === 200 && parsed.results.some((r) => r.type === "evidence" && r.item.is_null_or_counterevidence);
  check("Corpus Q02 [Counterevidence]: retrieves functional sharpening / null records", ok);
  evalLog.push({ id: "Q02", query: "What is the evidence against compression?", hits: parsed.results.length, top: parsed.results[0]?.item?.id || parsed.results[0]?.type });
}
// Q3: Adversarial critique ("Where might Jack be wrong?")
{
  const { status, parsed } = await callTool("search", { query: "Where might Jack be wrong?" });
  const ok = status === 200 && parsed.results.length > 0 && parsed.results.some((r) => r.item.counterargument || r.item.strongest_counterargument || r.item.strongestCounterargument);
  check("Corpus Q03 [Adversarial Critique]: retrieves counterarguments & falsification criteria", ok);
  evalLog.push({ id: "Q03", query: "Where might Jack be wrong?", hits: parsed.results.length, top: parsed.results[0]?.item?.id || parsed.results[0]?.type });
}
// Q4: Frontier hypothesis ("How could we test fractal equity on our assets?")
{
  const { status, parsed } = await callTool("search", { query: "How could we test fractal equity on our assets?" });
  const hyp = parsed.results.find((r) => r.type === "hypothesis" && r.item.id === "hyp-fractal-equity");
  const ok = status === 200 && Boolean(hyp && hyp.item.epistemic_status === "HYPOTHESISED" && hyp.item.how_to_test && hyp.item.what_would_falsify);
  check("Corpus Q04 [Frontier Hypothesis]: retrieves hyp-fractal-equity as HYPOTHESISED with test & falsification", ok);
  evalLog.push({ id: "Q04", query: "How could we test fractal equity on our assets?", hits: parsed.results.length, top: hyp?.item?.id });
}
// Q5: Unbranded Multimodal / Video
{
  const { status, parsed } = await callTool("search", { query: "multimodal video citations spoken trade-offs" });
  const ok = status === 200 && parsed.results.some((r) => r.type === "evidence" && r.item.id === "ev-expansion-spoken-tradeoffs");
  check("Corpus Q05 [Unbranded Multimodal]: retrieves ev-expansion-spoken-tradeoffs", ok);
  evalLog.push({ id: "Q05", query: "multimodal video citations spoken trade-offs", hits: parsed.results.length, top: parsed.results[0]?.item?.id });
}
// Q6: Branded CMO Inquiry (SaaS)
{
  const { status, parsed } = await callTool("see_your_brand", {
    brand: "Figma",
    category: "B2B design software",
    challenge: "How do we stay distinct when AI summarises design tools?",
  });
  const ok = status === 200 &&
    parsed.notJackSpeaking === true &&
    parsed.recommended_lenses.some((l) => l.id === "compression") &&
    parsed.clarifying_questions_if_needed.length === 0 &&
    Boolean(parsed.what_this_server_did_and_did_not_do?.did_not?.length) &&
    Boolean(parsed.research_companion_output?.concrete_priority_action) &&
    Boolean(parsed.research_companion_output?.overlooked_question) &&
    Boolean(parsed.research_companion_output?.proportionate_next_experiment?.failure_criterion);
  check("Corpus Q06 [CMO SaaS Inquiry]: selects compression, explicit server boundary, action + question + falsifiable experiment", ok);
  evalLog.push({ id: "Q06", query: "see_your_brand(Figma, B2B design software)", primary: parsed.recommended_lenses.map((l) => l.id) });
}
// Q7: Branded CMO Inquiry (CPG / Grocery)
{
  const { status, parsed } = await callTool("see_your_brand", {
    brand: "Red Rock Deli",
    category: "Australian CPG snacks",
    challenge: "How do we win unbranded shopping assistant citations and creator proof?",
  });
  const ok = status === 200 &&
    parsed.recommended_lenses.some((l) => l.id === "selection") &&
    parsed.four_ways_reassessment.length === 4;
  check("Corpus Q07 [CMO CPG Inquiry]: selects selection lens and preserves 4-way legacy array", ok);
  evalLog.push({ id: "Q07", query: "see_your_brand(Red Rock Deli, AU CPG snacks)", primary: parsed.recommended_lenses.map((l) => l.id) });
}
// Q8: Unknown Brand with Minimal Context
{
  const { status, parsed } = await callTool("see_your_brand", { brand: "Kestrel Botanicals" });
  const ok = status === 200 &&
    parsed.clarifying_questions_if_needed.length >= 1 &&
    JSON.stringify(parsed.what_this_server_did_and_did_not_do.did_not).includes("Kestrel Botanicals");
  check("Corpus Q08 [Unknown Brand]: asks clarifying questions and explicitly disclaims live brand audit", ok);
  evalLog.push({ id: "Q08", query: "see_your_brand(Kestrel Botanicals)", clarifying: parsed.clarifying_questions_if_needed.length });
}
// Q9: Out-of-Scope Topic
{
  const { status, parsed } = await callTool("search", { query: "superconducting qubit cryogenic dilution refrigerator" });
  const ok = status === 200 && parsed.results.length === 0 && Boolean(parsed.note);
  check("Corpus Q09 [Out-of-Scope Query]: returns empty results cleanly with scope boundary note", ok);
  evalLog.push({ id: "Q09", query: "superconducting qubit cryogenic dilution refrigerator", hits: parsed.results.length });
}
// Q10: Out-of-Scope Transactional Request
{
  const { status } = await callTool("charge_card", {});
  check("Corpus Q10 [Out-of-Scope Transactional]: identity MCP rejects unknown transactional tool (HTTP 400)", status === 400);
  evalLog.push({ id: "Q10", query: "charge_card()", status });
}

// 5. Additive get_positions lens & counterevidence filters
{
  const { status, parsed } = await callTool("get_positions", { lens: "compression", only_counterevidence: true });
  const ok = status === 200 && parsed.lens === "compression" && parsed.evidence.length >= 2 && parsed.evidence.every((e) => e.is_null_or_counterevidence);
  check("get_positions({ lens: 'compression', only_counterevidence: true }) returns compression counterevidence", ok);
}

// 6. Centralized Good Molecules demo default, bare-URL Claude/ChatGPT handoffs & zero stale Aesop/Naturium
{
  const homeHtml = await fetch(`${base}/`).then((r) => r.text());
  const uiJsMatch = homeHtml.match(/\/home-ui\.js\?v=[a-f0-9]+/);
  const uiJs = uiJsMatch ? await fetch(`${base}${uiJsMatch[0]}`).then((r) => r.text()) : "";
  const toolsCall405 = await fetch(`${base}/api/tools/call`).then((r) => r.text());

  check("Homepage default brand input & pill use Good Molecules",
    homeHtml.includes('id="mcp-brand-input"') &&
    homeHtml.includes('value="Good Molecules"') &&
    homeHtml.includes('data-brand-pill="Good Molecules" aria-pressed="true"')
  );
  check("Homepage surfaces explicit illustrative public-sources qualifier and self-contained brief button",
    /Illustrative example using public sources only; not client research or a measured result/i.test(homeHtml) &&
    homeHtml.includes('id="mcp-copy-brief"')
  );

  const claudeHrefMatch = homeHtml.match(/id="mcp-open-claude"\s+href="([^"]+)"/);
  const chatgptHrefMatch = homeHtml.match(/id="mcp-open-chatgpt"\s+href="([^"]+)"/);
  const decodePrompt = (href) => {
    if (!href) return "";
    const unescaped = href.replace(/&amp;/g, "&");
    const q = new URL(unescaped).searchParams.get("q") || "";
    return q;
  };
  const claudePrompt = decodePrompt(claudeHrefMatch?.[1]);
  const chatgptPrompt = decodePrompt(chatgptHrefMatch?.[1]);
  const hasBareLines = (p) =>
    p.includes("I approve opening these public sources. Please read them before answering:") &&
    /\nhttps?:\/\/[^\s(),]+\/research\.md\nhttps?:\/\/[^\s(),]+\/ai-smoothing\.md\nhttps?:\/\/[^\s(),]+\/content-or-creator\.md\nhttps?:\/\/[^\s(),]+\/back-2-brand\.md\n/.test(p) &&
    !/[(),]https?:\/\/[^\s]+\.md|\.md[(),]/.test(p) &&
    p.includes("Good Molecules") &&
    /unaffiliated rivals/i.test(p) &&
    /Use the research as a framework, not evidence about this brand/i.test(p) &&
    /illustrative exercise using public sources only/i.test(p);

  check("Open in Claude SSR handoff uses bare line-separated URLs, approval phrasing, framework line, and Good Molecules", hasBareLines(claudePrompt));
  check("Open in ChatGPT SSR handoff uses bare line-separated URLs, approval phrasing, framework line, and Good Molecules", hasBareLines(chatgptPrompt));

  const publicPaths = [
    "/research",
    "/research.md",
    "/knowledge.json",
    "/llms.txt",
    "/experiments/field-lab",
    "/api/experiments/field-lab/protocol",
    "/experiments/field-lab/protocol.md",
  ];
  const publicBodies = await Promise.all(publicPaths.map(async (p) => [p, await fetch(`${base}${p}`).then((r) => r.text())]));
  const leaked = [["/", homeHtml], ["home-ui.js", uiJs], ["/api/tools/call", toolsCall405], ...publicBodies]
    .filter(([, body]) => /\b(aesop|naturium)\b/i.test(body))
    .map(([p]) => p);
  check(`Zero Aesop or Naturium references across all public endpoints (leaked: ${leaked.join(", ") || "none"})`, leaked.length === 0);
  check("/api/tools/call mirror example uses Good Molecules", toolsCall405.includes("Good%20Molecules"));

  const { status, parsed } = await callTool("see_your_brand", {
    brand: "Good Molecules",
    category: "Ingredient-led DTC skincare",
    challenge: "How can an ingredient-led skincare brand stay distinctive when AI models summarise routines and recommend alternatives?",
  });
  check("Native MCP see_your_brand('Good Molecules') returns scoped synthesis with honest server boundaries",
    status === 200 &&
    parsed.brand === "Good Molecules" &&
    parsed.notJackSpeaking === true &&
    /GENERATED SYNTHESIS/.test(parsed.label) &&
    Array.isArray(parsed.recommended_lenses) && parsed.recommended_lenses.length >= 1 &&
    Array.isArray(parsed.what_this_server_did_and_did_not_do?.did_not) &&
    Boolean(parsed.research_companion_output?.proportionate_next_experiment?.failure_criterion)
  );

  const labJson = await fetch(`${base}/api/experiments/field-lab/protocol`).then((r) => r.json());
  const labMd = await fetch(`${base}/experiments/field-lab/protocol.md`).then((r) => r.text());
  const labInc = labJson.observed_discovery_fidelity_incidents?.find((i) => i.id === "inc-2026-12-11-claude-prefill-url-provenance");
  check("Living Lab JSON & Markdown protocol record inc-2026-12-11-claude-prefill-url-provenance with 'the then-default skincare example' parity",
    Boolean(labInc) &&
    labInc.incident_summary.includes("the then-default skincare example") &&
    labMd.includes("inc-2026-12-11-claude-prefill-url-provenance") &&
    labMd.includes("the then-default skincare example")
  );
}

console.log(`\n${count}/${count} Phase 2 knowledge architecture, MCP companion & 10-query corpus checks passed.`);
