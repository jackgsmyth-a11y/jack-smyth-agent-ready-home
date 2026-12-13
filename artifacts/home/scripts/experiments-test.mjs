import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
const require = createRequire(import.meta.url);
const esbuild = require("esbuild");
const express = require("express");
const base = (process.argv[2] || "http://127.0.0.1:5181").replace(/\/$/, "");
let n = 0;
const check = (name, value) => { assert.ok(value, name); console.log("PASS ", name); n++; };
const get = async p => { const r = await fetch(base + p); assert.equal(r.status, 200); return r; };
const post = (path, body) => fetch(base + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const home = await (await get("/")).text();
const pathsFor = async p => JSON.parse((await readFile(new URL(p, import.meta.url), "utf8")).match(/paths\s*=\s*(\[[^\]]+\])/)[1]);
const routeOwners = [
  ...((await pathsFor("../.replit-artifact/artifact.toml")).map(path => ({path,owner:"home"}))),
  ...((await pathsFor("../../api-server/.replit-artifact/artifact.toml")).map(path => ({path,owner:"legacy-api"}))),
].sort((a,b) => b.path.length-a.path.length);
const owns = path => routeOwners.find(r => r.path === "/" || path === r.path || path.startsWith(r.path + "/"))?.owner;
check("Registered paths explicitly route tool calls ahead of legacy /api", owns("/api/tools/call") === "home");
check("Registered paths explicitly route experiment APIs ahead of legacy /api", owns("/api/experiments/leaderbored/claim") === "home");
check("Legacy API health ownership is preserved", owns("/api/healthz") === "legacy-api");
const agentGuide = await (await get("/agents.md")).text();
check("Central agent guide distinguishes thinking, experiments and spending boundaries", agentGuide.includes("/experiments/facts-with-flair.md") && agentGuide.includes("/experiments/leaderbored/mcp") && agentGuide.includes("explicit human permission"));
for (const slug of ["facts-with-flair", "leaderbored"]) {
  const path = "/experiments/" + slug;
  const response = await get(path);
  const html = await response.text();
  check(`${slug}: native, not an iframe or embedded standalone site`, html.includes('data-experiment="' + slug + '"') && !html.includes("<iframe"));
  check(`${slug}: shared home navigation and brand`, html.includes('class="primary-nav"') && html.includes('href="/expansion"') && html.includes(">Jack Smyth</a>"));
  check(`${slug}: canonical URL is inside core app`, html.includes('rel="canonical" href="' + base + path + '"'));
  check(`${slug}: shared Ways of Seeing /brand.css tokens and self-hosted fonts`, html.includes('<link rel="stylesheet" href="/brand.css">') && html.includes('/fonts/spacegrotesk-0640890476.woff2'));
  check(`${slug}: no third-party font request required`, !html.includes("fonts.googleapis.com") && !html.includes("fonts.gstatic.com"));
  const md = await (await get(path + ".md")).text();
  check(`${slug}: same experiment exposed in Markdown`, md.includes(base + path) && (slug === "leaderbored" ? md.includes("Gemini") : md.includes("Flint from Springboards")));
  const negotiated = await fetch(base + path, { headers: { accept: "text/markdown" } });
  check(`${slug}: Markdown content negotiation`, negotiated.headers.get("content-type").includes("text/markdown") && await negotiated.text() === md);
  const csp = response.headers.get("content-security-policy");
  const nonce = html.match(/<style nonce="([^"]+)"/)?.[1];
  check(`${slug}: nonced CSP matches real markup`, !!nonce && csp.includes("'nonce-" + nonce + "'") && !csp.includes("unsafe-inline") && !csp.includes("unsafe-eval"));
  check(`${slug}: receipt-friendly no-store and no-referrer policy`, response.headers.get("cache-control") === "no-store" && response.headers.get("referrer-policy") === "no-referrer");
  check(`${slug}: per-request correlation ID`, /^[a-f0-9-]{36}$/.test(response.headers.get("x-request-id")));
}
const researchPage = await (await get("/research")).text();
check("Evidence index links standalone experiments internally", researchPage.includes('href="/experiments/facts-with-flair"') && researchPage.includes('href="/experiments/leaderbored"'));
check("Home frames the four ways of seeing and preserves legacy three-bets target", home.includes("Compression") && home.includes("Selection") && home.includes("Expansion") && home.includes("Translation") && home.includes('id="three-bets"'));
const examples = await (await get("/api/experiments/facts-with-flair/examples")).json();
check("All eight genuine retailer snapshots retained", examples.examples.length === 8 && examples.examples.every(e => e.sourceUrl.startsWith("https://") && e.sourceCheckedAt && e.facts.length));
check("Every source fact still has its exact quote", examples.examples.every(e => e.facts.every(f => typeof f.quote === "string" && f.quote.includes(f.value))));
check("Highlights correspond to literal visible rewrite text", examples.examples.every(e => e.highlights.every(h => e.description.includes(h.phrase))));
check("Every highlight traces to a real research reference", examples.examples.every(e => e.highlights.every(h => examples.research[h.researchId]?.url.startsWith("https://"))));
const selected = await (await get("/experiments/facts-with-flair?example=" + examples.examples[1].id)).text();
check("No-JS product selection works by URL", selected.includes('id="example-title">' + examples.examples[1].productName));
const categoryData = await (await get("/api/experiments/leaderbored/categories")).json();
check("Category provenance is explicit, including fallback mode", ["existing-service", "bundled-october-2026-snapshot"].includes(categoryData.delivery));
check("Every category remains labelled as sample data", categoryData.sampleData && categoryData.categories.every(c => c.sampleData));
const category = categoryData.categories[0];
const categoryPage = await (await get("/experiments/leaderbored?category=" + category.id)).text();
check("No-JS category selection works by URL", categoryPage.includes('id="category-name">' + category.name));
let r = await post("/api/experiments/leaderbored/checkout", { categoryId: "beauty", approved: false });
check("Checkout cannot be requested without explicit approval flag", r.status === 400);
r = await post("/api/experiments/leaderbored/claim", { categoryId: "beauty", checkoutSessionId: "synthetic-invalid-receipt", requestId: crypto.randomUUID(), approved: true });
check("Claims reject invalid receipts without sending them upstream", r.status === 400);
r = await post("/api/experiments/facts-with-flair/extract", { url: "http://unsafe.example/item" });
check("Extraction enforces HTTPS before forwarding", r.status === 400);
r = await post("/api/experiments/facts-with-flair/fetch-anywhere", { upstream: "https://elsewhere.example" });
check("Adapter cannot be used as an open proxy", r.status === 404);
r = await fetch(base + "/api/experiments/facts-with-flair/extract", { method: "POST", headers: { "content-type": "application/json" }, body: "{" });
const malformed = await r.json();
check("Malformed JSON returns a safe error with request ID, not a stack", r.status === 400 && malformed.requestId && !JSON.stringify(malformed).includes("SyntaxError"));
const spoofed = await fetch(base + "/.well-known/poppy.json", { headers: { "x-forwarded-host": "attacker.example" } });
check("Caller cannot rewrite canonical discovery via X-Forwarded-Host", !(await spoofed.text()).includes("attacker.example"));
const font = await get("/fonts/spacegrotesk-0640890476.woff2");
check("Hashed self-hosted font is immutable-cacheable", font.headers.get("cache-control").includes("immutable") && Number(font.headers.get("content-length")) > 10000);
const secondHome = await (await get("/")).text();
check("HTML nonces rotate between requests", home.match(/<style nonce="([^"]+)"/)[1] !== secondHome.match(/<style nonce="([^"]+)"/)[1]);
const compressed = await fetch(base + "/", { headers: { "accept-encoding": "gzip" } });
check("Large HTML is compressed", compressed.headers.get("content-encoding") === "gzip");
const sitemap = await (await get("/sitemap.xml")).text();
check("Experiments are in the canonical sitemap", sitemap.includes("/experiments/facts-with-flair") && sitemap.includes("/experiments/leaderbored"));
const c = new Client({ name: "jack-experiment-read-only-test", version: "1.0.0" });
try {
  await c.connect(new StreamableHTTPClientTransport(new URL(base + "/experiments/leaderbored/mcp")));
  const t = await c.listTools();
  check("Nested Leaderbored MCP initializes and lists eight real tools", t.tools.length === 8 && t.tools.some(t => t.name === "leaderbored_catalog"));
  const catalog = await c.callTool({ name: "leaderbored_catalog", arguments: {} });
  check("Nested MCP reaches the free live catalog", !catalog.isError && catalog.content.length > 0);
  console.log("No checkout, claim, payment or credit use was attempted by this test.");
} finally { await c.close(); }

// Non-charging Leaderbored API + unit coverage and Facts with Flair upstream non-JSON 404 test
r = await post("/api/experiments/leaderbored/checkout", { categoryId: "unknown-category-id", approved: true });
check("Leaderbored checkout rejects unknown category before calling Stripe", r.status === 400);
r = await post("/api/experiments/leaderbored/credits", { checkoutSessionId: "cs_test_noncharging_probe_0000" });
const creditsBody = await r.json();
check("Leaderbored credits check is non-charging and returns unconfirmed for unknown receipt", r.status === 200 && creditsBody.creditsGranted === false && creditsBody.creditsRemaining === 0);
r = await post("/api/experiments/leaderbored/history", { checkoutSessionId: "cs_test_noncharging_probe_0000" });
const historyBody = await r.json();
check("Leaderbored history check returns empty array for unknown receipt", r.status === 200 && Array.isArray(historyBody) && historyBody.length === 0);

{
  const pkgUrl = new URL("../package.json", import.meta.url).href;
  const bundle = await esbuild.build({
    entryPoints: [
      new URL("../src/leaderbored-native.ts", import.meta.url).pathname,
      new URL("../src/experiments.ts", import.meta.url).pathname,
    ],
    bundle: true,
    write: false,
    platform: "node",
    format: "esm",
    outdir: "out",
    banner: { js: `import { createRequire as __cr } from 'node:module'; const require = __cr(${JSON.stringify(pkgUrl)});` },
  });
  const lbMod = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);
  const expMod = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[1].text).toString("base64")}`);

  const prevStripe = process.env.STRIPE_SECRET_KEY;
  delete process.env.STRIPE_SECRET_KEY;
  try {
    const noStripe = await lbMod.createNativeCheckout("beauty", "https://jacksmyth.fyi");
    check("leaderbored-native: createNativeCheckout returns 503 stripe_not_configured when STRIPE_SECRET_KEY unset", noStripe.status === 503 && noStripe.body?.code === "stripe_not_configured");
    const badCat = await lbMod.createNativeCheckout("not-a-category", "https://jacksmyth.fyi");
    check("leaderbored-native: createNativeCheckout returns 400 invalid_category for unknown category", badCat.status === 400 && badCat.body?.code === "invalid_category");
    const unconfirmed = await lbMod.verifyNativeCredits("cs_test_unit_probe_0000");
    check("leaderbored-native: verifyNativeCredits returns creditsGranted=false without charging", unconfirmed.status === 200 && unconfirmed.body?.creditsGranted === false);
    const hist = await lbMod.listNativeHistory("cs_test_unit_probe_0000");
    check("leaderbored-native: listNativeHistory returns empty array for unknown receipt", hist.status === 200 && Array.isArray(hist.body) && hist.body.length === 0);

    // Concurrent idempotency & credit-cap regression checks (mocked Stripe + delayed Gemini)
    const prevGem = process.env.GEMINI_API_KEY;
    process.env.STRIPE_SECRET_KEY = "sk_test_mock_regression";
    process.env.GEMINI_API_KEY = "mock_gem_key_regression";
    const unitFetch = globalThis.fetch;
    let mockGemSeq = 0;
    globalThis.fetch = async (input, init) => {
      const target = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (target.startsWith("https://api.stripe.com/v1/checkout/sessions/cs_test_concurrent_")) {
        return new Response(JSON.stringify({ id: "cs_test_concurrent", payment_status: "paid", status: "complete" }), { status: 200 });
      }
      if (target.includes("generativelanguage.googleapis.com")) {
        mockGemSeq++;
        await new Promise((r) => setTimeout(r, 25));
        return new Response(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: JSON.stringify({ title: `Concurrent Idea ${mockGemSeq}`, concept: "c", execution: "e", distinction: "d" }) }] } }],
          }),
          { status: 200 },
        );
      }
      return unitFetch(input, init);
    };
    try {
      const dupReqId = crypto.randomUUID();
      const [dupA, dupB] = await Promise.all([
        lbMod.claimNativeIdea({ categoryId: "beauty", checkoutSessionId: "cs_test_concurrent_dup", requestId: dupReqId }),
        lbMod.claimNativeIdea({ categoryId: "beauty", checkoutSessionId: "cs_test_concurrent_dup", requestId: dupReqId }),
      ]);
      const dupVer = await lbMod.verifyNativeCredits("cs_test_concurrent_dup");
      check(
        "leaderbored-native: concurrent duplicate claim with same requestId returns same idea and charges only 1 credit",
        dupA.status === 200 && dupB.status === 200 && dupA.body?.id === dupB.body?.id && dupVer.body?.creditsUsed === 1,
      );

      for (let i = 0; i < 9; i++) {
        const step = await lbMod.claimNativeIdea({ categoryId: "beauty", checkoutSessionId: "cs_test_concurrent_cap", requestId: crypto.randomUUID() });
        assert.equal(step.status, 200);
      }
      const [capA, capB] = await Promise.all([
        lbMod.claimNativeIdea({ categoryId: "beauty", checkoutSessionId: "cs_test_concurrent_cap", requestId: crypto.randomUUID() }),
        lbMod.claimNativeIdea({ categoryId: "beauty", checkoutSessionId: "cs_test_concurrent_cap", requestId: crypto.randomUUID() }),
      ]);
      const capVer = await lbMod.verifyNativeCredits("cs_test_concurrent_cap");
      check(
        "leaderbored-native: concurrent claims at 9/10 credits never overspend past 10 credits",
        [capA.status, capB.status].sort().join(",") === "200,402" && capVer.body?.creditsUsed === 10,
      );

      // Firestore optimistic-concurrency precondition retry check (real Firestore returns 400 FAILED_PRECONDITION on stale updateTime)
      const prevFs = process.env.FIRESTORE_ENABLED;
      const prevProj = process.env.GOOGLE_CLOUD_PROJECT;
      const prevTok = process.env.GCP_ACCESS_TOKEN;
      process.env.FIRESTORE_ENABLED = "true";
      process.env.GOOGLE_CLOUD_PROJECT = "probe-proj";
      process.env.GCP_ACCESS_TOKEN = "probe-tok";
      const fsDocs = new Map();
      let fsSeq = 1;
      let patchHits = 0;
      const fsInnerFetch = globalThis.fetch;
      globalThis.fetch = async (input, init) => {
        const target = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        if (target.includes("firestore.googleapis.com")) {
          const u = new URL(target);
          const docKey = u.pathname.split("/").pop();
          const method = (init?.method || "GET").toUpperCase();
          if (method === "GET") {
            const cur = fsDocs.get(docKey);
            if (!cur) return new Response(JSON.stringify({ error: { code: 404 } }), { status: 404 });
            return new Response(JSON.stringify({ updateTime: cur.updateTime, fields: cur.fields }), { status: 200 });
          }
          if (method === "PATCH") {
            patchHits++;
            if (patchHits === 2) {
              // Simulate another Cloud Run instance updating updateTime concurrently -> real Firestore returns 400 FAILED_PRECONDITION
              const cur = fsDocs.get(docKey);
              const parsed = JSON.parse(cur.fields.json.stringValue);
              parsed.creditsUsed += 1;
              fsDocs.set(docKey, {
                updateTime: `2026-12-07T00:00:0${++fsSeq}.000000Z`,
                fields: { json: { stringValue: JSON.stringify(parsed) } },
              });
              return new Response(
                JSON.stringify({ error: { code: 400, status: "FAILED_PRECONDITION", message: "stored updateTime does not match" } }),
                { status: 400 },
              );
            }
            const body = JSON.parse(init?.body || "{}");
            const ut = `2026-12-07T00:00:0${++fsSeq}.000000Z`;
            fsDocs.set(docKey, { updateTime: ut, fields: body.fields });
            return new Response(JSON.stringify({ updateTime: ut, fields: body.fields }), { status: 200 });
          }
        }
        return fsInnerFetch(input, init);
      };
      try {
        const fsClaim = await lbMod.claimNativeIdea({
          categoryId: "beauty",
          checkoutSessionId: "cs_test_concurrent_fs400",
          requestId: crypto.randomUUID(),
        });
        const persistedDoc = Array.from(fsDocs.values())[0];
        const persistedLedger = persistedDoc ? JSON.parse(persistedDoc.fields.json.stringValue) : null;
        check(
          "leaderbored-native: retries on Firestore 400 FAILED_PRECONDITION stale updateTime and persists claim",
          fsClaim.status === 200 && patchHits === 3 && persistedLedger?.creditsUsed === 2 && persistedLedger?.ideas?.some((i) => i.id === fsClaim.body?.id),
        );
      } finally {
        globalThis.fetch = fsInnerFetch;
        if (prevFs !== undefined) process.env.FIRESTORE_ENABLED = prevFs;
        else delete process.env.FIRESTORE_ENABLED;
        if (prevProj !== undefined) process.env.GOOGLE_CLOUD_PROJECT = prevProj;
        else delete process.env.GOOGLE_CLOUD_PROJECT;
        if (prevTok !== undefined) process.env.GCP_ACCESS_TOKEN = prevTok;
        else delete process.env.GCP_ACCESS_TOKEN;
      }
    } finally {
      globalThis.fetch = unitFetch;
      if (prevGem !== undefined) process.env.GEMINI_API_KEY = prevGem;
      else delete process.env.GEMINI_API_KEY;
    }
  } finally {
    if (prevStripe !== undefined) process.env.STRIPE_SECRET_KEY = prevStripe;
    else delete process.env.STRIPE_SECRET_KEY;
  }

  const mockApp = express();
  mockApp.use(express.json());
  expMod.registerExperiments(mockApp, () => "http://127.0.0.1");
  const mockServer = await new Promise((resolve) => {
    const s = mockApp.listen(0, "127.0.0.1", () => resolve(s));
  });
  const realFetch = globalThis.fetch;
  try {
    const mockPort = mockServer.address().port;
    globalThis.fetch = async (input, init) => {
      const target = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (target.startsWith("https://pencil-product-copy.replit.app")) {
        return new Response("<!doctype html><html><body>404 Not Found</body></html>", {
          status: 404,
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }
      return realFetch(input, init);
    };
    const fwfRes = await realFetch(`http://127.0.0.1:${mockPort}/api/experiments/facts-with-flair/extract`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url: "https://shop.example/product" }),
    });
    const fwfBody = await fwfRes.json();
    check("Facts with Flair upstream non-JSON 404 returns structured 503 upstream_unavailable instead of SyntaxError/502", fwfRes.status === 503 && fwfBody.code === "upstream_unavailable" && fwfBody.upstreamStatus === 404);
  } finally {
    globalThis.fetch = realFetch;
    await new Promise((resolve) => mockServer.close(resolve));
  }
}

console.log(`\n${n}/${n} experiment HTTP/security checks passed.`);
