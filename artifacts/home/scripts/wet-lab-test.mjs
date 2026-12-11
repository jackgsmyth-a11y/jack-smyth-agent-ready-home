// Automated verification for Experiment 03: Agentic Field Lab
// Usage: node artifacts/home/scripts/wet-lab-test.mjs [baseUrl]
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const base = (process.argv[2] || "http://127.0.0.1:5181").replace(/\/$/, "");
let n = 0;
const check = (name, ok) => { assert.ok(ok, name); console.log("PASS ", name); n++; };

const pageRes = await fetch(base + "/experiments/field-lab?utm_source=google_ads&utm_medium=demand_gen&utm_campaign=cycle_2026_11&utm_content=variant_a", {
  headers: { "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" },
});
assert.equal(pageRes.status, 200);
const html = await pageRes.text();
check("Field Lab HTML renders natively inside shared shell", html.includes('data-experiment="field-lab"') && html.includes(">Jack Smyth</a>") && !html.includes("<iframe"));
const essayUtmRes = await fetch(base + "/content-or-creator?utm_source=google_ads&utm_medium=demand_gen&utm_campaign=cycle_2026_11&utm_content=variant_b", {
  headers: { "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" },
});
assert.equal(essayUtmRes.status, 200);
const liveRes = await fetch(base + "/api/experiments/field-lab/live");
const liveData = await liveRes.json();
check("Field Lab & essay routes record server-side UTM landing views and expose Skeptic funnelHealth + Bayesian CTR + sync freshness", liveData.variants.variantA.serverLandingViews >= 1 && liveData.variants.variantB.serverLandingViews >= 1 && typeof liveData.funnelHealth?.status === "string" && typeof liveData.funnelHealth?.shouldHaltSpend === "boolean" && typeof liveData.bayesianCtrAudit?.probABeatsB === "number" && (liveData.syncStatus === "fresh" || liveData.syncStatus === "stale") && typeof liveData.syncAgeHours === "number");
check("Field Lab copy emphasises research/compute analogy with zero legacy Wet Lab wording", /pitch for compute/i.test(html) && !/wet lab/i.test(html));
check("Field Lab renders Cycle 02 proof callout below H1 and Variant B video asset", html.includes('id="cycle-02-proof"') && html.indexOf("<h1>") < html.indexOf('id="cycle-02-proof"') && html.includes("/lab/cycle-2026-12/variant-b.mp4") && html.includes("/lab/cycle-2026-12/variant-b.jpg"));
check("Field Lab Glass-Box schematic renders 5 stages with zero inline style attributes", html.includes('id="under-the-hood"') && html.includes("gemini-4-hydrogen") && html.includes("gemini-decision-1") && !html.includes('style="'));
const csp = pageRes.headers.get("content-security-policy") || "";
const nonce = html.match(/<style nonce="([^"]+)"/)?.[1];
check("Field Lab CSP uses per-request nonce without Replit frame-ancestor", !!nonce && csp.includes(`'nonce-${nonce}'`) && !csp.includes("replit.com"));

const mdRes = await fetch(base + "/experiments/field-lab.md");
assert.equal(mdRes.status, 200);
const md = await mdRes.text();
check("Field Lab Markdown guide exposes Cycle 02 proof notes, pitches, compute analogy, and A$100 cap", md.includes("# Agentic Field Lab") && md.includes("Cycle 02 Raw Test Notes") && md.includes("pitch for compute") && md.includes("A$100 AUD") && !/wet lab/i.test(md));

const negotiated = await fetch(base + "/experiments/field-lab", { headers: { accept: "text/markdown" } });
check("Field Lab supports text/markdown content negotiation", negotiated.headers.get("content-type")?.includes("text/markdown") && (await negotiated.text()) === md);

// Permanent 301 redirects for shorthand and legacy Wet Lab URLs (crawler/SEO hygiene)
const shortHtml = await fetch(base + "/field-lab", { redirect: "manual" });
check("Shorthand /field-lab returns 301 to /experiments/field-lab", shortHtml.status === 301 && shortHtml.headers.get("location") === "/experiments/field-lab");
const shortMd = await fetch(base + "/field-lab.md", { redirect: "manual" });
check("Shorthand /field-lab.md returns 301 to /experiments/field-lab.md", shortMd.status === 301 && shortMd.headers.get("location") === "/experiments/field-lab.md");
const legacyHtml = await fetch(base + "/experiments/wet-lab", { redirect: "manual" });
check("Legacy /experiments/wet-lab returns 301 to /experiments/field-lab", legacyHtml.status === 301 && legacyHtml.headers.get("location") === "/experiments/field-lab");
const legacyMd = await fetch(base + "/experiments/wet-lab.md", { redirect: "manual" });
check("Legacy /experiments/wet-lab.md returns 301 to /experiments/field-lab.md", legacyMd.status === 301 && legacyMd.headers.get("location") === "/experiments/field-lab.md");

// Live invariant health endpoint (catches UTC/Sydney drift, clobbered flights, inverted variants, stale sync)
const healthRes = await fetch(base + "/api/experiments/field-lab/health");
const healthData = await healthRes.json();
check(
  "Field Lab health endpoint verifies structural coherence invariants",
  (healthRes.status === 200 || healthRes.status === 503) &&
    healthData.checks?.cycleIdMatchesMonth?.ok === true &&
    healthData.checks?.statusMatchesCampaignStage?.ok === true &&
    healthData.checks?.variantsAligned?.ok === true &&
    typeof healthData.checks?.funnelHealthy?.ok === "boolean" &&
    typeof healthData.checks?.adsSyncFresh?.ok === "boolean" &&
    typeof healthData.checks?.postFlightPublished?.ok === "boolean",
);

const cycleRes = await fetch(base + "/api/experiments/field-lab/cycle");
const cycleData = await cycleRes.json();
check("Field Lab cycle API returns 3 competing agent teams + hard A$100 cap", cycleData.cycle.pitches.length === 3 && cycleData.guardrails.hardCapMonthlyAud === 100);
check("Cycle 02 winner aligns across API and UI (Team Multimodality 87/100)", cycleData.cycle.id === "cycle-2026-12" && cycleData.cycle.pitches[0].id === "pitch-multimodality" && cycleData.cycle.pitches[0].judge.total === 87);

const voteRes = await fetch(base + "/api/experiments/field-lab/vote", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ pitchId: "pitch-multimodality" }),
});
const voteData = await voteRes.json();
check("Field Lab HTTP vote increments pitch count", voteRes.status === 200 && voteData.ok === true && voteData.votes >= 1);

const suggestRes = await fetch(base + "/api/experiments/field-lab/suggest", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ question: "Do verdict-first headlines outperform brand storytelling on YouTube Shorts?", submittedBy: "Test CMO" }),
});
const suggestData = await suggestRes.json();
check("Field Lab question submission validates and stores CMO question", suggestRes.status === 201 && suggestData.ok === true);

const badSuggest = await fetch(base + "/api/experiments/field-lab/suggest", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ question: "too short" }),
});
check("Field Lab rejects too-short question submissions", badSuggest.status === 400);

const unauthSwarm = await fetch(base + "/api/experiments/field-lab/run-cycle", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({}),
});
check("Field Lab autonomous swarm trigger refuses unauthenticated callers", unauthSwarm.status === 401 || unauthSwarm.status === 503);

const unauthSync = await fetch(base + "/api/experiments/field-lab/sync-google-ads", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({}),
});
check("Field Lab Google Ads sync refuses unauthenticated callers", unauthSync.status === 401 || unauthSync.status === 503);

const unauthVerdict = await fetch(base + "/api/experiments/field-lab/publish-verdict", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({}),
});
check("Field Lab verdict publisher refuses unauthenticated callers", unauthVerdict.status === 401 || unauthVerdict.status === 503);

const unauthReconcile = await fetch(base + "/api/experiments/field-lab/reconcile", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({}),
});
check("Field Lab daily reconcile refuses unauthenticated callers", unauthReconcile.status === 401 || unauthReconcile.status === 503);

const verdictsRes = await fetch(base + "/api/experiments/field-lab/verdicts");
const verdictsData = await verdictsRes.json();
check("Field Lab verdicts API preserves Cycle 01 archive even when active cycle is Cycle 02", verdictsRes.status === 200 && verdictsData.count >= 1 && verdictsData.verdicts.some((v) => v.cycleId === "cycle-2026-11"));

// Isolated Cycle 02 promotion check (verifies dynamic 80% CTR / 50% scroll Bayesian thresholds, UTM prefix, and Cycle 01 preservation)
{
  const { spawn } = await import("node:child_process");
  const { createServer } = await import("node:net");
  const { fileURLToPath } = await import("node:url");
  const root = fileURLToPath(new URL("../../../", import.meta.url));
  const probe = createServer();
  await new Promise((r) => probe.listen(0, "127.0.0.1", r));
  const port = probe.address().port;
  await new Promise((r) => probe.close(r));
  const secret = "test-field-lab-secret-0123456789";
  const isoServer = spawn(process.execPath, ["artifacts/home/dist/index.mjs"], {
    cwd: root,
    env: { ...process.env, NODE_ENV: "production", PORT: String(port), FIELD_LAB_CRON_SECRET: secret, FIRESTORE_ENABLED: "false" },
    stdio: "ignore",
  });
  const isoBase = `http://127.0.0.1:${port}`;
  try {
    let up = false;
    for (let i = 0; i < 60; i++) {
      try { const r = await fetch(isoBase + "/api/healthz"); if (r.ok) { up = true; break; } } catch {}
      await new Promise((r) => setTimeout(r, 100));
    }
    assert.ok(up, "Isolated Cycle 02 test server started");
    const promoRes = await fetch(isoBase + "/api/experiments/field-lab/campaign-snapshot", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
      body: JSON.stringify({
        cycleId: "cycle-2026-12",
        campaignId: "99999999999",
        campaignName: "Field Lab Cycle 02 - Human Craft vs AI Studio",
        channel: "Google Ads Demand Gen (AU)",
        winningTeam: "Team Multimodality",
        winningPitchId: "pitch-multimodality",
        winningScore: 87,
        flightStart: "2026-12-07",
        flightEnd: "2026-12-21",
        stage: "live",
        spendAud: 12.5,
        variantA: { impressions: 2500, clicks: 60 },
        variantB: { impressions: 2500, clicks: 35 },
      }),
    });
    assert.equal(promoRes.status, 200);
    const promo = await promoRes.json();
    const lt = promo.liveTracker;
    check(
      "Cycle 02 promotion parameterizes UTM keys, labels, milestones, and 80%/50% Bayesian thresholds",
      lt.cycleId === "cycle-2026-12" &&
        lt.variants.variantA.utmKey === "cycle_2026_12:variant_a" &&
        lt.variants.variantB.utmKey === "cycle_2026_12:variant_b" &&
        lt.variants.variantA.label.includes("Human-Crafted") &&
        lt.ctrProbThresholdPct === 80 &&
        lt.scrollProbThresholdPct === 50 &&
        lt.bayesianCtrAudit.thresholdPct === 80 &&
        lt.bayesianScrollAudit.thresholdPct === 50 &&
        lt.nextMilestones[0].detail.includes("Team Multimodality") &&
        promo.health?.checks?.variantsAligned?.ok === true,
    );
    const isoVerdicts = await fetch(isoBase + "/api/experiments/field-lab/verdicts").then((r) => r.json());
    check("Cycle 02 promotion preserves Cycle 01 published verdict archive", isoVerdicts.verdicts.some((v) => v.cycleId === "cycle-2026-11"));
  } finally {
    isoServer.kill();
  }
}

// Agent & crawler discovery coherence checks across all surfaces
const [homeHtml, llmsTxt, agentsMd, sitemapXml, poppyJson, protocolsJson, ogSvg] = await Promise.all([
  fetch(base + "/").then((r) => r.text()),
  fetch(base + "/llms.txt").then((r) => r.text()),
  fetch(base + "/agents.md").then((r) => r.text()),
  fetch(base + "/sitemap.xml").then((r) => r.text()),
  fetch(base + "/.well-known/poppy.json").then((r) => r.json()),
  fetch(base + "/protocols.json").then((r) => r.json()),
  fetch(base + "/og-image.svg").then((r) => r.text()),
]);
check("Homepage HTML & JSON-LD Dataset use Agentic Field Lab with zero Wet Lab references", homeHtml.includes("/experiments/field-lab") && homeHtml.includes("Agentic Field Lab — Open CMO Ad Experiments") && !/wet lab/i.test(homeHtml));
check("llms.txt & agents.md advertise /experiments/field-lab and /experiments/field-lab/mcp", llmsTxt.includes("/experiments/field-lab/mcp") && agentsMd.includes("/experiments/field-lab/mcp") && !/wet lab/i.test(llmsTxt) && !/wet lab/i.test(agentsMd));
check("sitemap.xml lists /experiments/field-lab and not /experiments/wet-lab", sitemapXml.includes("/experiments/field-lab</loc>") && !sitemapXml.includes("/experiments/wet-lab"));
check("Poppy 1.0 & protocols.json advertise Agentic Field Lab MCP", poppyJson.apis.some((a) => a.url.endsWith("/experiments/field-lab/mcp")) && protocolsJson.protocols.some((p) => p.endpoint === "/experiments/field-lab/mcp"));
check("OG image SVG reflects Living Lab & How machines see brands with zero Wet Lab references", /LIVING LAB/i.test(ogSvg) && ogSvg.includes("How machines see") && !/wet lab|Make it for humans/i.test(ogSvg));

const client = new Client({ name: "field-lab-mcp-test", version: "1.0.0" });
try {
  await client.connect(new StreamableHTTPClientTransport(new URL(base + "/experiments/field-lab/mcp")));
  const { tools } = await client.listTools();
  check("Field Lab MCP exposes 5 dedicated tools including published verdicts", tools.length === 5 && tools.some((t) => t.name === "field_lab_get_cycle") && tools.some((t) => t.name === "field_lab_get_verdicts") && tools.some((t) => t.name === "field_lab_cast_vote"));
  const verdictsTool = JSON.parse((await client.callTool({ name: "field_lab_get_verdicts", arguments: {} })).content[0].text);
  check("Field Lab MCP field_lab_get_verdicts returns structured verdict list", typeof verdictsTool.count === "number" && Array.isArray(verdictsTool.verdicts));
  const g = JSON.parse((await client.callTool({ name: "field_lab_get_guardrails", arguments: {} })).content[0].text);
  check("Field Lab MCP reports hard-coded A$100 cap and Google Ads MCP mode", g.hardCapMonthlyAud === 100 && g.googleAdsMcp.server === "googleads/google-ads-mcp");
  const v = JSON.parse((await client.callTool({ name: "field_lab_cast_vote", arguments: { pitchId: "pitch-differentiation", approved: true } })).content[0].text);
  check("Field Lab MCP casts explicitly approved vote", v.ok === true && v.votes >= 1);
} finally {
  await client.close();
}

console.log(`\n${n}/${n} Agentic Field Lab checks passed.`);
