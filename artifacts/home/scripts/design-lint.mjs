/**
 * Deterministic Head of Design lint gate for jacksmyth.fyi.
 * Enforces responsive nav, overflow, sticky-header budget, above-the-fold H1,
 * Agent-lens parity, CSS token hygiene, and mobile touch/SVG legibility invariants.
 *
 * Usage: node artifacts/home/scripts/design-lint.mjs <baseOrigin>
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { browser } from "./browser-driver.mjs";

const base = process.argv[2];
assert(base, "Usage: node artifacts/home/scripts/design-lint.mjs <baseOrigin>");

const REPO = fileURLToPath(new URL("../../../", import.meta.url));
const ROUTES = [
  { slug: "home", path: "/" },
  { slug: "research", path: "/research" },
  { slug: "content-or-creator", path: "/content-or-creator" },
  { slug: "ai-smoothing", path: "/ai-smoothing" },
  { slug: "back-2-brand", path: "/back-2-brand" },
  { slug: "field-lab", path: "/experiments/field-lab" },
  { slug: "leaderbored", path: "/experiments/leaderbored" },
  { slug: "reflections", path: "/reflections" },
];

const failures = [];
let checks = 0;
function check(label, ok, detail = "") {
  checks += 1;
  if (!ok) failures.push(`${label}${detail ? ` — ${detail}` : ""}`);
}

// 1. Static CSS token check: every var(--token) in brand.css, site.ts & essay.ts must be defined
{
  const brandSrc = await readFile(new URL("../public/brand.css", import.meta.url), "utf8");
  const siteSrc = await readFile(new URL("../src/site.ts", import.meta.url), "utf8");
  const essaySrc = await readFile(new URL("../src/essay.ts", import.meta.url), "utf8");
  const combined = brandSrc + "\n" + siteSrc + "\n" + essaySrc;
  const defined = new Set([...combined.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
  const used = new Set([...combined.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)].map((m) => m[1]));
  const undefinedTokens = [...used].filter((t) => !defined.has(t));
  check(
    "CSS tokens: zero undefined var(--*)",
    undefinedTokens.length === 0,
    undefinedTokens.join(", "),
  );
}

// 1b. Public Ways of Seeing Canon contract endpoints & canonical plates
{
  const [designRes, cssRes] = await Promise.all([
    fetch(`${base}/design.md`),
    fetch(`${base}/brand.css`),
  ]);
  check("GET /design.md returns 200 text/markdown", designRes.status === 200 && (designRes.headers.get("content-type") || "").includes("text/markdown"));
  check("GET /brand.css returns 200 text/css", cssRes.status === 200 && (cssRes.headers.get("content-type") || "").includes("text/css"));
  for (const plate of ["the-stack.jpg", "the-stack-unstacked.jpg", "the-strip.jpg", "the-strip-animated.webp", "the-mask.jpg", "the-mask-animated.webp", "the-fan.jpg"]) {
    const r = await fetch(`${base}/plates/${plate}`);
    check(`GET /plates/${plate} returns 200 image`, r.status === 200 && (r.headers.get("content-type") || "").startsWith("image/"));
  }
}

const AUDIT_EXPR = `(() => {
  const vw = window.innerWidth;
  const sw = document.documentElement.scrollWidth;
  const header = document.querySelector("header.top");
  const headerHeight = header ? Math.round(header.getBoundingClientRect().height) : 0;

  const navItems = [...document.querySelectorAll("header nav a, header nav button")].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }).map((el) => {
    const r = el.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((x) => x.width > 0 && x.height > 0);
    return {
      text: (el.textContent || "").trim(),
      h: Math.round(r.height),
      lines: rects.length,
      clipped: r.right > vw + 1 || r.left < -1,
    };
  });

  const h1 = document.querySelector("h1");
  const h1Top = h1 ? Math.round(h1.getBoundingClientRect().top) : null;

  const htmlLens = document.documentElement.getAttribute("data-lens") || "human";
  const bodyLens = document.body.getAttribute("data-lens") || "human";
  const agentBtnPressed = document.querySelector('[data-lens-btn="agent"]')?.getAttribute("aria-pressed") === "true";

  // Light surface bleeds in agent lens
  const lightBleeds = [];
  if (htmlLens === "agent") {
    for (const el of document.querySelectorAll("main *, footer *")) {
      const s = getComputedStyle(el);
      const m = s.backgroundColor.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
      if (!m) continue;
      const alpha = m[4] === undefined ? 1 : parseFloat(m[4]);
      if (alpha < 0.2) continue;
      const lum = (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255;
      const r = el.getBoundingClientRect();
      const isLemon = +m[1] > 220 && +m[2] > 220 && +m[3] < 120;
      if (lum > 0.72 && !isLemon && r.width > 40 && r.height > 20 && !el.closest("svg") && el.tagName !== "MARK") {
        lightBleeds.push(el.tagName.toLowerCase() + "." + (typeof el.className === "string" ? el.className.slice(0, 30) : ""));
        if (lightBleeds.length >= 5) break;
      }
    }
  }

  // Double-stacked X-ray check above H1 in agent lens
  let doubleXray = false;
  if (htmlLens === "agent" && h1) {
    const xray = document.querySelector(".xray-banner");
    const h1Y = h1.getBoundingClientRect().top;
    const firstSection = document.querySelector("main > section[data-agent-spec], main > article[data-agent-spec], main > .experiment[data-agent-spec]");
    if (xray && firstSection) {
      const beforeStyle = getComputedStyle(firstSection, "::before");
      if (beforeStyle.display !== "none" && beforeStyle.content && beforeStyle.content !== "none") {
        const xr = xray.getBoundingClientRect();
        if (xr.height > 0 && firstSection.getBoundingClientRect().top < h1Y) doubleXray = true;
      }
    }
  }

  // Inline SVG text legibility floor on mobile
  const tinySvgTexts = [];
  if (vw <= 430) {
    for (const svg of document.querySelectorAll("main svg[viewBox]")) {
      const vb = svg.getAttribute("viewBox")?.trim().split(/\\s+/).map(Number);
      if (!vb || vb.length !== 4 || !vb[2]) continue;
      const inScroll = Boolean(svg.closest(".circuit-scroll")) || getComputedStyle(svg.parentElement).overflowX === "auto";
      const scale = svg.getBoundingClientRect().width / vb[2];
      for (const t of svg.querySelectorAll("text")) {
        const fs = parseFloat(getComputedStyle(t).fontSize) || 12;
        const eff = fs * scale;
        if (eff < 8.5 && !inScroll) {
          tinySvgTexts.push(Math.round(eff * 10) / 10);
          break;
        }
      }
    }
  }

  return {
    vw,
    sw,
    headerHeight,
    navItems,
    h1Top,
    htmlLens,
    bodyLens,
    agentBtnPressed,
    lightBleeds,
    doubleXray,
    tinySvgTexts,
  };
})()`;

const b = await browser();
try {
  for (const r of ROUTES) {
    const url = base + r.path;

    // Desktop 1280 Human
    await b.command("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await b.command("Page.navigate", { url });
    await b.until("document.readyState === 'complete'");
    await b.evaluate("document.fonts.ready.then(() => true)");
    await b.evaluate("if (window.__setLens) window.__setLens('human', false); else { document.documentElement.removeAttribute('data-lens'); document.body.removeAttribute('data-lens'); }");
    await new Promise((x) => setTimeout(x, 120));
    const dH = await b.evaluate(AUDIT_EXPR);
    await b.screenshot(`/tmp/jack-design-${r.slug}-desktop.png`);

    check(`${r.path} [1280 human]: zero horizontal overflow`, dH.sw <= dH.vw + 1, `sw=${dH.sw} vw=${dH.vw}`);
    check(`${r.path} [1280 human]: zero nav wrap/clip`, dH.navItems.every((n) => n.lines <= 1 && !n.clipped), JSON.stringify(dH.navItems.filter((n) => n.lines > 1 || n.clipped)));
    check(`${r.path} [1280 human]: header <= 72px`, dH.headerHeight <= 72, `${dH.headerHeight}px`);
    if (dH.h1Top !== null) check(`${r.path} [1280 human]: H1 above fold (<= 220px)`, dH.h1Top <= 220, `${dH.h1Top}px`);

    // Desktop 1280 Agent (for key routes)
    if (["home", "content-or-creator", "ai-smoothing", "field-lab", "reflections"].includes(r.slug)) {
      await b.evaluate("if (window.__setLens) window.__setLens('agent', false); else { document.documentElement.setAttribute('data-lens','agent'); document.body.setAttribute('data-lens','agent'); }");
      await new Promise((x) => setTimeout(x, 200));
      const dA = await b.evaluate(AUDIT_EXPR);
      await b.screenshot(`/tmp/jack-design-${r.slug}-agent.png`);
      check(`${r.path} [1280 agent]: lens state in sync`, dA.htmlLens === "agent" && dA.bodyLens === "agent");
      check(`${r.path} [1280 agent]: zero light-surface bleeds`, dA.lightBleeds.length === 0, dA.lightBleeds.join(", "));
      check(`${r.path} [1280 agent]: single X-ray bar above H1`, !dA.doubleXray);
      if (dA.h1Top !== null) check(`${r.path} [1280 agent]: H1 above fold (<= 220px)`, dA.h1Top <= 220, `${dA.h1Top}px`);
      await b.evaluate("if (window.__setLens) window.__setLens('human', false); else { document.documentElement.removeAttribute('data-lens'); document.body.removeAttribute('data-lens'); }");
      await new Promise((x) => setTimeout(x, 120));
    }

    // Tablet 768 Human
    await b.command("Emulation.setDeviceMetricsOverride", { width: 768, height: 1024, deviceScaleFactor: 1, mobile: false });
    await new Promise((x) => setTimeout(x, 120));
    const tH = await b.evaluate(AUDIT_EXPR);
    check(`${r.path} [768 tablet]: zero horizontal overflow`, tH.sw <= tH.vw + 1, `sw=${tH.sw} vw=${tH.vw}`);
    check(`${r.path} [768 tablet]: single-row header (<= 72px)`, tH.headerHeight <= 72, `${tH.headerHeight}px`);
    check(`${r.path} [768 tablet]: zero nav wrap/clip`, tH.navItems.every((n) => n.lines <= 1 && !n.clipped));

    // Mobile 393 Human
    await b.command("Emulation.setDeviceMetricsOverride", { width: 393, height: 852, deviceScaleFactor: 2, mobile: true });
    await new Promise((x) => setTimeout(x, 150));
    const mH = await b.evaluate(AUDIT_EXPR);
    await b.screenshot(`/tmp/jack-design-${r.slug}-mobile.png`);
    check(`${r.path} [393 mobile]: zero horizontal overflow`, mH.sw <= mH.vw + 1, `sw=${mH.sw} vw=${mH.vw}`);
    check(`${r.path} [393 mobile]: zero nav wrap/clip`, mH.navItems.every((n) => n.lines <= 1 && !n.clipped), JSON.stringify(mH.navItems.filter((n) => n.lines > 1 || n.clipped)));
    check(`${r.path} [393 mobile]: header <= 92px`, mH.headerHeight <= 92, `${mH.headerHeight}px`);
    check(`${r.path} [393 mobile]: header tap targets >= 32px`, mH.navItems.every((n) => n.h >= 32), JSON.stringify(mH.navItems.filter((n) => n.h < 32)));
    check(`${r.path} [393 mobile]: legible SVG text`, mH.tinySvgTexts.length === 0, `min=${mH.tinySvgTexts.join(",")}`);
    if (mH.h1Top !== null) check(`${r.path} [393 mobile]: H1 above fold (<= 220px)`, mH.h1Top <= 220, `${mH.h1Top}px`);

    // Mobile 393 Agent on home
    if (r.slug === "home") {
      await b.evaluate("if (window.__setLens) window.__setLens('agent', false); else { document.documentElement.setAttribute('data-lens','agent'); document.body.setAttribute('data-lens','agent'); }");
      await new Promise((x) => setTimeout(x, 180));
      const mA = await b.evaluate(AUDIT_EXPR);
      await b.screenshot(`/tmp/jack-design-${r.slug}-mobile-agent.png`);
      check(`${r.path} [393 mobile agent]: single X-ray bar above H1`, !mA.doubleXray);
      if (mA.h1Top !== null) check(`${r.path} [393 mobile agent]: H1 above fold (<= 270px)`, mA.h1Top <= 270, `${mA.h1Top}px`);
      await b.evaluate("if (window.__setLens) window.__setLens('human', false); else { document.documentElement.removeAttribute('data-lens'); document.body.removeAttribute('data-lens'); }");
    }
  }
} finally {
  await b.close();
}

if (failures.length) {
  console.error(`\nDesign lint FAILED (${failures.length} of ${checks} checks):`);
  for (const f of failures) console.error("  ✗", f);
  process.exit(1);
}
console.log(`Design lint PASSED (${checks} checks across ${ROUTES.length} routes at 1280px, 768px, 393px in human & agent lenses).`);
