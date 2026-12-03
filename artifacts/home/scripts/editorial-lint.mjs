import { spawn } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { resolveChromeBin } from "./browser-driver.mjs";

const base = process.argv[2] || "http://127.0.0.1:5173";
let count = 0;
function check(name, condition, detail = "") {
  assert.ok(condition, detail ? `${name} — ${detail}` : name);
  count++;
  console.log(`PASS  ${name}`);
}

const BANNED_PHRASES = [
  "in today's rapidly evolving",
  "game-changing",
  "supercharge",
  "delve",
  "tapestry",
  "paradigm shift",
  "cutting-edge",
  "cosine similarity",
  "vector space",
  "semantic embedding distance",
  "hyper-personalised",
  "omnichannel ecosystem",
  "genuinely brilliant",
  "at the end of the day",
];

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

// 1. Auto-discover every local essay registered in /knowledge.json
const baseOrigin = new URL(base).origin;
const knowledgeRes = await fetch(`${base}/knowledge.json`);
assert.equal(knowledgeRes.status, 200, "GET /knowledge.json returns 200");
const knowledge = await knowledgeRes.json();
const localEssays = (knowledge.work || knowledge.works || [])
  .filter((w) => {
    if (w.type !== "writing" || typeof w.url !== "string") return false;
    if (w.url.startsWith("/")) return true;
    try { return new URL(w.url).origin === baseOrigin; } catch { return false; }
  })
  .map((w) => ({
    ...w,
    path: w.url.startsWith("/") ? w.url : new URL(w.url).pathname,
  }));
check("Local essays discovered in /knowledge.json", localEssays.length >= 2, `found ${localEssays.length}`);

for (const w of localEssays) {
  const path = w.path;
  check(`${path}: knowledge.json has humanSummary + summary`, Boolean(w.humanSummary && w.summary));

  // Dual-audience HTTP & Markdown parity
  const htmlRes = await fetch(`${base}${path}`);
  check(`${path}: GET HTML returns 200`, htmlRes.status === 200);
  const linkHeader = htmlRes.headers.get("link") || "";
  check(`${path}: Link alternate markdown header present`, linkHeader.includes(`<${path}.md>; rel="alternate"; type="text/markdown"`));
  const html = await htmlRes.text();

  const mdRes = await fetch(`${base}${path}.md`);
  check(`${path}.md: GET Markdown returns 200`, mdRes.status === 200 && (mdRes.headers.get("content-type") || "").includes("text/markdown"));
  const md = await mdRes.text();
  check(`${path}.md: non-trivial canonical markdown`, md.length > 400);

  const negRes = await fetch(`${base}${path}`, { headers: { Accept: "text/markdown" } });
  const negText = await negRes.text();
  check(`${path}: Accept: text/markdown negotiates identical markdown`, (negRes.headers.get("content-type") || "").includes("text/markdown") && negText === md);

  // Structural & style invariants
  const articleMatch = html.match(/<article\b[^>]*class="essay"[^>]*>([\s\S]*?)<\/article>/i);
  check(`${path}: uses shared <article class="essay"> layout`, Boolean(articleMatch));
  check(`${path}: includes data-agent-spec attribute`, /<article\b[^>]*data-agent-spec="[^"]{20,}"/i.test(html));
  const articleInner = articleMatch ? articleMatch[1] : "";
  const essayStyleCss = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((m) => m[1])
    .filter((css) => css.includes(".essay{"))
    .join("\n");
  check(`${path}: no hardcoded #fffefa in essay styles or markup`, !/#fffefa/i.test(essayStyleCss) && !/#fffefa/i.test(articleInner));
  check(`${path}: includes collapsible Methodology <details>`, /<div class="essay-method">[\s\S]*?<details>[\s\S]*?<summary>/i.test(articleInner));
  check(`${path}: includes at least one punch line (p.punch)`, /<p class="punch">/i.test(articleInner));

  // Exhibit HTML hygiene
  const figs = [...articleInner.matchAll(/<figure class="essay-fig">([\s\S]*?)<\/figure>/gi)];
  check(`${path}: has at least 1 exhibit figure`, figs.length >= 1);
  for (let i = 0; i < figs.length; i++) {
    const figHtml = figs[i][1];
    const altMatch = figHtml.match(/alt="([^"]*)"/i);
    const hasDims = /\bwidth="\d+"/i.test(figHtml) && /\bheight="\d+"/i.test(figHtml);
    const capMatch = figHtml.match(/<figcaption>([\s\S]*?)<\/figcaption>/i);
    check(`${path}: Exhibit ${i + 1} has descriptive alt + width/height`, Boolean(altMatch && altMatch[1].length >= 20 && hasDims));
    check(`${path}: Exhibit ${i + 1} figcaption starts with 'Exhibit'`, Boolean(capMatch && /^\s*Exhibit\s+\d+/i.test(stripTags(capMatch[1]))));
  }

  // Deterministic voice/copy lint (exclude collapsible Methodology drawer & code spans)
  const proseHtml = articleInner
    .replace(/<div class="essay-method">[\s\S]*?<\/div>/gi, " ")
    .replace(/<code[\s\S]*?<\/code>/gi, " ");
  const proseText = stripTags(proseHtml);
  const lowerProse = proseText.toLowerCase();
  const hits = BANNED_PHRASES.filter((phrase) => lowerProse.includes(phrase));
  check(`${path}: zero banned AI-isms / ML jargon in prose`, hits.length === 0, `found: ${hits.join(", ")}`);

  const rawFractions = proseText.match(/\b\d+\/\d+\b/g) || [];
  check(`${path}: zero raw sample fractions in headline prose`, rawFractions.length === 0, `found: ${rawFractions.join(", ")}`);
}

// 1b. Site-wide EIC invariants (learned from first full-site audit)
const [homeHtml, llmsTxt, agentsMd, reflHtml] = await Promise.all([
  fetch(`${base}/`).then((r) => r.text()),
  fetch(`${base}/llms.txt`).then((r) => r.text()),
  fetch(`${base}/agents.md`).then((r) => r.text()),
  fetch(`${base}/reflections`).then((r) => r.text()),
]);
check("Homepage surfaces Latest Research strip (#research)", homeHtml.includes('id="research"'));
for (const w of localEssays) {
  check(`Homepage links ${w.path}`, homeHtml.includes(`href="${w.path}"`));
  check(`/agents.md lists ${w.path}.md`, agentsMd.includes(`${w.path}.md`));
}
check("/llms.txt has zero relative (/...) work links", !/\(\/(?:back-2-brand|ai-smoothing|experiments\/)/.test(llmsTxt));
check("/reflections has zero 'collectingms' rendering bugs", !reflHtml.includes("collectingms"));
check("Zero third-person Replit-bot footer regressions", !reflHtml.includes("interpretation of Jack's brief"));

// 1c. Audit any published autonomous Field Lab verdicts against the same EIC bar
const verdictsJson = await fetch(`${base}/api/experiments/field-lab/verdicts`).then((r) => r.json());
for (const v of verdictsJson.verdicts || []) {
  const blob = [v.headline, v.executiveSummary, ...(v.cmoTakeaways || []), v.articleMarkdown, v.linkedinPost].join(" ").toLowerCase();
  const hits = BANNED_PHRASES.filter((p) => blob.includes(p));
  check(`Field Lab verdict ${v.cycleId}: notJackSpeaking provenance preserved`, v.notJackSpeaking === true);
  check(`Field Lab verdict ${v.cycleId}: zero banned AI-isms`, hits.length === 0, hits.join(", "));
}

// 2. Real Chromium visual verification & EIC screenshot capture
const CHROME_BIN = resolveChromeBin();
const profile = await mkdtemp(join(tmpdir(), "jack-eic-browser-"));
const chrome = spawn(CHROME_BIN, [
  "--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu",
  "--remote-debugging-port=9229", `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let socket;
const screenshots = [];

try {
  let pages;
  for (let i = 0; i < 40; i++) {
    try { pages = await (await fetch("http://127.0.0.1:9229/json")).json(); break; }
    catch { await wait(150); }
  }
  assert.ok(pages?.length, "Chromium CDP ready for editorial lint");
  const tab = pages.find((p) => p.type === "page" && p.url === "about:blank") || pages.find((p) => p.type === "page");
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => socket.addEventListener("open", r, { once: true }));
  let seq = 0;
  const pending = new Map();
  const exceptions = [];
  socket.addEventListener("message", (ev) => {
    const m = JSON.parse(ev.data);
    if (m.method === "Runtime.exceptionThrown") exceptions.push(m.params.exceptionDetails.text);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? reject(m.error) : resolve(m.result);
    }
  });
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const r = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  await command("Runtime.enable");
  await command("Page.enable");

  for (const w of localEssays) {
    const slug = w.path.replace(/^\//, "").replace(/[^a-z0-9-]+/gi, "-");
    for (const vp of [
      { width: 1280, height: 900, dpr: 1, mobile: false, label: "desktop", lens: "human" },
      { width: 393, height: 852, dpr: 2, mobile: true, label: "mobile", lens: "human" },
      { width: 1280, height: 900, dpr: 1, mobile: false, label: "agent", lens: "agent" },
    ]) {
      await command("Emulation.setDeviceMetricsOverride", {
        width: vp.width, height: vp.height, deviceScaleFactor: vp.dpr, mobile: vp.mobile,
      });
      await command("Page.navigate", { url: `${base}${w.path}` });
      await wait(1200);
      if (vp.lens === "agent") {
        await evaluate(`document.documentElement.dataset.lens = "agent"; document.body.dataset.lens = "agent";`);
        await wait(200);
      }
      const audit = await evaluate(`(async () => {
        const imgs = [...document.querySelectorAll('.essay-fig img')];
        for (const img of imgs) {
          img.loading = 'eager';
          img.scrollIntoView({ behavior: 'instant', block: 'center' });
          if (!img.complete) {
            await new Promise(resolve => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
              setTimeout(resolve, 4000);
            });
          }
        }
        window.scrollTo(0, 0);
        const broken = imgs.filter(img => !img.complete || img.naturalWidth === 0).map(img => img.getAttribute('src'));
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth,
          imgCount: imgs.length,
          broken,
        };
      })()`);
      check(`${w.path} [${vp.label}]: zero horizontal overflow`, !audit.overflow, `${audit.scrollWidth} > ${audit.innerWidth}`);
      check(`${w.path} [${vp.label}]: all exhibit images load cleanly`, audit.imgCount >= 1 && audit.broken.length === 0, `broken: ${audit.broken.join(", ")}`);

      const shot = await command("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
      const shotPath = `/tmp/jack-eic-${slug}-${vp.label}.png`;
      await writeFile(shotPath, Buffer.from(shot.data, "base64"));
      screenshots.push(shotPath);
    }
  }
  check("Zero JS runtime exceptions across essay pages", exceptions.length === 0, exceptions.join("; "));
  console.log(`EIC screenshots captured:\n${screenshots.map((s) => `  - ${s}`).join("\n")}`);
  console.log(`\n${count} editorial lint & visual checks passed.`);
} finally {
  socket?.close();
  chrome.kill();
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
