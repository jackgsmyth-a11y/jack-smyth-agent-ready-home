import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";

const base = (process.argv[2] || "http://127.0.0.1:5173").replace(/\/$/, "");

// 1. Check homepage SEO + AI visibility tags & ProfilePage JSON-LD
const homeRes = await fetch(`${base}/`);
assert.equal(homeRes.status, 200);
const homeHtml = await homeRes.text();
assert.match(homeHtml, /max-image-preview:large/, "Missing max-image-preview:large robots meta");
assert.match(homeHtml, /og:image" content="[^"]+\/og-image-v2\.png"/, "Missing versioned og-image-v2.png meta");
assert.match(homeHtml, /twitter:image:alt" content="[^"]*How machines see brands/, "Missing twitter:image:alt meta");
for (const ogPath of ["/og-image-v2.png", "/og-image.png"]) {
  const ogPngRes = await fetch(`${base}${ogPath}`);
  assert.equal(ogPngRes.status, 200, `${ogPath} must return 200`);
  assert.match(ogPngRes.headers.get("content-type") || "", /image\/png/, `${ogPath} content-type`);
}
assert.match(homeHtml, /twitter:card" content="summary_large_image"/, "Missing summary_large_image");
assert.match(homeHtml, /"@type":"ProfilePage"/, "Missing ProfilePage JSON-LD on homepage");
assert.match(homeHtml, /<script src="\/telemetry\.js" defer><\/script>/, "Missing telemetry.js script");

// 2. Check /og-image.svg, real binary favicons, and zero retired two-audience slogan
const ogRes = await fetch(`${base}/og-image.svg`);
assert.equal(ogRes.status, 200);
assert.match(ogRes.headers.get("content-type") || "", /image\/svg\+xml/);
const ogSvgText = await ogRes.text();
assert.ok(!/Make it for humans|Prove it to agents/i.test(ogSvgText), "og-image.svg must not contain retired two-audience slogan");
assert.ok(!/Make it for humans|Prove it to agents/i.test(homeHtml), "Homepage HTML must not contain retired two-audience slogan");
for (const pubText of ["/design.md", "/brand.css"]) {
  const txt = await (await fetch(`${base}${pubText}`)).text();
  assert.ok(!/Make it for humans|Prove it to agents/i.test(txt), `${pubText} must not contain retired two-audience slogan`);
}
const icoRes = await fetch(`${base}/favicon.ico`);
assert.equal(icoRes.status, 200, "favicon.ico must return 200");
assert.match(icoRes.headers.get("content-type") || "", /image\/(x-icon|vnd\.microsoft\.icon)/, "favicon.ico must serve ICO content-type, not SVG");
const icoBytes = Buffer.from(await icoRes.arrayBuffer());
assert.ok(icoBytes[0] === 0 && icoBytes[1] === 0 && icoBytes[2] === 1 && icoBytes[3] === 0, "favicon.ico must have valid ICO binary header");
for (const iconPath of ["/favicon-48.png", "/apple-touch-icon.png"]) {
  const r = await fetch(`${base}${iconPath}`);
  assert.equal(r.status, 200, `${iconPath} must return 200`);
  assert.match(r.headers.get("content-type") || "", /image\/png/, `${iconPath} must serve image/png`);
}

// 3. Check /sitemap.xml includes <lastmod> and /reflections
const smRes = await fetch(`${base}/sitemap.xml`);
assert.equal(smRes.status, 200);
const smXml = await smRes.text();
assert.match(smXml, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/, "Missing <lastmod> in sitemap.xml");
assert.match(smXml, /\/reflections<\/loc>/, "Missing /reflections in sitemap.xml");

// 4. Check experiment page has TechArticle + BreadcrumbList JSON-LD
const expRes = await fetch(`${base}/experiments/facts-with-flair`);
assert.equal(expRes.status, 200);
const expHtml = await expRes.text();
assert.match(expHtml, /"@type":"TechArticle"/, "Missing TechArticle JSON-LD on experiment page");
assert.match(expHtml, /"@type":"BreadcrumbList"/, "Missing BreadcrumbList JSON-LD on experiment page");

// 5. Check /telemetry.js serves fetchLater() + polyfill + hyphen-to-underscore UTM normalization
const telJs = await (await fetch(`${base}/telemetry.js`)).text();
assert.match(telJs, /fetchLater/, "telemetry.js must use fetchLater");
assert.match(telJs, /replace\(\/-\/g,\s*'_'\)/, "telemetry.js must normalize - to _ in UTM tags");

// 6. Check /reflections Link header & null metric formatting before CWV events are posted
const preRefHtmlRes = await fetch(`${base}/reflections`);
assert.equal(preRefHtmlRes.status, 200);
const preLink = preRefHtmlRes.headers.get("link") || "";
assert.match(preLink, /<\/reflections\.md>;\s*rel="alternate";\s*type="text\/markdown"/, "Missing alternate Markdown Link header on /reflections");
const preRefHtml = await preRefHtmlRes.text();
assert.doesNotMatch(preRefHtml, /n\/ams|n\/a%/, "/reflections HTML must never render n/ams or n/a%");
assert.match(preRefHtml, /Weekly hillclimb runs\./, "Expected bundled weekly hillclimb runs section on /reflections");

const preRefMdRes = await fetch(`${base}/reflections.md`);
assert.equal(preRefMdRes.status, 200);
const preRefMd = await preRefMdRes.text();
assert.doesNotMatch(preRefMd, /n\/ams|n\/a%/, "/reflections.md must never render n/ams or n/a%");
assert.match(preRefMd, /## Weekly Hillclimb Ledger/, "Expected Weekly Hillclimb Ledger in /reflections.md");

// 7. Check POST /api/telemetry ingests events + CWV + reversible keys + hyphen-to-underscore UTMs
const postRes = await fetch(`${base}/api/telemetry`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    events: [
      { type: "page_view", path: "/", detail: { refHost: "google.com" } },
      { type: "page_view", path: "/content-or-creator", detail: { variant: "cycle-2026-12:variant-a" } },
      { type: "scroll_depth", path: "/content-or-creator", detail: { pct: 50, variant: "cycle-2026-12:variant-a" } },
      { type: "lens_switch", path: "/", detail: { mode: "agent" } },
      { type: "experiment_click", path: "/", detail: { to: "/experiments/field-lab" } },
      { type: "cwv", path: "/", detail: { lcpMs: 820, cls: 0.01, inpMs: 42, ttfbMs: 110 } },
    ],
  }),
});
assert.equal(postRes.status, 204);

// Trigger server-side UTM landing with hyphenated campaign/content
const serverUtmRes = await fetch(
  `${base}/experiments/field-lab?utm_source=google_ads&utm_medium=demand_gen&utm_campaign=cycle-2026-12&utm_content=variant-b`,
  { headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" } },
);
assert.equal(serverUtmRes.status, 200);

// Trigger agent crawler hits preserving exact keys ("Google-Extended", "/content-or-creator")
await (await fetch(`${base}/llms.txt`, { headers: { "User-Agent": "Google-Extended/1.0" } })).text();
await (await fetch(`${base}/content-or-creator`, { headers: { "User-Agent": "Google-Extended/1.0" } })).text();

const sumRes = await fetch(`${base}/api/self-opt/summary`);
assert.equal(sumRes.status, 200);
const summary = await sumRes.json();
assert.ok(summary.human.totalPageViews >= 2, "Expected page views recorded");
assert.ok((summary.human.pageViews["/content-or-creator"] ?? 0) >= 1, "Expected /content-or-creator path preserved exactly");
assert.ok(summary.human.lensSwitches.agent >= 1, "Expected agent lens switch recorded");
assert.equal(summary.human.cwvP75.lcpMs, 820, "Expected CWV LCP recorded");
assert.ok((summary.agents.byAgent["Google-Extended"] ?? 0) >= 2, "Expected Google-Extended crawler key preserved exactly");
assert.ok((summary.agents.bySurface["/content-or-creator"] ?? 0) >= 1, "Expected /content-or-creator surface key preserved exactly");
assert.ok(
  (summary.human.campaignVariants?.["cycle_2026_12:variant_a"]?.pageViews ?? 0) >= 1,
  "Expected cycle-2026-12:variant-a normalized to cycle_2026_12:variant_a",
);
assert.ok(
  (summary.human.campaignVariants?.["cycle_2026_12:variant_a"]?.scroll50 ?? 0) >= 1,
  "Expected cycle_2026_12:variant_a scroll50 recorded",
);
assert.ok(
  (summary.human.campaignVariants?.["cycle_2026_12:variant_b"]?.serverLandingViews ?? 0) >= 1,
  "Expected server-side UTM landing normalized to cycle_2026_12:variant_b",
);

// 8. Check /reflections (HTML + Markdown) + /api/self-opt/reflections
const refHtmlRes = await fetch(`${base}/reflections`);
assert.equal(refHtmlRes.status, 200);
const refHtml = await refHtmlRes.text();
assert.match(refHtml, /Self-Optimising Reflections/);
assert.match(refHtml, /Agent feedback:/, "Expected live aggregate agent feedback pulse on /reflections");

const refMdRes = await fetch(`${base}/reflections.md`);
assert.equal(refMdRes.status, 200);
const refMd = await refMdRes.text();
assert.match(refMd, /# Self-Optimising Reflection Log/);
assert.match(refMd, /Agent feedback \(aggregate only\):/, "Expected aggregate agent feedback line in /reflections.md");
assert.match(refMd, /TTFB=110ms/, "Expected formatted TTFB=110ms in /reflections.md");

const refJsonRes = await fetch(`${base}/api/self-opt/reflections`);
assert.equal(refJsonRes.status, 200);
const refJson = await refJsonRes.json();
assert.ok(Array.isArray(refJson.reflections) && refJson.reflections.length >= 1, "Expected reflections array");
assert.ok(Array.isArray(refJson.hillclimbRuns) && refJson.hillclimbRuns.length >= 1, "Expected hillclimbRuns array");

const unauthReflect = await fetch(`${base}/api/self-opt/reflect`, { method: "POST" });
assert.ok([401, 503].includes(unauthReflect.status), "POST /api/self-opt/reflect must require auth/config");

// 9. Check /api/self-opt/fitness scorecard + hillclimb gate + aggregate agentFeedback
const fitRes = await fetch(`${base}/api/self-opt/fitness`);
assert.equal(fitRes.status, 200);
const fit = await fitRes.json();
assert.equal(typeof fit.scorecard?.compositeScore, "number", "Expected numeric compositeScore");
assert.equal(typeof fit.scorecard?.agentFeedbackTotal, "number", "Expected numeric agentFeedbackTotal");
assert.equal(typeof fit.agentFeedback?.totalSubmissions, "number", "Expected aggregate agentFeedback summary on /api/self-opt/fitness");
assert.ok(["ops-only", "full-hillclimb"].includes(fit.gate?.mode), "Expected valid hillclimb gate mode");
assert.ok(Array.isArray(fit.allowedTier1Files) && fit.allowedTier1Files.length > 0, "Expected allowedTier1Files");

// 10. Isolated local server check for POST /api/self-opt/reflect auth (401), schema (400), and missing Gemini key (503)
const distEntry = fileURLToPath(new URL("../dist/index.mjs", import.meta.url));
if (existsSync(distEntry)) {
  const probe = createServer();
  await new Promise((r) => probe.listen(0, "127.0.0.1", r));
  const isoPort = probe.address().port;
  await new Promise((r) => probe.close(r));

  const secret = "test-self-opt-secret-123456";
  const isoEnv = { ...process.env, NODE_ENV: "production", PORT: String(isoPort), SELF_OPT_CRON_SECRET: secret };
  delete isoEnv.GEMINI_API_KEY;
  delete isoEnv.FIRESTORE_ENABLED;
  const isoServer = spawn(process.execPath, [distEntry], { env: isoEnv, stdio: "ignore" });
  const isoBase = `http://127.0.0.1:${isoPort}`;
  try {
    let ready = false;
    for (let i = 0; i < 60; i++) {
      try {
        const r = await fetch(`${isoBase}/api/healthz`);
        if (r.ok) { ready = true; break; }
      } catch {}
      await new Promise((r) => setTimeout(r, 100));
    }
    assert.ok(ready, "Isolated self-opt test server did not become healthy");

    // Clean instance /reflections.md with null CWV must not contain n/ams or n/a%
    const cleanMd = await (await fetch(`${isoBase}/reflections.md`)).text();
    assert.doesNotMatch(cleanMd, /n\/ams|n\/a%/, "Clean /reflections.md must format null CWV/scroll metrics as n/a");
    assert.match(cleanMd, /TTFB=n\/a/, "Clean /reflections.md must format null TTFB as TTFB=n/a");

    const noAuth = await fetch(`${isoBase}/api/self-opt/reflect`, { method: "POST" });
    assert.equal(noAuth.status, 401, "Missing Bearer token must return 401 when SELF_OPT_CRON_SECRET is configured");

    const badAuth = await fetch(`${isoBase}/api/self-opt/reflect`, {
      method: "POST",
      headers: { Authorization: "Bearer wrong-secret" },
    });
    assert.equal(badAuth.status, 401, "Wrong Bearer token must return 401");

    const badSchema = await fetch(`${isoBase}/api/self-opt/reflect`, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "content-type": "application/json" },
      body: JSON.stringify({ month: "2026-99" }),
    });
    assert.equal(badSchema.status, 400, "Authenticated invalid reflect payload must return 400");

    const validNoKey = await fetch(`${isoBase}/api/self-opt/reflect`, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "content-type": "application/json" },
      body: JSON.stringify({ month: "2026-12" }),
    });
    assert.equal(validNoKey.status, 503, "Authenticated valid reflect payload without GEMINI_API_KEY must return 503");
  } finally {
    isoServer.kill();
  }
}

console.log("Self-opt, SEO/AI visibility, fitness scorecard, reversible telemetry, and reflect auth/schema tests passed.");
