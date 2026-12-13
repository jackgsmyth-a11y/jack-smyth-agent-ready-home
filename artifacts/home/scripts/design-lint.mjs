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
  { slug: "compression", path: "/compression" },
  { slug: "selection", path: "/selection" },
  { slug: "expansion", path: "/expansion" },
  { slug: "translation", path: "/translation" },
  { slug: "research", path: "/research" },
  { slug: "content-or-creator", path: "/content-or-creator" },
  { slug: "ai-smoothing", path: "/ai-smoothing" },
  { slug: "back-2-brand", path: "/back-2-brand" },
  { slug: "field-lab", path: "/experiments/field-lab" },
  { slug: "facts-with-flair", path: "/experiments/facts-with-flair" },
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

// 1b. Public Ways of Seeing Canon contract endpoints & canonical plates (legacy + new layered WebP)
{
  const [designRes, cssRes] = await Promise.all([
    fetch(`${base}/design.md`),
    fetch(`${base}/brand.css`),
  ]);
  check("GET /design.md returns 200 text/markdown", designRes.status === 200 && (designRes.headers.get("content-type") || "").includes("text/markdown"));
  check("GET /brand.css returns 200 text/css", cssRes.status === 200 && (cssRes.headers.get("content-type") || "").includes("text/css"));
  for (const plate of [
    "the-stack.jpg", "the-stack-unstacked.jpg", "the-strip.jpg", "the-strip-animated.webp", "the-mask.jpg", "the-mask-animated.webp", "the-fan.jpg",
    "fw-wine-clean.webp", "fw-wine-mark-1-sisters.webp", "fw-bag-closed.webp", "fw-bag-open-glove.webp", "fw-door-landing.webp", "fw-door-landing-mobile.webp", "fw-fan-leaves.webp", "fw-sisters-crop-clean.webp",
  ]) {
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

  // Retired public Agent Lens / X-Ray controls must be absent
  const legacyLensControls = [
    ...document.querySelectorAll('[data-lens-btn], [data-cmd-action="toggle-lens"], [data-open-agent-lens], .xray-banner'),
  ].length;

  // No floating fixed overlays (e.g. FAB or dev annotation button) encroaching on viewport content
  const fixedOverlays = [];
  for (const el of document.querySelectorAll("body *")) {
    if (el.tagName === "DIALOG" || el.classList.contains("sk")) continue;
    const s = getComputedStyle(el);
    if (s.position === "fixed" && s.display !== "none" && s.visibility !== "hidden" && parseFloat(s.opacity) > 0) {
      const r = el.getBoundingClientRect();
      if (r.width > 12 && r.height > 12) {
        fixedOverlays.push(el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (typeof el.className === "string" && el.className ? "." + el.className.slice(0, 24) : ""));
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
    legacyLensControls,
    fixedOverlays,
    tinySvgTexts,
  };
})()`;

const b = await browser();
try {
  for (const r of ROUTES) {
    const url = base + r.path;

    // Desktop 1280
    await b.command("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await b.command("Page.navigate", { url });
    await b.until("document.readyState === 'complete'");
    await b.evaluate("document.fonts.ready.then(() => true)");
    await new Promise((x) => setTimeout(x, 120));
    const dH = await b.evaluate(AUDIT_EXPR);
    await b.screenshot(`/tmp/jack-design-${r.slug}-desktop.png`);

    check(`${r.path} [1280]: zero horizontal overflow`, dH.sw <= dH.vw + 1, `sw=${dH.sw} vw=${dH.vw}`);
    check(`${r.path} [1280]: zero nav wrap/clip`, dH.navItems.every((n) => n.lines <= 1 && !n.clipped), JSON.stringify(dH.navItems.filter((n) => n.lines > 1 || n.clipped)));
    check(`${r.path} [1280]: header <= 72px`, dH.headerHeight <= 72, `${dH.headerHeight}px`);
    check(`${r.path} [1280]: zero public Agent Lens controls`, dH.legacyLensControls === 0, `found=${dH.legacyLensControls}`);
    check(`${r.path} [1280]: zero floating fixed overlays`, dH.fixedOverlays.length === 0, dH.fixedOverlays.join(", "));
    if (dH.h1Top !== null) check(`${r.path} [1280]: H1 above fold (<= 220px)`, dH.h1Top <= 220, `${dH.h1Top}px`);

    // Tablet 768
    await b.command("Emulation.setDeviceMetricsOverride", { width: 768, height: 1024, deviceScaleFactor: 1, mobile: false });
    await new Promise((x) => setTimeout(x, 120));
    const tH = await b.evaluate(AUDIT_EXPR);
    check(`${r.path} [768 tablet]: zero horizontal overflow`, tH.sw <= tH.vw + 1, `sw=${tH.sw} vw=${tH.vw}`);
    check(`${r.path} [768 tablet]: single-row header (<= 72px)`, tH.headerHeight <= 72, `${tH.headerHeight}px`);
    check(`${r.path} [768 tablet]: zero nav wrap/clip`, tH.navItems.every((n) => n.lines <= 1 && !n.clipped));

    // Mobile widths: 430, 393, 375, 320
    for (const mw of [430, 393, 375, 320]) {
      await b.command("Emulation.setDeviceMetricsOverride", { width: mw, height: 852, deviceScaleFactor: 2, mobile: true });
      await new Promise((x) => setTimeout(x, 120));
      const mH = await b.evaluate(AUDIT_EXPR);
      if (mw === 393) await b.screenshot(`/tmp/jack-design-${r.slug}-mobile.png`);
      check(`${r.path} [${mw} mobile]: zero horizontal overflow`, mH.sw <= mH.vw + 1, `sw=${mH.sw} vw=${mH.vw}`);
      check(`${r.path} [${mw} mobile]: zero floating fixed overlays`, mH.fixedOverlays.length === 0, mH.fixedOverlays.join(", "));
      if (mw === 393) {
        check(`${r.path} [393 mobile]: zero nav wrap/clip`, mH.navItems.every((n) => n.lines <= 1 && !n.clipped), JSON.stringify(mH.navItems.filter((n) => n.lines > 1 || n.clipped)));
        check(`${r.path} [393 mobile]: header <= 92px`, mH.headerHeight <= 92, `${mH.headerHeight}px`);
        check(`${r.path} [393 mobile]: header tap targets >= 32px`, mH.navItems.every((n) => n.h >= 32), JSON.stringify(mH.navItems.filter((n) => n.h < 32)));
        check(`${r.path} [393 mobile]: legible SVG text`, mH.tinySvgTexts.length === 0, `min=${mH.tinySvgTexts.join(",")}`);
        if (mH.h1Top !== null) check(`${r.path} [393 mobile]: H1 above fold (<= 220px)`, mH.h1Top <= 220, `${mH.h1Top}px`);
      }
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
console.log(`Design lint PASSED (${checks} checks across ${ROUTES.length} routes at 1280px, 768px, 430px, 393px, 375px, and 320px).`);
