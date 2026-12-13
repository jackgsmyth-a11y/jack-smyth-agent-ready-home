import { createHash } from "node:crypto";
import { SITE, SOURCES, WORKS, sourceRefs } from "./knowledge.js";
import { homeClientScript } from "./home-client.js";
import {
  DEFAULT_DEMO_BRAND,
  DEMO_BRAND_PILLS,
  buildSelfContainedBrief,
} from "./demo-config.js";
import {
  renderLabelReturn,
  renderPlateI,
  WINE_MARKS,
  renderPlateII,
  renderPlateIII,
  renderPlateIV,
} from "./plates.js";

const HOME_UI_VER = createHash("sha256").update(homeClientScript).digest("hex").slice(0, 8);

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export interface PageView {
  path: string;
  title: string;
  description: string;
  body: string;
  script?: string;
  agentSpec?: string;
  agentHref?: string;
  agentLinkLabel?: string;
}

const INQUIRY_PATHS = new Set(["/compression", "/selection", "/expansion", "/translation"]);

export function page(base: string, view?: PageView, nonce = "") {
  const currentPath = view?.path || "/";
  const pageUrl = `${base}${currentPath}`;
  const pageTitle = view?.title || "How machines see brands. · Jack Smyth";
  const pageDesc =
    view?.description ||
    "How machines see brands: four ways machines mediate a brand's relationship with people—Compression, Selection, Expansion and Translation. By Jack Smyth.";
  const ogImage = `${base}/og-image-v2.png`;
  const lastMod = "2026-12-13";
  const isFieldLab = !view || currentPath === "/experiments/field-lab";
  const isInteractiveApp = currentPath === "/experiments/facts-with-flair" || currentPath === "/experiments/leaderbored";
  const agentationEnabled = process.env.ENABLE_AGENTATION === "1";

  // Contextual "Try your brand" href on inquiry pages per Section 01 & 05
  const tryHref = INQUIRY_PATHS.has(currentPath) ? `/?lens=${currentPath.slice(1)}#mcp` : "/#mcp";

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${base}/#jack`,
        name: "Jack Smyth",
        url: base,
        jobTitle: "Country Lead: Australia",
        worksFor: { "@type": "Organization", name: "The Brandtech Group", url: "https://thebrandtechgroup.com" },
        sameAs: ["https://linkedin.com/in/jtsmyth"],
        knowsAbout: [
          "Generative engine marketing",
          "Brand-to-agent (B2A) marketing",
          "Share of Model",
          "Agentic AI",
          "Multimodal brand content",
          "YouTube AI citations",
        ],
        description: SITE.shortSummary,
      },
      { "@type": "WebSite", "@id": `${base}/#site`, url: base, name: "Jack Smyth", about: { "@id": `${base}/#jack` } },
      ...(!view
        ? [
            {
              "@type": "ProfilePage",
              "@id": `${base}/#profile-page`,
              url: `${base}/`,
              name: pageTitle,
              description: pageDesc,
              dateCreated: "2026-11-20",
              dateModified: lastMod,
              mainEntity: { "@id": `${base}/#jack` },
              isPartOf: { "@id": `${base}/#site` },
            },
            {
              "@type": "ImageObject",
              contentUrl: `${base}/plates/fw-wine-full.webp`,
              width: 1200,
              height: 900,
              name: "Plate I · The Stack — How to lose a vineyard",
              caption: "Unbranded dark glass wine bottle with a letterpress label and five removable ink marks.",
              creator: { "@id": `${base}/#jack` },
            },
            {
              "@type": "ImageObject",
              contentUrl: `${base}/plates/fw-bag-closed.webp`,
              width: 1200,
              height: 900,
              name: "Plate II · The Mask — Would you buy 'easy to use'?",
              caption: "Vermilion canvas overnight bag with brass ring zip and ski glove reveal.",
              creator: { "@id": `${base}/#jack` },
            },
            {
              "@type": "ImageObject",
              contentUrl: `${base}/plates/fw-door-landing.webp`,
              width: 1280,
              height: 720,
              name: "Plate III · The Strip — Is someone coming home?",
              caption: "The same vermilion bag on a pre-dawn apartment landing beside a warm threshold light.",
              creator: { "@id": `${base}/#jack` },
            },
            {
              "@type": "ImageObject",
              contentUrl: `${base}/plates/fw-fan-leaves.webp`,
              width: 1200,
              height: 900,
              name: "Plate IV · The Fan — Can you see a sound?",
              caption: "Three embossed cut-paper fan leaves carrying a silent confirmation rhythm.",
              creator: { "@id": `${base}/#jack` },
            },
          ]
        : []),
      ...(isFieldLab
        ? [
            {
              "@type": "Dataset",
              "@id": `${base}/experiments/field-lab#dataset`,
              name: "Agentic Field Lab — Open CMO Ad Experiments",
              description:
                "Pre-registered frontier protocols, bounded A$100 Google Ads trials, human approval gates, and published Bayesian verdicts.",
              url: `${base}/experiments/field-lab`,
              creator: { "@id": `${base}/#jack` },
              isAccessibleForFree: true,
            },
          ]
        : []),
      ...(view
        ? [
            {
              "@type": "WebPage",
              "@id": pageUrl,
              url: pageUrl,
              name: pageTitle,
              description: pageDesc,
              isPartOf: { "@id": `${base}/#site` },
              about: { "@id": `${base}/#jack` },
            },
            {
              "@type": "TechArticle",
              "@id": `${pageUrl}#article`,
              headline: pageTitle,
              description: pageDesc,
              url: pageUrl,
              image: ogImage,
              dateModified: lastMod,
              author: { "@id": `${base}/#jack` },
              publisher: { "@id": `${base}/#jack` },
              mainEntityOfPage: { "@id": pageUrl },
            },
            ...(isInteractiveApp
              ? [
                  {
                    "@type": "WebApplication",
                    "@id": `${pageUrl}#app`,
                    name: pageTitle,
                    description: pageDesc,
                    url: pageUrl,
                    applicationCategory: "BusinessApplication",
                    operatingSystem: "Web",
                    author: { "@id": `${base}/#jack` },
                  },
                ]
              : []),
            {
              "@type": "BreadcrumbList",
              "@id": `${pageUrl}#breadcrumb`,
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Jack Smyth", item: `${base}/` },
                { "@type": "ListItem", position: 2, name: pageTitle, item: pageUrl },
              ],
            },
          ]
        : []),
      ...WORKS.filter((w) => w.status === "documented" && w.url && (w.type === "writing" || w.type === "research")).map(
        (w) => {
          const primarySrc = sourceRefs(w.sources).find((s) => s.id !== "s-owner");
          return {
            "@type": "Article",
            headline: w.title,
            url: w.url!.startsWith("/") ? `${base}${w.url}` : w.url,
            ...(primarySrc?.publisher ? { publisher: { "@type": "Organization", name: primarySrc.publisher } } : {}),
            ...(primarySrc?.date ? { datePublished: primarySrc.date } : {}),
            ...(w.authors
              ? {
                  author: w.authors.map((name) =>
                    name === "Jack Smyth" ? { "@id": `${base}/#jack` } : { "@type": "Person", name },
                  ),
                }
              : {}),
          };
        },
      ),
    ],
  };

  const navLink = (href: string, label: string) => {
    const isCurrent = currentPath === href;
    return `<a href="${href}"${isCurrent ? ' aria-current="page" class="on"' : ""}>${label}</a>`;
  };

  const middleLinksHtml = [
    navLink("/compression", "Compression"),
    navLink("/selection", "Selection"),
    navLink("/expansion", "Expansion"),
    navLink("/translation", "Translation"),
  ].join("");

  const staticBrief = buildSelfContainedBrief("your brand", base);

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#F5F0E6">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(pageDesc)}">
<link rel="canonical" href="${esc(pageUrl)}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/spacegrotesk-0640890476.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/dmsans-9fea608a94.woff2" as="font" type="font/woff2" crossorigin>
<link rel="alternate" type="text/markdown" href="${esc(view?.agentHref || "/index.md")}"><link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt"><link rel="describedby" type="text/markdown" title="Ways of Seeing Design Contract" href="/design.md">
<meta property="og:type" content="${view ? "article" : "website"}"><meta property="og:site_name" content="Jack Smyth"><meta property="og:url" content="${esc(pageUrl)}">
<meta property="og:title" content="${esc(pageTitle)}"><meta property="og:description" content="${esc(pageDesc)}">
<meta property="og:image" content="${esc(ogImage)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="How machines see brands — Jack Smyth.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(pageTitle)}"><meta name="twitter:description" content="${esc(pageDesc)}"><meta name="twitter:image" content="${esc(ogImage)}"><meta name="twitter:image:alt" content="How machines see brands — Jack Smyth.">
<script nonce="${nonce}">
(function(){
  document.documentElement.classList.add('fw-js');
  if (location.pathname === '/' && location.hash) {
    var m = {'#studies':'/research#studies','#three-bets':'/research#three-bets','#f':'/research#f','#q':'/research#q','#answer':'/research#answer','#brxnd-exhibit':'/expansion#brxnd-exhibit','#species-pulse':'/reflections#pulse','#pulse-humans':'/reflections#pulse','#pulse-agents':'/reflections#pulse','#pulse-bar':'/reflections#pulse','#pulse-bots':'/reflections#pulse','#pulse-cwv':'/reflections#pulse'};
    var dest = m[location.hash];
    if (dest) {
      var parts = dest.split('#');
      location.replace(parts[0] + (location.search || '') + (parts[1] ? '#' + parts[1] : ''));
    }
  }
})();
</script>
<script nonce="${nonce}" type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="stylesheet" href="/brand.css">
<style nonce="${nonce}">
@font-face{font-family:"DM Sans";font-style:normal;font-weight:400 800;font-display:swap;src:url("/fonts/dmsans-9fea608a94.woff2") format("woff2")}
@font-face{font-family:"Space Grotesk";font-style:normal;font-weight:400 700;font-display:swap;src:url("/fonts/spacegrotesk-0640890476.woff2") format("woff2")}
@font-face{font-family:"DM Mono";font-style:normal;font-weight:400;font-display:swap;src:url("/fonts/dmmono-e1896b13b2.woff2") format("woff2")}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:88px}
body{margin:0;font:400 var(--text-body)/1.65 var(--sans);font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;overflow-wrap:break-word}
h1,h2,h3,h4{font-family:var(--display);font-weight:600}h1,h2,h3{text-wrap:balance}p{text-wrap:pretty}
:where(a,code){overflow-wrap:anywhere}
a{color:inherit;text-decoration-color:var(--vermilion);text-underline-offset:3px}a:hover{color:var(--vermilion)}
.sk{position:absolute;left:-999px}.sk:focus{left:12px;top:12px;background:var(--cobalt);color:#FDFBF7;padding:8px 12px;z-index:9}
header.top{position:sticky;top:0;z-index:5;background:rgba(245,240,230,.96);border-bottom:1px solid var(--line);backdrop-filter:blur(8px)}
nav.primary-nav{max-width:1180px;margin:auto;padding:10px 20px;display:flex;gap:10px 18px;align-items:center;flex-wrap:wrap;font:500 var(--text-sm) var(--sans)}
nav.primary-nav b{margin-right:auto;font:700 1.25rem var(--display);letter-spacing:-.04em}
nav.primary-nav a{text-decoration:none;color:var(--mut);transition:color 160ms var(--ease),border-color 160ms var(--ease);display:inline-flex;align-items:center;min-height:36px;padding:4px 0;white-space:nowrap;flex-shrink:0;overflow-wrap:normal}
nav.primary-nav a:hover,nav.primary-nav a.on{color:var(--fg)}
nav.primary-nav b a{color:var(--fg)}
nav.primary-nav b a[aria-current="page"]{border-bottom:2px solid var(--vermilion-plate)}
.nav-links-wide{display:flex;gap:20px;align-items:center}
.nav-links-wide a{border-bottom:2px solid transparent}
.nav-links-wide a.on{border-bottom-color:var(--vermilion-plate)}
.nav-ways{display:none}
.nav-ways summary{list-style:none;cursor:pointer;font:600 var(--text-sm) var(--sans);color:var(--fg);padding:5px 10px;border:1px solid var(--line);border-radius:2px;background:var(--surface);min-height:36px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.nav-ways summary::-webkit-details-marker{display:none}
.nav-ways summary::after{content:"▾";font-size:.75rem;color:var(--mut)}
.nav-ways[open] summary::after{content:"▴"}
.nav-ways-panel{display:flex;flex-wrap:wrap;gap:4px 16px;padding:10px 0 4px;border-top:1px solid var(--line);margin-top:8px;width:100%}
.nav-ways-panel a{border-bottom:2px solid transparent;min-height:44px}
.nav-ways-panel a.on{border-bottom-color:var(--vermilion-plate);color:var(--fg)}
nav.primary-nav a.nav-try{border:1px solid var(--fg);border-radius:2px;padding:4px 12px;font:600 0.875rem var(--sans);background:var(--surface);color:var(--fg)!important;min-height:36px}
nav.primary-nav a.nav-try:hover{background:var(--fg);color:var(--paper)!important}
.cmd-trigger{background:var(--surface)!important;color:var(--mut)!important;border:1px solid var(--line)!important;border-radius:2px!important;padding:5px 10px!important;font:600 0.8125rem var(--mono)!important;margin:0!important;line-height:1;min-block-size:34px;cursor:pointer}
.cmd-trigger:hover{color:var(--fg)!important;border-color:var(--fg)!important}
@media (max-width:860px){
  .nav-links-wide{display:none}
  .nav-ways{display:block;order:2}
  nav.primary-nav .nav-ways summary,nav.primary-nav a,nav.primary-nav a.nav-try{min-height:44px}
  nav.primary-nav{position:relative}
  nav.primary-nav:has(.nav-ways[open])::after{content:"";display:block;order:4;flex-basis:100%;height:98px}
  nav.primary-nav .nav-ways[open]{order:2}
  nav.primary-nav .nav-ways[open] .nav-ways-panel{position:absolute;bottom:4px;left:12px;width:calc(100% - 24px);background:var(--paper)}
  .nav-ways-panel{order:4;flex-basis:100%;display:grid;grid-template-columns:1fr 1fr;margin:0;gap:0 16px;padding:4px 0}
  nav.primary-nav .nav-ways-panel a{min-height:44px;border-bottom:1px solid var(--line)}
  nav.primary-nav .nav-ways-panel a.on{border-color:var(--vermilion-plate)}
  nav.primary-nav a.nav-try{order:3}
  nav.primary-nav{padding:8px 16px;gap:6px 10px}
  nav.primary-nav b{font-size:1.12rem}
  .cmd-trigger{display:none}
}
@media (max-width:480px){
  nav.primary-nav{padding:6px 12px;gap:4px 8px}
  nav.primary-nav b{font-size:1rem}
  nav.primary-nav a.nav-try{padding:4px 9px;font-size:0.8125rem;min-height:34px}
  .fw-essay .fw-open h1{font-size:clamp(2.35rem,11.75vw,3.6rem);margin-bottom:18px}
  .nav-ways summary{padding:4px 2px;font-size:0.8125rem;min-height:44px;border:0;background:transparent}
  nav.primary-nav a,nav.primary-nav a.nav-try{min-height:44px}
  nav.primary-nav a.nav-try{padding-inline:6px}
}
@media (max-width:365px){
  nav.primary-nav{padding:4px 8px;gap:5px}
  nav.primary-nav b{font-size:.93rem}
  nav.primary-nav a.nav-try,.nav-ways summary{font-size:.77rem}
  .nav-ways summary{gap:3px}
  nav.primary-nav a.nav-try{padding-inline:4px}
}
main{max-width:1180px;margin:auto;padding:0 20px}
.fw-essay{max-width:740px;margin:0 auto;padding:32px 0 72px}
.fw-open{padding-bottom:36px;border-bottom:1.5px solid var(--fg)}
.fw-open h1{font-size:clamp(2.45rem,8.9vw,5.25rem);line-height:.98;letter-spacing:-.045em;margin:0 0 24px;color:var(--fg)}
.fw-open p{font-size:1.12rem;line-height:1.68;color:var(--body-ink);margin:0 0 18px;max-width:60ch}
.fw-open .fw-byline a{display:inline-block}
.fw-open p.fw-hook{font-size:1.18rem;color:var(--fg);font-weight:500}
.fw-open .fw-byline{font:400 .84rem/1.55 var(--mono);color:var(--mut);margin:24px 0 0;padding-top:14px;border-top:1px solid var(--line);max-width:none}
.fw-ch{padding:44px 0;border-bottom:1px solid var(--line);scroll-margin-top:-24px}
.fw-ch-num{display:block;font:600 0.8125rem var(--mono);color:var(--vermilion);letter-spacing:.04em;margin-bottom:6px}
.fw-ch h2{font-size:clamp(1.65rem,3.6vw,2.35rem);line-height:1.1;letter-spacing:-.03em;margin:0 0 18px;color:var(--fg);scroll-margin-top:88px}
.fw-ch p{font-size:1.06rem;line-height:1.7;color:var(--body-ink);margin:0 0 18px;max-width:62ch}
.fw-ch p strong{color:var(--fg)}
.fw-ch blockquote{margin:24px 0;padding:16px 20px;border-left:3px solid var(--vermilion-plate);background:var(--plate);font-size:1.08rem;line-height:1.62;color:var(--fg)}
.fw-ch blockquote p{margin:0;color:var(--fg)}
.fw-onward{margin-top:20px;font-weight:600}
.fw-onward a{text-decoration:none;border-bottom:1.5px solid var(--vermilion-plate);padding-bottom:2px;color:var(--fg)}
.fw-onward a:hover{color:var(--vermilion)}
.fw-ch .fw-wager{font-family:var(--display);font-size:clamp(1.52rem,4.5vw,2.4rem);line-height:1.08;font-weight:700;color:var(--fg);letter-spacing:-.02em;margin:24px 0 18px}
.fw-close{padding:44px 0 36px;border-bottom:1.5px solid var(--fg);scroll-margin-top:84px}
.fw-close h2{font-size:clamp(1.65rem,3.6vw,2.4rem);line-height:1.12;letter-spacing:-.03em;margin:0 0 14px;color:var(--fg)}
.fw-close p{font-size:1.08rem;line-height:1.65;color:var(--body-ink);margin:0}
.fw-close a{font-weight:600;color:var(--fg)}
.fw-credit{margin-top:20px;font:400 var(--text-sm) var(--mono);color:var(--mut)}
.fw-moved-target{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.fw-moved-target:target{position:static;width:auto;height:auto;clip-path:none;white-space:normal;display:block;margin:12px 0;padding:10px 14px;border:1px solid var(--vermilion-plate);background:var(--surface);font:500 var(--text-sm) var(--sans)}
.sans,.tag,.wt,nav,.btn,button,small{font-family:var(--sans)}code,pre{font-family:var(--mono)}
.btn,button{background:var(--fg);color:var(--paper);border:1px solid var(--fg);border-radius:2px;padding:11px 17px;font-weight:600;font-size:var(--text-sm);cursor:pointer;transition:opacity 160ms var(--ease),background-color 160ms var(--ease),color 160ms var(--ease),border-color 160ms var(--ease)}
.btn:hover,button:hover{background:var(--vermilion);border-color:var(--vermilion);color:#FDFBF7}
.btn.ghost,button.secondary{background:transparent;color:var(--fg);border:1px solid var(--fg)}
.btn.ghost:hover,button.secondary:hover{background:var(--plate);color:var(--fg);border-color:var(--fg)}
.btn.primary{background:var(--fg);color:var(--paper);text-decoration:none;display:inline-flex;align-items:center}
#mcp{padding:44px 0 28px;scroll-margin-top:84px}
#mcp h2{font-size:clamp(1.5rem,3vw,2rem);margin:0 0 8px;letter-spacing:-.03em}
#mcp .mcp-intro{color:var(--body-ink);margin:0 0 18px;max-width:60ch}
.mcp-console{border:1px solid var(--fg);border-radius:2px;background:var(--surface);padding:20px;margin:14px 0 18px}
.mcp-lens-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px;margin-bottom:14px;background:var(--plate);border-left:3px solid var(--vermilion-plate);font:500 var(--text-sm) var(--sans)}
.mcp-lens-bar[hidden]{display:none!important}
.mcp-brand-form{display:flex;flex-direction:column;gap:12px}
.mcp-field{display:flex;flex-direction:column;gap:4px}
.mcp-field-label{font:600 var(--text-sm) var(--sans);color:var(--fg)}
.mcp-brand-input,.mcp-challenge-input{flex:none;width:100%;background:var(--bg);color:var(--fg);border:1px solid var(--mut);border-radius:2px;padding:11px 12px;font:400 var(--text-body) var(--sans);min-height:44px}
.mcp-example-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:2px}
.mcp-example-pills{display:inline-flex;flex-wrap:wrap;gap:6px}
.mcp-example-pills[hidden]{display:none!important}
.mcp-pill{background:var(--plate)!important;color:var(--fg)!important;border:1px solid var(--line)!important;padding:6px 11px!important;font:500 var(--text-sm) var(--sans)!important;min-height:36px}
.mcp-pill[aria-pressed=true]{background:var(--fg)!important;color:var(--paper)!important;border-color:var(--fg)!important}
.mcp-launch-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:8px}
.mcp-launch-row a.btn{text-decoration:none;display:inline-flex;align-items:center;min-height:44px}
.mcp-launch-footnote{font:400 var(--text-sm)/1.5 var(--sans);color:var(--mut);margin:12px 0 0}
.mcp-copy-drawer{margin-top:16px;border-top:1px solid var(--line);padding-top:6px}
.mcp-copy-drawer>summary{font:600 var(--text-sm) var(--sans);color:var(--fg);padding:10px 0;cursor:pointer}
.mcp-copy-drawer-body{display:flex;flex-direction:column;gap:14px;padding:8px 0 4px}
.mcp-copy-actions{display:flex;flex-wrap:wrap;gap:8px}
.mcp-copy-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.mcp-console-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}
.mcp-console-badge{font:500 var(--text-sm) var(--mono);color:var(--cobalt)}
.mcp-console-meta{font:400 var(--text-sm) var(--mono);color:var(--mut);margin-bottom:8px}
.mcp-console-btns{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:2px;padding:3px;background:var(--plate);gap:3px;margin-bottom:10px}
.mcp-console-btns button{background:transparent!important;color:var(--mut)!important;border:0!important;padding:7px 12px!important;font:500 var(--text-sm) var(--mono)!important;min-block-size:36px}
.mcp-console-btns button[aria-pressed=true]{background:var(--fg)!important;color:var(--paper)!important}
pre{background:var(--plate);border:1px solid var(--line);border-radius:2px;padding:14px;overflow:auto;font-size:var(--text-sm);line-height:1.55;margin:8px 0;color:var(--fg);max-height:260px}
code{background:var(--plate);padding:2px 6px;border-radius:2px;font-size:.9em}pre code{background:none;padding:0}
.fw-sources{margin-top:18px;border-top:1px solid var(--line);padding-top:4px}
.fw-sources>summary{font:600 var(--text-sm) var(--mono);color:var(--mut);padding:10px 0;cursor:pointer}
.fw-sources ul{margin:8px 0 0;padding-left:18px;list-style:disc;font:400 var(--text-sm)/1.6 var(--sans);color:var(--body-ink)}
.fw-sources li{margin-bottom:6px}
.ask{margin:24px 0;border:1px solid var(--line);border-left:3px solid var(--cobalt);border-radius:2px;padding:18px;background:var(--plate)}
.ask h2{margin:0 0 6px;font-size:var(--text-body);font-weight:700}.ask p{margin:0 0 12px;color:var(--body-ink);max-width:65ch}
.ask form{display:flex;gap:10px;flex-wrap:wrap}
.ask input{flex:1 1 260px;min-width:0;background:var(--surface);color:var(--fg);border:1px solid var(--mut);border-radius:2px;padding:11px 14px;font:400 var(--text-body) var(--sans)}
#answer{margin-top:14px;display:none}#answer .hit{border-top:1px solid var(--line);padding:10px 0}#answer small{color:var(--mut);font-size:var(--text-sm)}
dialog.cmd-palette{padding:0;border:1.5px solid var(--fg);border-radius:2px;background:var(--surface);color:var(--fg);width:min(560px,calc(100vw - 32px));max-height:min(78vh,560px);box-shadow:0 24px 64px rgba(0,0,0,.22)}
dialog.cmd-palette::backdrop{background:rgba(22,21,19,.56);backdrop-filter:blur(3px)}
dialog.cmd-palette[open]{display:flex;flex-direction:column}
.cmd-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line)}
.cmd-head h2{margin:0;font:600 var(--text-sm) var(--sans);color:var(--mut)}
.cmd-head form{margin:0}.cmd-head button{background:transparent!important;color:var(--mut)!important;border:1px solid var(--line)!important;padding:4px 10px!important;font:500 var(--text-sm) var(--sans)!important;margin:0!important;min-block-size:28px}
.cmd-search-wrap{padding:12px 16px;border-bottom:1px solid var(--line)}
.cmd-search-wrap input{width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:2px;background:var(--bg);color:var(--fg);font:400 var(--text-body) var(--sans)}
.cmd-list{overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:4px}
.cmd-item{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;text-align:left;text-decoration:none;padding:10px 12px;border-radius:2px;border:1px solid transparent;background:transparent!important;color:var(--fg)!important;font:500 var(--text-sm) var(--sans);cursor:pointer;margin:0!important;min-block-size:40px}
.cmd-item:hover,.cmd-item:focus-visible{background:var(--plate)!important;border-color:var(--fg)!important;outline:none}
.cmd-item code{font:500 var(--text-sm) var(--mono);color:var(--mut);background:var(--plate);padding:2px 7px;border-radius:2px;white-space:nowrap}
.cmd-item[hidden]{display:none!important}
.crumb{font:500 var(--text-sm) var(--mono);display:flex;gap:8px;color:var(--mut);margin-bottom:20px;flex-wrap:wrap}.crumb a{text-decoration:none}
.experiment{--tone:var(--b1);padding:28px 0 64px}.experiment[data-experiment=leaderbored]{--tone:var(--b3)}.experiment[data-experiment=field-lab]{--tone:var(--b2)}
.experiment h1{font-size:clamp(2.1rem,5vw,3.4rem);line-height:1.05;letter-spacing:-.04em;max-width:18ch;margin:8px 0 16px}.experiment .deck{color:var(--body-ink);font-size:1.05rem;max-width:58ch}
.experiment h2{font-size:clamp(1.4rem,2.8vw,2rem);line-height:1.15;letter-spacing:-.025em;margin:0 0 12px}.experiment h3{font-size:var(--text-body);font-weight:600;line-height:1.3;margin:0 0 10px}
.experiment section{scroll-margin-top:100px;margin-top:36px}
.experiment .surface{border:1px solid var(--line);background:var(--surface);border-radius:2px;padding:20px;min-width:0}
.experiment .split{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:18px 0}
.experiment .source-copy{white-space:pre-line;color:var(--body-ink);font-size:var(--text-body)}.experiment .reframed{font-size:var(--text-body);line-height:1.7}.experiment mark{background:var(--vermilion-wash);color:var(--fg);border-bottom:1.5px solid var(--vermilion-plate)}
.experiment .quiet,.experiment .fine,.experiment .muted{font:400 var(--text-sm)/1.6 var(--sans);color:var(--mut)}
.experiment .picker{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:2px;padding:3px;background:var(--plate);gap:3px;margin:16px 0}
.experiment .picker button,.experiment .picker a{display:inline-flex;align-items:center;text-decoration:none;background:transparent;border:0;color:var(--mut);padding:8px 13px;border-radius:2px;font:600 var(--text-sm) var(--sans);min-height:38px}
.experiment .picker button[aria-pressed=true],.experiment .picker a[aria-current=true]{background:var(--fg);color:var(--paper)}
.experiment label.field{display:block;font:600 var(--text-sm) var(--sans);margin:14px 0 6px}
.experiment input:not([type=checkbox]),.experiment textarea,.experiment select{width:100%;background:var(--surface);border:1px solid var(--mut);color:var(--fg);padding:11px 12px;border-radius:2px;font:400 var(--text-body) var(--sans);min-width:0}
.experiment textarea{min-height:120px;resize:vertical}
.experiment .actions{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.experiment .notice{font:400 var(--text-sm)/1.6 var(--sans);padding:12px 16px;border:1px solid var(--line);border-left:3px solid var(--tone);border-radius:2px;margin:14px 0;background:var(--plate)}.experiment .notice.error{border-left-color:var(--vermilion-plate)}
.experiment .facts{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}.experiment .facts span{font:500 var(--text-sm) var(--mono);color:var(--mut)}
.experiment .reasons{list-style:none;padding:0;margin:0}.experiment .reasons li{padding:10px 0;border-top:1px solid var(--line);font-size:var(--text-body)}
.experiment .next{margin-top:44px;border-top:1px solid var(--line);padding:20px 0;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
.experiment .theme{border-top:1px solid var(--line);padding:14px 0}.experiment .theme strong{display:block}.experiment .theme p{margin:4px 0;color:var(--body-ink);font-size:var(--text-sm)}
.experiment .check{display:flex;gap:10px;font-size:var(--text-sm);margin:14px 0}.experiment .check input{width:20px;height:20px;flex:0 0 20px;accent-color:var(--vermilion-plate)}
.experiment [hidden]{display:none!important}
.table-wrap{overflow-x:auto;margin:14px 0;width:100%}
.tracker-table{width:100%;border-collapse:collapse;font:400 var(--text-sm) var(--sans)}
.tracker-table th,.tracker-table td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;font-variant-numeric:tabular-nums}
.tracker-table thead th{font:600 var(--text-sm) var(--mono);color:var(--mut);background:var(--plate)}
.gb-panel[hidden],.swarm-pane[hidden]{display:none!important}
.seg-tabs{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:2px;padding:3px;background:var(--plate);gap:3px}
.seg-tabs button{background:transparent!important;color:var(--mut)!important;border:0!important;padding:7px 12px!important;font:600 var(--text-sm) var(--sans)!important;min-height:36px}
.seg-tabs button[aria-pressed=true]{background:var(--fg)!important;color:var(--paper)!important}
footer{border-top:1.5px solid var(--fg);padding:32px 20px 64px;max-width:1180px;margin:auto;color:var(--mut);font-size:var(--text-sm)}
footer p{margin:0 0 10px;line-height:1.65}
footer a{color:var(--fg);text-decoration:none;border-bottom:1px solid var(--line)}
footer a:hover{border-bottom-color:var(--vermilion)}
.copy{margin-left:6px;padding:6px 12px;font-size:var(--text-sm)}
@media (max-width:820px){.experiment .split{grid-template-columns:1fr}.fw-essay{padding:22px 0 56px}}
@media (pointer:coarse){.btn,button,.mcp-pill,.experiment .picker a,.experiment .picker button{min-block-size:44px}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
</style></head>
<body>
<a class="sk" href="#main">Skip to content</a>
<header class="top">
  <nav class="primary-nav" aria-label="Primary">
    <b><a href="/"${!view ? ' aria-current="page"' : ""}>Jack Smyth</a></b>
    <div class="nav-links-wide">${middleLinksHtml}</div>
    <button type="button" class="cmd-trigger" id="cmd-open" aria-label="Open quick navigation">Jump</button>
    <a class="nav-try" href="${esc(tryHref)}">Try your brand</a>
    <details class="nav-ways">
      <summary>Ways of seeing</summary>
      <div class="nav-ways-panel">${middleLinksHtml}</div>
    </details>
  </nav>
</header>
<main id="main" tabindex="-1">
${
  view
    ? view.body
    : `<article class="fw-essay" data-agent-spec="ENTITY: schema.org/Person + 4 permanent inquiries · DISCOVERY: /llms.txt · /index.md · /research.md · /mcp">
<section class="fw-open">
  <h1>How machines see brands.</h1>
  <nav class="fw-proof" aria-label="Jump to an interactive plate">
    <a href="#differentiation" aria-label="I · Compression — What survives?">
      <span class="fw-proof-wine"><img src="/plates/fw-wine-clean.webp" alt="">${WINE_MARKS.map(m => `<img src="${m.file}" alt="" data-proof-mark="${m.step}">`).join("")}</span>
      <small aria-hidden="true">I</small>
    </a>
    <a href="#research" aria-label="II · Selection — Who gets to describe you?">
      <span class="fw-proof-zip"><img src="/plates/fw-bag-closed.webp" alt=""><img src="/plates/fw-bag-open-glove.webp" alt="" data-proof-zip></span>
      <small aria-hidden="true">II</small>
    </a>
    <a href="#multimodality" aria-label="III · Expansion — What did I leave out?">
      <span class="fw-proof-door"><img src="/plates/fw-door-landing-mobile.webp" alt=""></span>
      <small aria-hidden="true">III</small>
    </a>
    <a href="#anticipation" aria-label="IV · Translation — Can you see a sound?">
      <span class="fw-proof-fan"><img src="/plates/fw-fan-leaves.webp" alt=""></span>
      <small aria-hidden="true">IV</small>
    </a>
  </nav>
  <p class="fw-hook">The bit of John Berger’s <em>Ways of Seeing</em> I keep coming back to is the music.</p>
  <p>In 1972, Berger showed us how to change a Caravaggio. He changed the soundtrack. Italian opera, then a religious chorale.</p>
  <p>In 2025 I called AI agents the most important audience you’ll never meet. I’ve changed my mind. The audience is still human. The medium now has ways of seeing of its own.</p>
  <p>How much of your brand have you ever put into words?</p>
  <p class="fw-byline">Jack Smyth · Country Lead, Australia · <a href="https://thebrandtechgroup.com" rel="noopener">The Brandtech Group</a></p>
</section>

<section class="fw-ch" id="differentiation" data-bet="differentiation">
  <span class="fw-ch-num">I · Compression</span>
  <h2 id="compression">What survives?</h2>
  <p>We took the 15 most distinctive words from each of 33 brands’ websites. Across 1,369 AI answers to category questions, 72% of those words never appeared.</p>
  ${renderPlateI("home")}
  <p>I can count the missing words. I can’t tell you how much of the brand went with them.</p>
  <p>What if a machine got every fact right and left out the one thing I’d recognise you by?</p>
  <p class="fw-onward"><a href="/compression">Where rivals grew further apart →</a></p>
</section>

<section class="fw-ch" id="research">
  <span class="fw-ch-num">II · Selection</span>
  <h2 id="selection">Who gets to describe you?</h2>
  <p>The most useful thing a brand can say is something worth having someone else say.</p>
  <p>You can write “easy to use” on a swing tag. I’d rather watch someone open the zip in ski gloves.</p>
  ${renderPlateII("home")}
  <p>Just eight of the 412 YouTube videos AI cited in our study came from official brand channels. Perhaps there were simply more independent reviews to choose from.</p>
  <p class="fw-onward"><a href="/selection">Same creator, different video →</a></p>
  <a id="studies" class="fw-moved-target" href="/research#studies">Studies moved to the Evidence index →</a>
</section>

<section class="fw-ch" id="multimodality" data-bet="multimodality">
  <span class="fw-ch-num">III · Expansion</span>
  <h2 id="expansion">What did I leave out?</h2>
  ${renderPlateIII("home")}
  <p>Berger had a Caravaggio. I’ve got a bag on a landing.</p>
  <p>Did you change your mind about who’s on the other side?</p>
  <p>Gemini picked out a chart in my eleven-minute talk that I’d neglected to mention in the eleven-word description. Hardly a fair fight.</p>
  <p>Give it the transcript, the titles and every word on screen. What would it still need eyes and ears for?</p>
  <p class="fw-onward"><a href="/expansion">What did Gemini pick up? →</a></p>
  <a id="brxnd-exhibit" class="fw-moved-target" href="/expansion#brxnd-exhibit">The BRXND talk annotation moved to Expansion →</a>
</section>

<section class="fw-ch" id="anticipation" data-bet="anticipation">
  <span class="fw-ch-num">IV · Translation</span>
  <h2 id="translation">Can you see a sound?</h2>
  <p>There’s a small problem with my bank’s sonic identity.</p>
  <p>My phone’s on silent.</p>
  ${renderPlateIV("home")}
  <blockquote><p>Take the three notes a bank plays when a payment clears. Use their rhythm to animate the tick on my screen.</p></blockquote>
  <p>Would I recognise my bank by the way a tick moves?</p>
  <p>That’s what excites me about multimodal branding. A composer could be writing the brief for an interface nobody’s invented yet.</p>
  <p class="fw-wager">Every asset is a brief.</p>
  ${renderLabelReturn("home")}
  <p class="fw-onward"><a href="/translation">Would a different rhythm do just as well? →</a></p>
</section>

<section class="fw-close" id="work-with-me">
  <h2 id="monday-title">What are your brand assets communicating <em>to and through</em> machines?</h2>
  <p>Pick one you’d hate to lose. <a href="https://linkedin.com/in/jtsmyth" target="_blank" rel="noopener">Write to me ↗</a></p>
</section>

<section id="mcp" data-agent-spec="TRANSPORT: Streamable HTTP · AUTH: none (read-only) · TOOLS: 8 (including see_your_brand)">
  <h2>Try your brand</h2>
  <p class="mcp-intro">Bring a public asset. Leave with one change to try, one question you missed and one way to prove yourself wrong.</p>

  <div class="mcp-console">
    <div id="mcp-lens-bar" class="mcp-lens-bar" hidden>
      <span id="mcp-lens-text"></span>
      <button type="button" class="fw-chip" id="mcp-lens-clear">Clear</button>
    </div>

    <form class="mcp-brand-form fw-js-only" id="mcp-brand-form" novalidate>
      <div class="mcp-field">
        <label class="mcp-field-label" for="mcp-brand-input">Brand</label>
        <input id="mcp-brand-input" class="mcp-brand-input" type="text" value="" placeholder="Enter a brand name" autocomplete="off" minlength="2" maxlength="120" required>
      </div>
      <div class="mcp-field">
        <label class="mcp-field-label" for="mcp-challenge">Public asset URL or question (optional)</label>
        <input id="mcp-challenge" class="mcp-challenge-input" type="text" value="" placeholder="Paste a public product page, ad link, or question" autocomplete="off" maxlength="600">
      </div>
      <div class="mcp-example-row">
        <button type="button" class="fw-chip" id="mcp-example-toggle" aria-expanded="false" aria-controls="mcp-example-pills">Try an example</button>
        <div id="mcp-example-pills" class="mcp-example-pills" role="group" aria-label="Example brands" hidden>
          ${DEMO_BRAND_PILLS.map((pill) => `<button type="button" class="mcp-pill" data-brand-pill="${esc(pill)}" aria-pressed="false">${esc(pill)}</button>`).join("")}
        </div>
      </div>
      <div class="mcp-launch-row">
        <button type="submit" class="btn" id="mcp-copy-brief">Copy brief</button>
        <a class="btn ghost" id="mcp-open-claude" href="https://claude.ai/new" target="_blank" rel="noopener">Open in Claude ↗</a>
        <a class="btn ghost" id="mcp-open-chatgpt" href="https://chatgpt.com/" target="_blank" rel="noopener">Open in ChatGPT ↗</a>
      </div>
      <p class="mcp-launch-footnote" id="mcp-prompt-status" aria-live="polite">These links share your prompt with your assistant. They don’t connect MCP or run an audit.</p>
    </form>

    <noscript>
      <div class="fw-noscript">
        <p>Copy the brief below into any assistant along with your brand name and public asset URL:</p>
        <pre tabindex="0"><code>${esc(staticBrief)}</code></pre>
      </div>
    </noscript>

    <details class="mcp-copy-drawer">
      <summary>Copy with sources, connect MCP or inspect</summary>
      <div class="mcp-copy-drawer-body">
        <div class="mcp-copy-actions fw-js-only">
          <button type="button" class="btn ghost" id="mcp-copy-nomcp">Copy with sources</button>
          <button type="button" class="btn ghost" id="mcp-copy-prompt">Copy for connected assistant</button>
        </div>
        <pre tabindex="0" aria-label="Prompt preview"><code id="mcp-prompt-preview">${esc(staticBrief)}</code></pre>
        <div class="mcp-copy-row">
          <code id="mcpurl">${esc(base)}/mcp</code>
          <button class="btn ghost copy fw-js-only" data-copy="MCP_URL" type="button">Copy MCP URL</button>
        </div>
        <div class="mcp-dev-console fw-js-only">
          <div class="mcp-console-top">
            <strong>Live JSON-RPC inspector</strong>
            <span class="mcp-console-badge" id="mcp-console-badge">Ready · Streamable HTTP</span>
          </div>
          <div class="mcp-console-btns" role="group" aria-label="Developer tool presets">
            <button type="button" data-mcp-demo="brand" aria-pressed="false">see_your_brand("${esc(DEFAULT_DEMO_BRAND)}")</button>
            <button type="button" data-mcp-demo="profile" aria-pressed="false">get_profile()</button>
            <button type="button" data-mcp-demo="strategy" aria-pressed="false">apply_strategy()</button>
            <button type="button" data-mcp-demo="youtube" aria-pressed="false">search("YouTube")</button>
          </div>
          <div class="mcp-console-meta" id="mcp-console-meta">Click a preset to call <code>/mcp</code> live.</div>
          <pre tabindex="0" aria-label="Live MCP JSON response"><code id="mcp-console-out">// Live JSON-RPC payload appears here.</code></pre>
        </div>
        <p class="quiet" id="webmcp-state" role="status">Read-only identity MCP at <code>/mcp</code>. Transactional tools stay separate: <a href="/experiments/field-lab">Living Lab</a> · <a href="/experiments/leaderbored">Leaderbored</a>.</p>
      </div>
    </details>
  </div>

  <p class="fw-credit">Research with Brandtech’s Share of Model. Plates by Jack and Neon.</p>

  <details class="fw-sources" id="sources">
    <summary>Sources &amp; notes</summary>
    <ul>
      <li><strong>John Berger (1972):</strong> <em>Ways of Seeing</em>, Episode 1 (BBC) — Caravaggio soundtrack demonstration (<a href="https://www.scribd.com/document/1035215124/Default-John-Berger-Ways-of-Seeing-Episode-1" target="_blank" rel="noopener">transcript ↗</a>).</li>
      <li><strong>2025 position (<code>w-b2a</code>):</strong> Jack Smyth, <em>The B2A revolution: why your brand must win over AI agents</em>, The Drum, June 2025 (<a href="https://www.thedrum.com/open-mic/the-b2a-revolution-why-your-brand-must-win-over-ai-agents" target="_blank" rel="noopener">article ↗</a> · <a href="/research#three-bets">earlier work</a>).</li>
      <li><strong>Compression (<code>ev-smoothing-vocab</code>):</strong> 33 websites, 10 categories, 1,369 AI answers (<a href="/research#ev-smoothing-vocab">evidence record</a> · <a href="/ai-smoothing">The AI Smoothing Test</a> · <a href="/compression">Compression</a>).</li>
      <li><strong>Selection (<code>ev-selection-creator-share</code>):</strong> 767 audited YouTube videos across 7 brands, 412 AI-cited: 396 independent creators, 8 brand channels, 8 retailers/publishers (<a href="/research#ev-selection-creator-share">evidence record</a> · <a href="/back-2-brand">Back 2 Brand</a> · <a href="/selection">Selection</a>).</li>
      <li><strong>Expansion (<code>w-brxnd-talk</code>):</strong> BRXND LA 2025 talk at <a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=361s" target="_blank" rel="noopener">06:01 (361s) ↗</a> (<a href="/expansion#brxnd-exhibit">annotations</a> · <a href="/research#ev-expansion-brxnd-video">evidence record</a>).</li>
    </ul>
  </details>
  <a id="three-bets" class="fw-moved-target" href="/research#three-bets">Earlier work moved to the Evidence index →</a>
  <a id="f" class="fw-moved-target" href="/research#f">Search moved to the Evidence index →</a>
  <a id="q" class="fw-moved-target" href="/research#q">Search moved to the Evidence index →</a>
  <a id="answer" class="fw-moved-target" href="/research#answer">Search moved to the Evidence index →</a>
  <a id="species-pulse" class="fw-moved-target" href="/reflections#pulse">Site telemetry moved to How this site checks itself →</a>
</section>
</article>`
}
</main>
<footer>
  <p>
    <a href="/research">Evidence index</a> ·
    <a href="/experiments/field-lab">Currently testing</a> ·
    <a href="/research#three-bets">Earlier work</a> ·
    <a href="/reflections">How this site checks itself</a> ·
    <a href="/agents.md">For assistants</a> ·
    <a href="/privacy">Privacy</a>
  </p>
  <p>Jack Smyth · Country Lead, Australia, <a href="https://thebrandtechgroup.com" rel="noopener">The Brandtech Group</a> · <a href="https://linkedin.com/in/jtsmyth" rel="noopener">LinkedIn ↗</a> · 16 evidence records across ${SOURCES.length - 1} sources (<a href="/knowledge.json">JSON</a> · <a href="/llms.txt">llms.txt</a>).</p>
</footer>
<script nonce="${nonce}">
const f=document.getElementById('f'),a=document.getElementById('answer');
async function rpc(method,params){const r=await fetch('/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});const t=await r.text();const line=t.split('\\n').find(l=>l.startsWith('data:'));return JSON.parse(line?line.slice(5):t)}
async function runSearch(){if(!a||!f)return;a.style.display='block';a.textContent='Searching…';
try{const r=await rpc('tools/call',{name:'search',arguments:{query:f.q.value,limit:6}});const d=JSON.parse(r.result.content[0].text);
if(!d.results.length){a.textContent='No matches. Try broader terms.';return d}
a.innerHTML=d.results.map(h=>{const i=h.item;const t=h.type==='source'?i.title:h.type==='work'?i.title+' — '+i.summary:h.type==='evidence'?i.metric+': '+i.value+' — '+i.statement:h.type==='hypothesis'||h.type==='worldview'?i.title+' — '+i.statement:h.type==='lens'?i.title+' ('+i.plate+'): '+i.question+' — '+i.summary:h.type==='lens_counterargument'?i.lens+': '+i.strongest_counterargument:(i.text||'');const badge=i.epistemic_status||i.label||'';const s=(i.sources||[]).filter(x=>x.url&&!x.url.startsWith('about:')).map(x=>'<a href="'+x.url+'" rel="noopener">'+(x.publisher||x.title)+'</a>').join(' · ')||(i.source_url?'<a href="'+i.source_url+'" rel="noopener">source</a>':h.type==='source'?'<a href="'+i.url+'" rel="noopener">open</a>':'');
return '<div class="hit"><small>'+h.type+(badge?' · '+badge:'')+'</small><div>'+t.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'})[c])+'</div><small>'+s+'</small></div>'}).join('');return d}catch(err){a.textContent='Search failed.';return {error:'Search failed'}}}
if(f&&f.tagName==='FORM')f.addEventListener('submit',e=>{e.preventDefault();const result=runSearch();if(e.agentInvoked&&typeof e.respondWith==='function')e.respondWith(result)});
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.origin+'/mcp');b.textContent='Copied';}catch{b.textContent='Select endpoint to copy';}setTimeout(()=>b.textContent='Copy MCP URL',1800)}));
</script>
<dialog id="cmd-palette" class="cmd-palette" closedby="any" aria-labelledby="cmd-title">
  <div class="cmd-head">
    <h2 id="cmd-title">Quick Navigation</h2>
    <form method="dialog"><button type="submit" value="close">Close</button></form>
  </div>
  <div class="cmd-search-wrap">
    <label class="sk" for="cmd-filter">Filter commands</label>
    <input id="cmd-filter" type="search" placeholder="Jump to a way of seeing, study, or endpoint…" autocomplete="off" autofocus>
  </div>
  <div class="cmd-list">
    <a class="cmd-item" data-cmd-item data-cmd-aliases="essay home how machines see brands" href="/"><span>How machines see brands (Essay)</span><code>/</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="compression smoothing wine label stack differentiation" href="/compression"><span>I · Compression</span><code>/compression</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="selection creators bag glove mask" href="/selection"><span>II · Selection</span><code>/selection</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="expansion multimodal audio door strip brxnd" href="/expansion"><span>III · Expansion</span><code>/expansion</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="translation tick sound rhythm fan anticipation" href="/translation"><span>IV · Translation</span><code>/translation</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="studies research catalogue evidence archive" href="/research"><span>Evidence index</span><code>/research</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="lab living lab field lab experiments testing" href="/experiments/field-lab"><span>Currently testing (Living Lab)</span><code>/experiments/field-lab</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="the ai smoothing test study" href="/ai-smoothing"><span>The AI Smoothing Test</span><code>/ai-smoothing</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="content or creator study youtube" href="/content-or-creator"><span>Content or creator?</span><code>/content-or-creator</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="b2a is really back 2 brand study" href="/back-2-brand"><span>B2A is really Back 2 Brand</span><code>/back-2-brand</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="facts with flair flint rewrite" href="/experiments/facts-with-flair"><span>Facts with Flair</span><code>/experiments/facts-with-flair</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="leaderbored themes ideas" href="/experiments/leaderbored"><span>Leaderbored</span><code>/experiments/leaderbored</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="reflections telemetry pulse checks" href="/reflections"><span>How this site checks itself</span><code>/reflections</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="try your brand bring a question companion mcp" href="/#mcp"><span>Try your brand</span><code>/#mcp</code></a>
    <button type="button" class="cmd-item" data-cmd-item data-cmd-aliases="mcp url endpoint" data-cmd-action="copy-mcp"><span>Copy MCP URL</span><code>/mcp</code></button>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="assistants agents markdown" href="/agents.md"><span>For assistants</span><code>/agents.md</code></a>
    <a class="cmd-item" data-cmd-item data-cmd-aliases="llms txt index" href="/llms.txt"><span>Markdown index</span><code>/llms.txt</code></a>
  </div>
</dialog>
<script src="/webmcp.js" defer></script>
<script src="/telemetry.js" defer></script>
<script src="/home-ui.js?v=${HOME_UI_VER}" defer></script>
${view?.script ? `<script src="${esc(view.script)}" defer></script>` : ""}
${agentationEnabled ? `<script src="/__dev/agentation.js" defer></script>` : ""}
</body></html>`;
}
