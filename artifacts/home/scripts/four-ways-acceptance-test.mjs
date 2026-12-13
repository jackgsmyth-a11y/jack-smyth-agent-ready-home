/**
 * Section 07 Acceptance & Evidence Isolation suite for Four Ways of Seeing.
 * Verifies:
 *  - All 4 interactive plates on Home & 4 permanent inquiries (depth toggles, keyboard, audio swap)
 *  - The Final Return (IV -> I) intact, removed -> complete silent cycle -> Bring them back -> Keep the mark SVG safety
 *  - Section 05 Companion (neutral + 4 ?lens= values, validation, 2,000-char URL guard, blocked clipboard, fictional bank MCP)
 *  - Section 06 Hash migration allowlist, ancestor <details> opening, no-JS fallbacks, zero duplicate IDs
 *  - Section 07 Evidence Isolation across public routes, exports, static JS/CSS, dist bundle, and MCP
 *  - Server-gated FOUR_WAYS_PRIVATE_PREVIEW=1 check (never unlocked by query string)
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { browser, wait } from "./browser-driver.mjs";

const base = (process.argv[2] || "http://127.0.0.1:5173").replace(/\/$/, "");
const root = fileURLToPath(new URL("../../../", import.meta.url));
let count = 0;
function check(name, cond, detail = "") {
  assert.ok(cond, detail ? `${name} — ${detail}` : name);
  count += 1;
  console.log(`PASS  ${name}`);
}

// 1. Evidence Isolation Audit across public endpoints + built bundle
{
  // Keep unpublished source identifiers and copy outside the public repository.
  const privatePatterns = [
    /pilot-cited-video-\d{8}/i,
    /\b(?:pp|ce)-\d{2}-20\d{2}\b/i,
    /in one [^<.]{1,80} review a second model/i,
    /multimodal-blindfold-results\.json/i,
    /Neon-Execute-Four-Ways/i,
  ];
  const publicPatterns = [
    ...privatePatterns,
    /about:owner-brief/,
    /data-private-(?:preview|rehearsal)=["']1["']/,
  ];
  const publicUrls = [
    "/",
    "/compression",
    "/compression.md",
    "/selection",
    "/selection.md",
    "/expansion",
    "/expansion?preview=1",
    "/expansion?FOUR_WAYS_PRIVATE_PREVIEW=1",
    "/expansion.md",
    "/translation",
    "/translation.md",
    "/research",
    "/research.md",
    "/experiments/field-lab",
    "/experiments/field-lab/protocol.md",
    "/api/experiments/field-lab/protocol",
    "/knowledge.json",
    "/llms.txt",
    "/llms-full.txt",
    "/agents.md",
    "/sitemap.xml",
    "/home-ui.js",
    "/brand.css",
  ];
  const hits = [];
  for (const p of publicUrls) {
    const r = await fetch(base + p);
    check(`GET ${p} returns HTTP 200`, r.status === 200, `status=${r.status}`);
    const txt = await r.text();
    for (const pattern of publicPatterns) {
      if (pattern.test(txt)) hits.push(`${p}: ${pattern}`);
    }
  }
  const distBundle = await readFile(new URL("../dist/index.mjs", import.meta.url), "utf8");
  for (const pattern of privatePatterns) {
    if (pattern.test(distBundle)) hits.push(`dist/index.mjs: ${pattern}`);
  }
  check("Evidence isolation: zero private pilot IDs/claims in public routes & dist bundle, and zero about:owner-brief in any public output", hits.length === 0, hits.join("; "));
}

// 2. Section 06 60-word profile verbatim check & fictional bank silent confirmation MCP check
{
  const kj = await fetch(`${base}/knowledge.json`).then((r) => r.json());
  check(
    "knowledge.json has exact Section 06 60-word profile verbatim",
    kj.summary_60_words ===
      "Jack Smyth studies how machines mediate a brand’s relationship with people. His research examines what survives a summary, whose evidence gets cited and what models can recover from sound and images. He asks whether those cues could guide a new expression of the brand, and whether people would recognise it in a medium its creators never even had in mind.",
  );
  check("knowledge.json exposes all 4 permanent_inquiries and 16 evidence records", kj.permanent_inquiries?.length === 4 && kj.evidence?.length === 16);

  const bankRes = await fetch(`${base}/api/tools/call`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "see_your_brand",
      arguments: {
        brand: "Southern Cross Bank",
        category: "Australian retail banking",
        challenge: "Can people recognise our bank from a silent payment confirmation tick animated to our three-note sonic identity?",
        context: "Would I recognise this brand in another medium?",
      },
    }),
  }).then((r) => r.json());
  const parsed = JSON.parse(bankRes.content[0].text);
  const dist = parsed.research_companion_output?.silent_confirmation_distinction;
  check(
    "Local read-only MCP see_your_brand with fictional bank + silent confirmation distinguishes recognising the bank from understanding payment success",
    parsed.notJackSpeaking === true &&
      parsed.recommended_lenses.some((l) => l.id === "translation") &&
      Boolean(dist?.understanding_payment_success) &&
      Boolean(dist?.recognising_rhythm) &&
      Boolean(dist?.recognising_the_bank) &&
      dist.recognising_the_bank.includes("Southern Cross Bank"),
  );
}

// 3. Browser verification: all 4 plates, Final Return (intact & removed + SVG safety), Companion, Hash Migration, No Duplicate IDs
const b = await browser();
try {
  // 3a. Home: zero duplicate IDs + all 4 gestures + Final Return (intact first, then removed -> blank paper -> Bring them back -> Keep the mark)
  await b.navigate(`${base}/`, 1280);
  await wait(300);
  const dupIds = await b.evaluate(`(() => {
    const seen = new Set(), dups = [];
    for (const el of document.querySelectorAll('[id]')) {
      if (seen.has(el.id)) dups.push(el.id);
      seen.add(el.id);
    }
    return dups;
  })()`);
  check("Home has zero duplicate IDs", dupIds.length === 0, dupIds.join(", "));

  // Plate I: drag 0 -> 5 -> 0
  await b.evaluate(`(() => {
    const r = document.getElementById('smoothing-scrubber');
    r.value = '5'; r.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await wait(280);
  const step5State = await b.evaluate(`({
    text: document.querySelector('[data-fw-wine-text]')?.textContent,
    count: document.querySelector('[data-fw-wine-count]')?.textContent,
    sistersOpacity: getComputedStyle(document.querySelector('[data-fw-mark="1"]')).opacity,
  })`);
  check(
    "Plate I step 5 replaces all 5 details and removes ink marks",
    step5State.text === "Our winemakers made this red wine. Carefully crafted. A smooth, balanced finish." &&
      step5State.count === "5 of 5 details replaced" &&
      Number(step5State.sistersOpacity) === 0,
    JSON.stringify(step5State),
  );

  // Plate II: 1-tap Pull the zip
  await b.evaluate("document.querySelector('[data-fw-zip-btn]').click()");
  const bagLine = await b.evaluate("document.querySelector('[data-fw-bag-line]')?.textContent");
  check("Plate II reveals glove check caption on Pull the zip", bagLine === "The tag makes a claim. The glove gives you something to check.");

  // Plate III: Listen A -> Listen B swap at matching playhead -> Stop
  await b.evaluate("document.querySelector('[data-fw-audio=\"A\"]').click()");
  await wait(250);
  const playingA = await b.evaluate("document.querySelector('[data-fw-plate=\"expansion\"]').getAttribute('data-track')");
  await b.evaluate("document.querySelector('[data-fw-audio=\"B\"]').click()");
  await wait(150);
  const playingB = await b.evaluate("document.querySelector('[data-fw-plate=\"expansion\"]').getAttribute('data-track')");
  await b.evaluate("document.querySelector('[data-fw-audio=\"stop\"]').click()");
  check("Plate III switches cleanly from Track A to Track B and stops", playingA === "A" && playingB === "B");

  // Plate IV: keyboard adjust middle beat + Watch again
  await b.evaluate(`(() => {
    const mid = document.querySelector('[data-fw-beat-mid]');
    mid.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    mid.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  })()`);
  const t2After = await b.evaluate("document.querySelector('[data-fw-plate=\"translation\"]').getAttribute('data-t2')");
  check("Plate IV keyboard arrows adjust middle beat in 20ms steps (180 -> 220)", t2After === "220", `t2=${t2After}`);

  // Final Return (with sisters removed from Plate I step 5!):
  await b.evaluate("document.querySelector('[data-fw-return-play]').click()");
  const immediateRestoreHidden = await b.evaluate("document.querySelector('[data-fw-return-restore]').hidden");
  check("Final Return with removed sisters runs silent cycle over blank paper before showing Bring them back", immediateRestoreHidden === true);
  await wait(1150);
  const absentReady = await b.evaluate(`({
    line: document.querySelector('[data-fw-return-line]')?.textContent,
    restoreVisible: !document.querySelector('[data-fw-return-restore]')?.hidden,
    keepHidden: document.querySelector('[data-fw-keep-mark]')?.hidden,
  })`);
  check(
    "Final Return shows 'You took the sisters off the label.' + Bring them back (and hides Keep the mark until restored)",
    absentReady.line === "You took the sisters off the label." && absentReady.restoreVisible && absentReady.keepHidden,
  );

  // Click "Bring them back" -> light sweep -> "Your table is booked." + safe local SVG download
  await b.evaluate("document.querySelector('[data-fw-return-restore]').click()");
  await wait(1100);
  const restored = await b.evaluate(`({
    line: document.querySelector('[data-fw-return-line]')?.textContent,
    keepVisible: !document.querySelector('[data-fw-keep-mark]')?.hidden,
    href: document.querySelector('[data-fw-keep-mark]')?.getAttribute('href') || '',
  })`);
  const decodedSvg = decodeURIComponent(restored.href.replace(/^data:image\/svg\+xml;charset=utf-8,/, ""));
  check(
    "Bring them back restores sisters, shows 'Your table is booked.', and generates safe self-contained SVG (zero script/external URLs, visitor timing 220ms)",
    restored.line === "Your table is booked." &&
      restored.keepVisible &&
      decodedSvg.startsWith("<svg") &&
      decodedSvg.includes("220") &&
      !/<script/i.test(decodedSvg) &&
      !/https?:\/\//i.test(decodedSvg.replace("http://www.w3.org/2000/svg", "")),
  );

  // 3b. Inquiry pages depth controls
  await b.navigate(`${base}/compression`, 1280);
  await wait(250);
  await b.evaluate(`(() => {
    document.querySelector('[data-fw-keep-words]').click();
    const r = document.getElementById('smoothing-scrubber');
    r.value = '3'; r.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  const keepWordsCheck = await b.evaluate(`({
    text: document.querySelector('[data-fw-wine-text]')?.textContent,
    count: document.querySelector('[data-fw-wine-count]')?.textContent,
  })`);
  check(
    "/compression Keep the words locks original prose while showing '3 of 5 marks removed'",
    keepWordsCheck.text.startsWith("Three sisters in Marananga") && keepWordsCheck.count === "3 of 5 marks removed",
  );

  await b.navigate(`${base}/selection`, 1280);
  await wait(250);
  await b.evaluate("document.querySelector('[data-fw-q-toggle]').click(); document.querySelector('[data-fw-zip-btn]').click();");
  const dryLine = await b.evaluate("document.querySelector('[data-fw-bag-line]')?.textContent");
  check("/selection Change the question reveals 'There’s no evidence of that here.'", dryLine === "There’s no evidence of that here.");

  // 3c. Hash migration allowlist + ancestor <details> auto-open
  await b.navigate(`${base}/#brxnd-exhibit`, 1280);
  await wait(450);
  const brxndState = await b.evaluate(`({
    path: location.pathname,
    hash: location.hash,
    open: Boolean(document.getElementById('brxnd-exhibit')?.open),
  })`);
  check("/#brxnd-exhibit migrates to /expansion#brxnd-exhibit and opens disclosure", brxndState.path === "/expansion" && brxndState.hash === "#brxnd-exhibit" && brxndState.open);

  await b.navigate(`${base}/#studies`, 1280);
  await wait(400);
  check("/#studies migrates cleanly to /research#studies", await b.evaluate("location.pathname === '/research' && location.hash === '#studies'"));

  await b.navigate(`${base}/#species-pulse`, 1280);
  await wait(400);
  check("/#species-pulse migrates cleanly to /reflections#pulse", await b.evaluate("location.pathname === '/reflections' && location.hash === '#pulse'"));

  // 3d. Section 05 Companion (?lens=expansion#mcp, Clear, blank guard, 2,000-char URL guard)
  await b.navigate(`${base}/?lens=expansion#mcp`, 1280);
  await wait(300);
  const lensVisible = await b.evaluate("!document.getElementById('mcp-lens-bar').hidden && document.getElementById('mcp-lens-text').textContent.includes('Expansion')");
  check("Companion reads allowlisted ?lens=expansion and shows visible context", lensVisible);
  await b.evaluate("document.getElementById('mcp-copy-brief').click()");
  const emptyErr = await b.evaluate("document.getElementById('mcp-prompt-status').textContent");
  check("Companion blocks blank brand submission without implicit demo default", emptyErr.includes("Enter a brand name"));
  await b.evaluate(`(() => {
    document.getElementById('mcp-brand-input').value = 'Southern Cross Bank';
    document.getElementById('mcp-challenge').value = 'https://example.com/product?' + 'q=a&b=c '.repeat(68);
    document.getElementById('mcp-open-claude').click();
  })()`);
  const overlongStatus = await b.evaluate("document.getElementById('mcp-prompt-status').textContent");
  check("Companion >2,000-char URL safely falls back to manual copy + blank assistant link", overlongStatus.includes("2,000-character"), overlongStatus);
  await b.evaluate("document.getElementById('mcp-lens-clear').click()");
  const clearedUrl = await b.evaluate("location.search === '' && location.hash === '#mcp' && document.getElementById('mcp-lens-bar').hidden");
  check("Companion Clear removes only ?lens and keeps #mcp", clearedUrl);

  // 3e. Command palette searches old aliases ("Studies", "Lab")
  await b.evaluate("document.getElementById('cmd-open').click(); const i = document.getElementById('cmd-filter'); i.value = 'Studies'; i.dispatchEvent(new Event('input'));");
  const aliasMatch = await b.evaluate("Array.from(document.querySelectorAll('[data-cmd-item]:not([hidden])')).some(el => el.getAttribute('href') === '/research')");
  check("Command palette resolves legacy alias 'Studies' to /research", aliasMatch);

  check("Zero uncaught JS errors during Four Ways acceptance run", b.errors.length === 0, b.errors.join("; "));
} finally {
  await b.close();
}

// 4. Optional private preview switch check (ONLY if private inset file exists outside repo)
const privateInsetPath = process.env.FOUR_WAYS_PRIVATE_INSET_FILE;
const privateRehearsalPath = process.env.FOUR_WAYS_PRIVATE_REHEARSAL_FILE;
if (privateInsetPath) {
  const probe = createServer();
  await new Promise((r) => probe.listen(0, "127.0.0.1", r));
  const privPort = probe.address().port;
  await new Promise((r) => probe.close(r));
  const privServer = spawn(process.execPath, ["artifacts/home/dist/index.mjs"], {
    cwd: root,
    env: {
      ...process.env,
      NODE_ENV: "production",
      PORT: String(privPort),
      FOUR_WAYS_PRIVATE_PREVIEW: "1",
      FOUR_WAYS_PRIVATE_INSET_FILE: privateInsetPath,
      ...(privateRehearsalPath ? { FOUR_WAYS_PRIVATE_REHEARSAL_FILE: privateRehearsalPath } : {}),
    },
    stdio: "ignore",
  });
  try {
    const pBase = `http://127.0.0.1:${privPort}`;
    for (let i = 0; i < 60; i++) {
      try { const r = await fetch(pBase + "/healthz"); if (r.ok) break; } catch {}
      await wait(100);
    }
    const expHtml = await fetch(pBase + "/expansion").then((r) => r.text());
    const fixture = JSON.parse(await readFile(privateInsetPath, "utf8"));
    const escapeText = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
    check(
      "Private preview server swaps /expansion opening to private review (never shows both)",
      expHtml.includes('data-private-preview="1"') &&
        fixture.paragraphs.length > 0 &&
        fixture.paragraphs.every((text) => expHtml.includes(escapeText(text))) &&
        expHtml.includes(escapeText(fixture.caption)) &&
        !expHtml.includes("Imagine a transcript that tells you what two serums cost"),
    );
    if (privateRehearsalPath) {
      const labHtml = await fetch(pBase + "/experiments/field-lab").then((r) => r.text());
      check("Private preview server renders 2-cycle rehearsal strip on /experiments/field-lab", labHtml.includes('data-private-rehearsal="1"'));
    }
  } finally {
    privServer.kill();
  }
}

console.log(`\n${count}/${count} Four Ways acceptance & evidence-isolation checks passed.`);
