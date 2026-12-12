import { createHash } from "node:crypto";
import { SOURCES, WORKS, sourceRefs } from "./knowledge.js";
import { homeClientScript } from "./home-client.js";
import {
  DEFAULT_DEMO_BRAND,
  DEMO_BRAND_PILLS,
  DEMO_ILLUSTRATIVE_QUALIFIER,
  buildChatGptUrl,
  buildClaudeUrl,
  buildMcpPrompt,
} from "./demo-config.js";

const HOME_UI_VER = createHash("sha256").update(homeClientScript).digest("hex").slice(0, 8);

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export interface PageView { path: string; title: string; description: string; body: string; script?: string; agentSpec?: string; agentHref?: string; agentLinkLabel?: string }

export function page(base: string, view?: PageView, nonce = "") {
  const pageUrl = `${base}${view?.path || "/"}`;
  const pageTitle = view?.title || "Jack Smyth — How machines see brands";
  const pageDesc = view?.description || "How machines see brands: build brands that people want and machines understand. Essay, empirical research catalogue, and Living Lab by Jack Smyth.";
  const ogImage = `${base}/og-image-v2.png`;
  const lastMod = "2026-12-11";
  const isFieldLab = !view || view.path === "/experiments/field-lab";
  const isInteractiveApp = view?.path === "/experiments/facts-with-flair" || view?.path === "/experiments/leaderbored";
  const agentationEnabled = process.env.ENABLE_AGENTATION === "1";
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person", "@id": `${base}/#jack`, name: "Jack Smyth", url: base,
        jobTitle: "Country Lead: Australia", worksFor: { "@type": "Organization", name: "The Brandtech Group", url: "https://thebrandtechgroup.com" },
        sameAs: ["https://linkedin.com/in/jtsmyth"],
        knowsAbout: ["Generative engine marketing", "Brand-to-agent (B2A) marketing", "Share of Model", "Agentic AI", "Agentic marketing", "Multimodal brand content", "YouTube AI citations", "Google Ads automation"],
        description: "Country Lead: Australia at The Brandtech Group. Author of How machines see brands — research on building brands that people want and machines understand.",
      },
      { "@type": "WebSite", "@id": `${base}/#site`, url: base, name: "Jack Smyth", about: { "@id": `${base}/#jack` } },
      ...(!view ? [{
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
      { "@type": "ImageObject", contentUrl: `${base}/plates/the-stack.jpg`, width: 1080, height: 810, name: "Plate I · The Stack — Embedding Space & AI Smoothing", caption: "Five rivals stacked on a light table blur into a single silhouette; only the razor-cut vermilion bottle refuses to register.", creator: { "@id": `${base}/#jack` }, creditText: "Jack Smyth (jacksmyth.fyi)", copyrightNotice: "Jack Smyth", license: `${base}/design.md` },
      { "@type": "ImageObject", contentUrl: `${base}/plates/the-mask.jpg`, width: 1080, height: 810, name: "Plate II · The Mask — Context Window & Shortlist Brutality", caption: "A charcoal crop mask blacks out the contact sheet; only two or three fragments survive inside the vermilion aperture.", creator: { "@id": `${base}/#jack` }, creditText: "Jack Smyth (jacksmyth.fyi)", copyrightNotice: "Jack Smyth", license: `${base}/design.md` },
      { "@type": "ImageObject", contentUrl: `${base}/plates/the-strip.jpg`, width: 1200, height: 675, name: "Plate III · The Strip — Multimodal Attention", caption: "Four fragments spliced edge-to-edge under one cobalt bracket: sight, sound, data, and speech read as one continuous surface.", creator: { "@id": `${base}/#jack` }, creditText: "Jack Smyth (jacksmyth.fyi)", copyrightNotice: "Jack Smyth", license: `${base}/design.md` },
      { "@type": "ImageObject", contentUrl: `${base}/plates/the-fan.jpg`, width: 1080, height: 810, name: "Plate IV · The Fan — Divergent Agency", caption: "Twelve archival prints fanned around one brass pin: breaking category clichés before they harden into default answers.", creator: { "@id": `${base}/#jack` }, creditText: "Jack Smyth (jacksmyth.fyi)", copyrightNotice: "Jack Smyth", license: `${base}/design.md` }] : []),
      ...(isFieldLab ? [{
        "@type": "Dataset",
        "@id": `${base}/experiments/field-lab#dataset`,
        name: "Agentic Field Lab — Open CMO Ad Experiments",
        description: "Bounded A$100 Google Ads experiments, pre-registered frontier protocols, human approval gates, and published Bayesian verdicts.",
        url: `${base}/experiments/field-lab`,
        creator: { "@id": `${base}/#jack` },
        isAccessibleForFree: true,
      }] : []),
      ...(view ? [
        { "@type": "WebPage", "@id": pageUrl, url: pageUrl, name: pageTitle, description: pageDesc, isPartOf: { "@id": `${base}/#site` }, about: { "@id": `${base}/#jack` } },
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
        ...(isInteractiveApp ? [{
          "@type": "WebApplication",
          "@id": `${pageUrl}#app`,
          name: pageTitle,
          description: pageDesc,
          url: pageUrl,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          author: { "@id": `${base}/#jack` },
        }] : []),
        {
          "@type": "BreadcrumbList",
          "@id": `${pageUrl}#breadcrumb`,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Jack Smyth", item: `${base}/` },
            { "@type": "ListItem", position: 2, name: pageTitle, item: pageUrl },
          ],
        },
      ] : []),
      ...WORKS.filter((w) => w.status === "documented" && w.url && (w.type === "writing" || w.type === "research")).map((w) => {
        const primarySrc = sourceRefs(w.sources).find((s) => s.id !== "s-owner");
        return {
          "@type": "Article",
          headline: w.title,
          url: w.url!.startsWith("/") ? `${base}${w.url}` : w.url,
          ...(primarySrc?.publisher ? { publisher: { "@type": "Organization", name: primarySrc.publisher } } : {}),
          ...(primarySrc?.date ? { datePublished: primarySrc.date } : {}),
          ...(w.authors ? { author: w.authors.map((name) => name === "Jack Smyth" ? { "@id": `${base}/#jack` } : { "@type": "Person", name }) } : {}),
        };
      }),
    ],
  };

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#F5F0E6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0B0E14" media="(prefers-color-scheme: dark)">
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
<link rel="alternate" type="text/markdown" href="/index.md"><link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt"><link rel="describedby" type="text/markdown" title="Ways of Seeing Design Contract" href="/design.md">
<meta property="og:type" content="${view ? "article" : "website"}"><meta property="og:site_name" content="Jack Smyth"><meta property="og:url" content="${esc(pageUrl)}">
<meta property="og:title" content="${esc(pageTitle)}"><meta property="og:description" content="${esc(pageDesc)}">
<meta property="og:image" content="${esc(ogImage)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="How machines see brands — Build brands that people want and machines understand. Jack Smyth.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(pageTitle)}"><meta name="twitter:description" content="${esc(pageDesc)}"><meta name="twitter:image" content="${esc(ogImage)}"><meta name="twitter:image:alt" content="How machines see brands — Build brands that people want and machines understand. Jack Smyth.">
<script nonce="${nonce}" type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="stylesheet" href="/brand.css">
<style nonce="${nonce}">
@font-face{font-family:"DM Sans";font-style:normal;font-weight:400 800;font-display:swap;src:url("/fonts/dmsans-9fea608a94.woff2") format("woff2")}
@font-face{font-family:"Space Grotesk";font-style:normal;font-weight:400 700;font-display:swap;src:url("/fonts/spacegrotesk-0640890476.woff2") format("woff2")}
@font-face{font-family:"DM Mono";font-style:normal;font-weight:400;font-display:swap;src:url("/fonts/dmmono-e1896b13b2.woff2") format("woff2")}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:84px}
body{margin:0;font:400 var(--text-body)/1.65 var(--sans);font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;overflow-wrap:break-word}
h1,h2,h3,h4{font-family:var(--display);font-weight:600}h1,h2,h3{text-wrap:balance}p{text-wrap:pretty}
:where(a,code){overflow-wrap:anywhere}
a{color:inherit;text-decoration-color:var(--vermilion);text-underline-offset:3px}a:hover{color:var(--vermilion)}
body[data-lens=agent] a{text-decoration-color:var(--cobalt)}body[data-lens=agent] a:hover{color:var(--cobalt)}
.sk{position:absolute;left:-999px}.sk:focus{left:12px;top:12px;background:var(--cobalt);color:#FDFBF7;padding:8px 12px;z-index:9}
header.top{position:sticky;top:0;z-index:5;background:rgba(245,240,230,0);border-bottom:1px solid transparent;transition:background-color 180ms var(--ease),border-color 180ms var(--ease),backdrop-filter 180ms var(--ease)}
header.top[data-scrolled=true]{background:rgba(245,240,230,.95);backdrop-filter:blur(10px);border-bottom-color:var(--line)}
body[data-lens=agent] header.top[data-scrolled=true]{background:rgba(11,14,20,.95);border-bottom-color:var(--line)}
nav{max-width:1180px;margin:auto;padding:12px 20px;display:flex;gap:18px;align-items:center;flex-wrap:wrap;font:500 var(--text-sm) var(--sans)}
nav b{margin-right:auto;font:700 1.35rem var(--display);letter-spacing:-.045em}
nav a{text-decoration:none;color:var(--mut);transition:color 160ms var(--ease),border-color 160ms var(--ease);display:inline-flex;align-items:center;min-height:32px;padding:4px 0;white-space:nowrap;flex-shrink:0;overflow-wrap:normal}nav a:hover,nav a.on{color:var(--fg)}
.bet-nav a{border-bottom:2px solid transparent}nav a.on:not(.nav-agent){border-bottom:2px solid var(--vermilion-plate)}body[data-lens=agent] nav a.on:not(.nav-agent){border-bottom-color:var(--cobalt)}
nav b a{color:var(--fg)}.bet-nav{display:flex;gap:22px;align-items:center}
.nav-agent{border:1px solid var(--line);border-radius:2px;padding:3px 10px;font:600 0.8125rem var(--mono);background:var(--surface)}.nav-agent:hover,.nav-agent.on{border-color:var(--fg);color:var(--fg)}
main{max-width:1180px;margin:auto;padding:0 20px}
.hero{padding:36px 0 36px}
.hero-header{margin-bottom:28px}
.hero h1{font-size:clamp(3rem,6.8vw,5.75rem);line-height:.94;letter-spacing:-.055em;margin:0 0 20px;font-weight:600;max-width:14ch}
.hero h1 em{font-style:normal;color:var(--fg);box-shadow:inset 0 -0.11em 0 var(--vermilion-plate);padding-bottom:2px}
body[data-lens=agent] .hero h1 em{color:var(--cobalt);box-shadow:inset 0 -0.11em 0 var(--cobalt)}
.hero-sub{display:grid;grid-template-columns:minmax(0,1.25fr) auto;gap:20px 36px;align-items:end}
.hero p.lead{font-size:1.125rem;max-width:58ch;color:var(--body-ink);margin:0;line-height:1.6}
.hero p.lead strong{color:var(--fg)}
.hero-actions{display:flex;gap:14px 20px;flex-wrap:wrap;align-items:center}.hero-actions a.btn{text-decoration:none}
.hero-index{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:32px;padding-top:18px;border-top:1px solid var(--line)}
.hero-index a{text-decoration:none;display:flex;flex-direction:column;gap:4px;padding:6px 0;transition:color 160ms var(--ease)}
.hero-index a:hover{color:var(--vermilion)}
.hero-index span{font:600 0.8125rem var(--mono);color:var(--vermilion)}
body[data-lens=agent] .hero-index span{color:var(--cobalt)}
.hero-index strong{font:600 1.05rem var(--display);color:var(--fg);letter-spacing:-.02em}
.hero-index small{font:400 0.875rem/1.4 var(--sans);color:var(--mut)}
.archive-drawer{margin-top:28px;border-top:1px solid var(--line);padding-top:8px}
.archive-drawer>details{border-bottom:1px solid var(--line);padding:6px 0}
.archive-drawer>details>summary{font:600 1rem var(--display);color:var(--fg);padding:12px 0}
.archive-drawer-inner{padding:12px 0 24px;display:flex;flex-direction:column;gap:28px}
@media (max-width:820px){.hero-sub{grid-template-columns:1fr}.hero-index{grid-template-columns:1fr 1fr}}
.cmd-trigger{background:var(--surface)!important;color:var(--mut)!important;border:1px solid var(--line)!important;border-radius:2px!important;padding:5px 10px!important;font:600 0.8125rem var(--mono)!important;margin:0!important;line-height:1;min-block-size:30px;transition:color 160ms var(--ease),border-color 160ms var(--ease)}
.cmd-trigger:hover{color:var(--fg)!important;border-color:var(--fg)!important}
.research-strip{margin:32px 0 36px;padding-top:24px;border-top:2px solid var(--fg)}
.research-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:4px 12px;margin-bottom:20px}
.research-head h2{font:600 clamp(1.35rem,2.4vw,1.85rem) var(--display);color:var(--fg);margin:0;letter-spacing:-.025em}
.research-spread{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,0.8fr);gap:28px 40px;align-items:start}
.research-list{display:flex;flex-direction:column}
.research-item{padding:18px 0;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:8px}
.research-item:first-child{border-top:0;padding-top:0}
.research-item.featured{border-left:4px solid var(--vermilion-plate);padding-left:18px}
.research-item h3{font-family:var(--display);font-size:1.35rem;line-height:1.18;letter-spacing:-.025em;margin:0;color:var(--fg)}
.research-item h3 a{color:inherit;text-decoration:none}
.research-item h3 a:hover{color:var(--vermilion);text-decoration:underline;text-underline-offset:3px}
.research-item p{margin:0;font-size:0.98rem;line-height:1.58;color:var(--body-ink)}
.research-item p strong{color:var(--fg)}
.r-meta{font:500 0.8125rem var(--mono);color:var(--mut)}
.bet-head-main{display:flex;gap:18px;align-items:flex-start;min-inline-size:0}
.bet-head-plate{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,0.9fr);gap:28px 36px;align-items:start;margin-bottom:28px}
.bet-head-plate .thesis{margin:18px 0 0}
.plate-strip{margin:0 0 24px}
.species-pulse{margin:24px 0 0;padding:14px 18px;border:1px solid var(--line);border-radius:2px;background:var(--surface);display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;font:400 var(--text-sm) var(--sans);color:var(--body-ink)}
.species-pulse strong{color:var(--fg);font-weight:600}.pulse-bar{font-family:var(--mono);letter-spacing:.08em;color:var(--vermilion);font-weight:700}
body[data-lens=agent] .pulse-bar{color:var(--cobalt)}
.species-pulse a{font-weight:600;color:var(--fg);text-decoration:none}.species-pulse a:hover{text-decoration:underline}
.mcp-console{border:1px solid var(--fg);border-radius:2px;background:var(--surface);padding:22px;margin:22px 0 28px}
.mcp-console-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.mcp-console-top strong{font-family:var(--display);font-size:var(--text-body);font-weight:600}
.mcp-console-btns{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:2px;padding:3px;background:var(--plate);gap:3px;margin-bottom:14px}
.mcp-console-btns button{background:transparent!important;color:var(--mut)!important;border:0!important;border-radius:2px!important;padding:8px 13px!important;font:500 var(--text-sm) var(--mono)!important;margin:0!important;min-block-size:36px;transition:background-color 160ms var(--ease),color 160ms var(--ease)}
.mcp-console-btns button:hover{color:var(--fg)!important}
.mcp-console-btns button[aria-pressed=true]{background:var(--fg)!important;color:var(--paper)!important}
body[data-lens=agent] .mcp-console-btns button[aria-pressed=true]{background:var(--cobalt)!important;color:#0B0E14!important}
.mcp-console-badge{font:500 var(--text-sm) var(--mono);color:var(--cobalt)}
.mcp-console-meta{font:400 var(--text-sm) var(--mono);color:var(--mut);margin-bottom:10px}
.mcp-console pre{max-height:280px;margin:0}
dialog.cmd-palette{padding:0;border:1.5px solid var(--fg);border-radius:2px;background:var(--surface);color:var(--fg);width:min(560px,calc(100vw - 32px));max-height:min(78vh,560px);box-shadow:0 24px 64px rgba(0,0,0,.22)}
dialog.cmd-palette:modal{overscroll-behavior:contain}
dialog.cmd-palette::backdrop{background:rgba(22,21,19,.56);backdrop-filter:blur(3px);overflow:hidden;overscroll-behavior:contain}
dialog.cmd-palette[open]{display:flex;flex-direction:column}
.cmd-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line)}
.cmd-head h2{margin:0;font:600 var(--text-sm) var(--sans);color:var(--mut)}
.cmd-head form{margin:0}.cmd-head button{background:transparent!important;color:var(--mut)!important;border:1px solid var(--line)!important;padding:4px 10px!important;font:500 var(--text-sm) var(--sans)!important;margin:0!important;min-block-size:28px}
.cmd-search-wrap{padding:12px 16px;border-bottom:1px solid var(--line)}
.cmd-search-wrap input{width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:2px;background:var(--bg);color:var(--fg);font:400 var(--text-body) var(--sans)}
.cmd-list{overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:4px}
.cmd-item{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;text-align:left;text-decoration:none;padding:10px 12px;border-radius:2px;border:1px solid transparent;background:transparent!important;color:var(--fg)!important;font:500 var(--text-sm) var(--sans);cursor:pointer;margin:0!important;min-block-size:40px;transition:background-color 140ms var(--ease),border-color 140ms var(--ease)}
.cmd-item:hover,.cmd-item:focus-visible{background:var(--plate)!important;border-color:var(--fg)!important;outline:none}
.cmd-item code{font:500 var(--text-sm) var(--mono);color:var(--mut);background:var(--plate);padding:2px 7px;border-radius:2px;white-space:nowrap}
.cmd-item[hidden]{display:none!important}
.sans,.tag,.wt,nav,.btn,button,small{font-family:var(--sans)}code,pre{font-family:var(--mono)}
.ask{margin:36px 0 0;border:1px solid var(--line);border-left:3px solid var(--cobalt);border-radius:2px;padding:22px;background:var(--plate)}
.ask h2{margin:0 0 6px;font-size:var(--text-body);font-weight:700}.ask p{margin:0 0 14px;color:var(--body-ink);max-width:65ch}
.ask form{display:flex;gap:10px;flex-wrap:wrap}
.ask input{flex:1 1 280px;min-width:0;background:var(--surface);color:var(--fg);border:1px solid var(--mut);border-radius:2px;padding:12px 14px;font:400 var(--text-body) var(--sans)}
.btn,button{background:var(--fg);color:var(--paper);border:1px solid var(--fg);border-radius:2px;padding:12px 18px;font-weight:600;font-size:var(--text-sm);cursor:pointer;transition:opacity 160ms var(--ease),background-color 160ms var(--ease),color 160ms var(--ease),border-color 160ms var(--ease)}
.btn:hover,button:hover{background:var(--vermilion);border-color:var(--vermilion);color:#FDFBF7}
.btn.ghost,button.secondary{background:transparent;color:var(--fg);border:1px solid var(--fg)}
.btn.ghost:hover,button.secondary:hover{background:var(--plate);color:var(--fg);border-color:var(--fg)}
body[data-lens=agent] .btn,body[data-lens=agent] button{background:var(--cobalt);border-color:var(--cobalt);color:#0B0E14}
body[data-lens=agent] .btn:hover,body[data-lens=agent] button:hover{opacity:.9}
body[data-lens=agent] .btn.ghost,body[data-lens=agent] button.secondary{background:transparent;color:var(--fg);border-color:var(--line)}
#answer{margin-top:16px;display:none}#answer .hit{border-top:1px solid var(--line);padding:12px 0}#answer small{color:var(--mut);font-size:var(--text-sm)}
.intro{padding:48px 0 8px}.intro h2{font-size:var(--text-heading);letter-spacing:-.03em;line-height:1.1;margin:0 0 14px}
.intro>p{color:var(--body-ink);max-width:65ch;margin:0 0 18px}
.bet{padding:64px 0;border-top:2px solid var(--fg);margin-top:36px}
.num{font:600 var(--text-heading)/1 var(--display);letter-spacing:-.04em}
#differentiation .num,#differentiation h3{color:var(--b1)}#multimodality .num,#multimodality h3{color:var(--b2)}#anticipation .num,#anticipation h3{color:var(--b3)}
.bet h2{font-size:var(--text-heading);margin:0;letter-spacing:-.03em;line-height:1.05}.bet .q{margin:6px 0 0;color:var(--mut);font-size:var(--text-body)}
.thesis{font-size:1.05rem;font-weight:500;line-height:1.65;max-width:62ch;margin:20px 0 28px;color:var(--fg)}
.bet-bands{display:flex;flex-direction:column;gap:36px}
.bet h3{font:600 var(--text-body) var(--display);margin:0 0 16px}
ul{list-style:none;padding:0;margin:0}
.claims-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 32px}
.claims li{padding:14px 0;border-top:1px solid var(--line)}.claims p{margin:4px 0 6px;font-size:var(--text-body);color:var(--body-ink);max-width:65ch}.claims small{color:var(--mut);font-size:var(--text-sm)}
.claims li.synthesis{border-left:3px solid var(--vermilion-plate);padding:14px 16px;background:var(--plate)}
.claim-kind{display:block;font:600 0.8125rem var(--mono);color:var(--mut);margin-bottom:4px}
.claim-kind.syn{color:var(--vermilion)}
.work-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(310px,100%),1fr));gap:16px}
.work li{border:1px solid var(--line);border-radius:2px;padding:18px;background:var(--surface);display:grid;grid-row:span 4;grid-template-rows:auto auto 1fr auto;grid-template-rows:subgrid;gap:8px;min-inline-size:0}
.work li.pending-details{border-style:dashed;opacity:.85}
.work-kicker{display:flex;align-items:center;justify-content:space-between;gap:8px}
.work-meta{font:500 0.8125rem var(--mono);color:var(--mut)}
.work h4,.briefs h4{margin:0;font-size:var(--text-body);font-weight:600;line-height:1.35}.work p,.briefs p{margin:0;font-size:var(--text-body);color:var(--body-ink);line-height:1.55}
.work-foot{display:flex;flex-direction:column;gap:4px;padding-top:10px;border-top:1px solid var(--line)}
.work-foot .prov{font:400 var(--text-sm)/1.45 var(--sans);color:var(--mut)}
.wt{font-size:var(--text-sm);font-weight:600;color:var(--mut)}
.briefs{margin-top:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:16px}.briefs li{padding:14px 0;border-top:1px solid var(--line)}
.work small,.work em{font-size:var(--text-sm);color:var(--mut)}
#mcp{padding:64px 0;border-top:2px solid var(--fg)}
#mcp h2{font-size:var(--text-heading);margin:0 0 12px;letter-spacing:-.03em}
#mcp h3{font-size:var(--text-body);font-weight:600;margin:24px 0 8px}
pre{background:var(--plate);border:1px solid var(--line);border-radius:2px;padding:16px;overflow:auto;font-size:var(--text-sm);line-height:1.6;margin:10px 0;color:var(--fg)}
code{background:var(--plate);padding:2px 6px;border-radius:2px;font-size:.9em}pre code{background:none;padding:0}
.tools{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin:18px 0}
.tools div{border:1px solid var(--line);border-radius:2px;padding:14px 16px;background:var(--surface);font-size:var(--text-sm);color:var(--body-ink)}.tools b{display:block;color:var(--fg);font:600 var(--text-sm) var(--mono);margin-bottom:4px}
.rules{color:var(--body-ink);max-width:65ch}
.spotlight{border:1px solid var(--fg);border-left:4px solid var(--vermilion-plate);border-radius:2px;background:var(--surface);padding:24px;margin:0 0 36px}
.spotlight-mm{border-left-color:var(--cobalt);background:transparent;border:0;padding:0}
.spotlight-lb{border-left-color:var(--sage)}
.spotlight h3{font-family:var(--display);font-size:var(--text-heading)!important;letter-spacing:-.035em!important;line-height:1.1!important;margin:0 0 10px!important;color:var(--fg)!important}
.spotlight p{max-width:60ch;margin:0 0 14px;color:var(--body-ink)}.spotlight .btn{display:inline-block;text-decoration:none;margin:4px 0 0}
.spotlight small{display:block;color:var(--mut);margin-top:14px;font-size:var(--text-sm)}
.spotlight-bar{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:18px}
.spotlight-bar p{margin:0;color:var(--body-ink)}
.seg-tabs{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:2px;padding:3px;background:var(--plate);gap:3px}
.seg-tabs button{background:transparent!important;color:var(--mut)!important;border:0!important;border-radius:2px!important;padding:7px 13px!important;font:600 var(--text-sm) var(--sans)!important;margin:0!important;min-block-size:34px;transition:background-color 160ms var(--ease),color 160ms var(--ease)}
.seg-tabs button:hover{color:var(--fg)!important}
.seg-tabs button[aria-pressed=true]{background:var(--fg)!important;color:var(--paper)!important}
body[data-lens=agent] .seg-tabs button[aria-pressed=true]{background:var(--cobalt)!important;color:#0B0E14!important}
.flair-panel[hidden],.lb-panel[hidden]{display:none!important}
.flair-compare{display:grid;grid-template-columns:1fr 1.15fr;border:1px solid var(--line);border-radius:2px;overflow:hidden;background:var(--surface)}
.flair-col{padding:20px 22px;display:flex;flex-direction:column;gap:10px;min-width:0}
.flair-before{background:var(--plate)}
.flair-after{background:var(--surface);border-left:3px solid var(--vermilion-plate)}
.flair-col-label{font:600 0.8125rem var(--mono);color:var(--mut)}
.flair-col h4{margin:0;font-size:var(--text-body);font-weight:600;line-height:1.35;color:var(--fg)}
.flair-col p{margin:0;font-size:var(--text-body);line-height:1.6;max-width:none;color:var(--body-ink)}
.flair-before .flair-excerpt{color:var(--body-ink);white-space:pre-line}
.flair-after mark{background:var(--vermilion-wash);color:var(--fg);padding:0 3px;border-bottom:1.5px solid var(--vermilion-plate)}
.flair-facts{font-size:var(--text-sm)!important;color:var(--mut);padding-top:10px;border-top:1px solid var(--line)}
.flair-facts strong{color:var(--fg);font-weight:600}
.flair-col small{margin-top:auto;color:var(--mut);font-size:var(--text-sm)}
.spotlight-foot{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:20px}
.spotlight-foot small{margin-top:0}
summary{cursor:pointer;font:600 var(--text-sm) var(--sans);padding:14px 0;color:var(--mut)}
.system{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin:28px 0 40px}.system a{padding:18px 0;border-top:1.5px solid var(--fg);text-decoration:none;transition:border-color 160ms var(--ease)}.system a:hover{border-top-color:var(--vermilion)}.system b{display:block;font-family:var(--display);font-size:var(--text-body);font-weight:600;margin-bottom:4px}.system small{color:var(--mut);font-size:var(--text-sm)}
.experiment{--tone:var(--b1);padding:28px 0 70px}.experiment[data-experiment=leaderbored]{--tone:var(--b3)}.experiment[data-experiment=field-lab]{--tone:var(--b2)}
.fieldlab-grid{display:grid;grid-template-columns:1fr;gap:20px;margin:22px 0}.fieldlab-pitch h3{margin:6px 0 10px}
.glassbox{margin:28px 0 16px}.gb-rail{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:0 0 16px}
.gb-node{text-align:left;background:var(--surface)!important;color:var(--fg)!important;border:1px solid var(--line)!important;border-radius:2px;padding:14px;margin:0!important;cursor:pointer;transition:border-color .15s}
.gb-node:hover{border-color:var(--fg)!important}.gb-node[aria-selected=true]{border-color:var(--fg)!important;background:var(--surface)!important;box-shadow:inset 0 -3px 0 var(--vermilion-plate)}
body[data-lens=agent] .gb-node[aria-selected=true]{box-shadow:inset 0 -3px 0 var(--cobalt)}
.gb-node .gb-step{display:block;font:600 var(--text-sm) var(--mono);color:var(--tone);margin-bottom:4px}
.gb-node strong{display:block;font:600 var(--text-body) var(--display);letter-spacing:-.02em;margin-bottom:2px}
.gb-node span.gb-sub{display:block;font:400 var(--text-sm)/1.35 var(--sans);color:var(--mut)}
.gb-panel{border:1px solid var(--fg);background:var(--surface);border-radius:2px;padding:24px}.gb-panel[hidden]{display:none!important}
.gb-meta{display:flex;flex-wrap:wrap;gap:8px 18px;margin:14px 0;padding-top:12px;border-top:1px solid var(--line)}.gb-meta span{font:500 var(--text-sm) var(--mono);color:var(--mut)}
.verdict-video{margin:18px 0;padding:0}
.yt-facade{position:relative;aspect-ratio:16/9;width:100%;overflow:hidden;border:1px solid var(--fg);border-radius:2px;background:#161513}
.yt-facade img{display:block;width:100%;height:100%;object-fit:cover}
.yt-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:10px;padding:12px 22px;border:1.5px solid #FDFBF7;border-radius:2px;background:#161513;color:#F5F0E6;font:600 var(--text-sm) var(--mono);letter-spacing:.02em;cursor:pointer;box-shadow:0 12px 32px rgba(22,21,19,.35);transition:transform .15s ease,background .15s ease,color .15s ease}
.yt-play:hover,.yt-play:focus-visible{transform:translate(-50%,-50%) scale(1.03);background:var(--vermilion-plate);color:#FDFBF7;border-color:var(--vermilion-plate)}
.yt-frame{display:block;width:100%;height:100%;border:0}
.verdict-video figcaption{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 16px;margin-top:10px;font:500 var(--text-sm) var(--mono);color:var(--mut)}
.creative-card{margin:0}.creative-card img,.creative-card video{width:100%;height:auto;border-radius:2px;display:block;margin-bottom:14px;border:1px solid var(--line)}.creative-card figcaption{font-size:var(--text-sm);line-height:1.5;color:var(--body-ink)}
.gb-sub-block{padding-top:14px;border-top:1px solid var(--line)}
.gb-sub-block strong{display:block;font-family:var(--display);font-size:var(--text-body);font-weight:600;margin-bottom:6px}
.rubric-row{display:grid;grid-template-columns:180px 1fr 54px;gap:12px;align-items:center;padding:8px 0;border-top:1px solid var(--line);font:400 var(--text-sm) var(--sans)}
.rubric-meter{width:100%;height:10px;accent-color:var(--cobalt)}.cap-track{display:grid;grid-template-columns:10fr 85fr 5fr;gap:3px;height:14px;margin:14px 0 8px}
.cap-seg{border-radius:2px}.cap-seg.day{background:var(--cobalt)}.cap-seg.run{background:var(--line)}.cap-seg.stop{background:var(--vermilion-plate);border:1px solid var(--fg)}
.gb-cols{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:16px}
.swarm-arena,.live-tracker{margin:34px 0 24px}
.swarm-controls,.tracker-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.swarm-steps{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:2px;padding:3px;background:var(--plate);gap:3px;margin:16px 0 14px}
.swarm-step-btn{background:transparent!important;color:var(--mut)!important;border:0!important;border-radius:2px!important;padding:8px 14px!important;min-block-size:36px;font:600 var(--text-sm) var(--sans)!important;cursor:pointer;margin:0!important;transition:color 160ms var(--ease),background-color 160ms var(--ease)}
.swarm-step-btn:hover{color:var(--fg)!important}
.swarm-step-btn[aria-pressed=true]{background:var(--fg)!important;color:var(--paper)!important}
body[data-lens=agent] .swarm-step-btn[aria-pressed=true]{background:var(--cobalt)!important;color:#0B0E14!important}
.swarm-step-btn .sym{color:var(--tone);margin-right:4px}.swarm-step-btn[aria-pressed=true] .sym{color:inherit}
.swarm-stage{border:1px solid var(--fg)!important;background:var(--surface)!important}
.ascii-theatre{position:relative;overflow:hidden;border:1px solid var(--line);border-radius:2px;background:var(--plate);margin-bottom:20px;padding:18px 20px 12px}
.ascii-whispers{display:none}
.ascii-grid{position:relative;z-index:1;margin:0;padding:0;background:transparent!important;border:none!important;font:500 12.5px/1.28 var(--mono);color:var(--cobalt);letter-spacing:.04em;overflow-x:auto;white-space:pre}
.ascii-hud{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:12px;padding-top:10px;border-top:1px dashed var(--line);font:500 var(--text-sm) var(--mono);color:var(--mut)}
.swarm-pane[hidden]{display:none!important}
.swarm-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-bottom:14px;margin-bottom:16px;border-bottom:1px solid var(--line);font:600 var(--text-sm) var(--mono)}
.swarm-badge{color:var(--fg);letter-spacing:.04em}.swarm-clock{color:var(--mut)}
.token-stream{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 16px}
.tok{display:inline-flex;align-items:center;font:500 var(--text-sm) var(--mono);padding:6px 10px;border:1px solid var(--line);border-radius:2px;background:var(--plate);color:var(--fg)}
.tok-arrow{border:none;background:transparent;color:var(--tone);font-weight:700;padding:0 4px}
.tok-out{background:var(--vermilion-wash);border-color:var(--vermilion-plate);font-weight:700}
.swarm-lanes{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:8px 0}
.swarm-lane{border:1px solid var(--line);border-radius:2px;padding:14px;background:var(--plate);display:flex;flex-direction:column;gap:6px}
.lane-id{font:700 var(--text-sm) var(--display);color:var(--fg);margin-bottom:4px}
.swarm-lane code{display:block;font:400 var(--text-sm)/1.45 var(--mono);background:var(--surface);border:1px solid var(--line);padding:4px 8px;border-radius:2px}
.swarm-debate{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.swarm-debate li{display:grid;grid-template-columns:150px 1fr auto;gap:12px;align-items:baseline;padding:12px 14px;border:1px solid var(--line);border-radius:2px;background:var(--plate);font-size:var(--text-sm)}
.swarm-debate li.judge-line{border-color:var(--fg);background:var(--surface);box-shadow:inset 4px 0 0 var(--vermilion-plate)}
.deb-who{font:700 var(--text-sm) var(--mono);color:var(--fg)}.deb-say{color:var(--fg);line-height:1.45}
.deb-delta{font:600 var(--text-sm) var(--mono);white-space:nowrap}
.deb-delta.pos{color:var(--sage)}
.deb-delta.warn{color:var(--amber)}
.deb-delta.win{color:#FDFBF7;background:var(--vermilion-plate);padding:2px 8px;border-radius:2px}
.logit-board{display:flex;flex-direction:column;gap:10px;margin:8px 0 16px}
.logit-row{display:grid;grid-template-columns:180px 1fr 64px 96px;gap:12px;align-items:center;padding:10px 12px;border:1px solid var(--line);border-radius:2px;background:var(--plate);font:400 var(--text-sm) var(--mono)}
.logit-row.is-winner{border-color:var(--fg);background:var(--surface);box-shadow:inset 4px 0 0 var(--vermilion-plate)}
.logit-team{font-weight:700;color:var(--fg)}.logit-score{text-align:right;font-weight:700}
.logit-tag{font-size:var(--text-sm);text-align:right;color:var(--mut)}
.logit-row.is-winner .logit-tag{color:var(--vermilion);font-weight:700}
.handoff-strip{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font:600 var(--text-sm) var(--mono);padding:10px 14px;border-radius:2px;background:var(--fg);color:var(--paper)}
body[data-lens=agent] .handoff-strip{background:var(--plate);color:var(--fg);border:1px solid var(--line)}
.handoff-strip span[aria-hidden=true]{color:var(--vermilion-plate)}
.stage-pill{display:inline-flex;align-items:center;gap:8px;font:600 var(--text-sm) var(--mono);color:var(--fg)}
.sync-badge{display:inline-flex;align-items:center;gap:4px;font:500 var(--text-sm) var(--mono);color:var(--mut);padding:4px 10px;border:1px solid var(--line);border-radius:2px;background:var(--plate)}
.sync-badge.sync-stale{color:var(--amber);border-color:var(--amber);background:var(--plate)}
.pulse-dot{width:8px;height:8px;border-radius:1px;background:var(--sage);display:inline-block}
.stage-live .pulse-dot{background:var(--sage)}
.tracker-card{border:1px solid var(--fg)!important;background:var(--surface)!important}
.tracker-summary{display:grid;grid-template-columns:1.35fr 1fr;gap:20px;align-items:center;padding-bottom:18px;border-bottom:1px solid var(--line)}
.spend-box{background:var(--plate);border:1px solid var(--line);border-radius:2px;padding:14px;display:flex;flex-direction:column;gap:8px}
.spend-nums strong{font:700 var(--text-heading) var(--display);letter-spacing:-.03em}
.table-wrap{overflow-x:auto;margin:18px 0;width:100%}
.tracker-table{width:100%;border-collapse:collapse;font:400 var(--text-sm) var(--sans)}
.tracker-table caption{text-align:left;font:500 var(--text-sm) var(--sans);color:var(--mut);margin-bottom:10px}
.tracker-table th,.tracker-table td{padding:10px 12px;border-bottom:1px solid var(--line);text-align:left;font-variant-numeric:tabular-nums}
.tracker-table thead th{font:600 var(--text-sm) var(--mono);color:var(--mut);background:var(--plate)}
.tracker-table tbody th{font-weight:600;color:var(--fg)}
.bayes-banner{padding:14px 16px;border-radius:2px;background:var(--plate);border-left:4px solid var(--vermilion-plate);margin-top:8px}
.bayes-banner p{margin:4px 0 6px;font-weight:600}
.next-roadmap{margin-top:22px}.next-roadmap h3{margin:0 0 12px}
.next-chain{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.next-chain li{border:1px solid var(--line);border-radius:2px;padding:14px;background:var(--surface);display:flex;flex-direction:column;gap:6px}
.next-step{font:600 var(--text-sm) var(--mono);color:var(--tone)}
.next-chain strong{font:600 var(--text-body) var(--display);color:var(--fg)}
.next-chain p{margin:0}
.work-cta{border-top:2px solid var(--fg);padding:56px 0 40px;margin-top:36px}
.work-cta .surface{border:1px solid var(--fg);background:var(--surface);border-radius:2px;padding:30px;display:grid;grid-template-columns:1.4fr auto;gap:24px;align-items:center}
.work-cta h2{font-size:var(--text-heading);letter-spacing:-.03em;margin:0 0 10px;line-height:1.08}
.work-cta p{margin:0;color:var(--body-ink);max-width:58ch}.work-cta .actions{display:flex;gap:10px;flex-wrap:wrap}.work-cta a.btn{text-decoration:none}
.crumb{font:500 var(--text-sm) var(--mono);display:flex;gap:10px;color:var(--mut);margin-bottom:24px;flex-wrap:wrap}.crumb a{text-decoration:none}.eyebrow{font:600 var(--text-sm) var(--mono);color:var(--tone);margin-bottom:12px}
.experiment h1{font-size:clamp(2.5rem,6vw,4.6rem);line-height:1.02;letter-spacing:-.04em;max-width:16ch;margin:8px 0 20px}.experiment .deck{color:var(--body-ink);font-size:1.0625rem;max-width:56ch}
.experiment .context{max-width:65ch;border-left:3px solid var(--tone);padding:0 0 0 20px;margin:20px 0 32px;font-size:var(--text-body)}.context small{display:block;color:var(--mut);font-size:var(--text-sm)}
.experiment h2{font-size:var(--text-heading);line-height:1.12;letter-spacing:-.025em;margin:0 0 14px}.experiment h3{font-size:var(--text-body);font-weight:600;line-height:1.3;margin:0 0 14px}.experiment section{scroll-margin-top:130px;margin-top:48px}
.experiment .section-top{display:flex;justify-content:space-between;align-items:baseline;gap:20px;flex-wrap:wrap}.section-top p{color:var(--body-ink);max-width:55ch}.experiment .section-no{font:600 var(--text-sm) var(--mono);color:var(--tone)}
.experiment .surface{border:1px solid var(--line);background:var(--surface);border-radius:2px;padding:24px;min-width:0}
.experiment .split{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:22px 0}.experiment .source-copy{white-space:pre-line;color:var(--body-ink);font-size:var(--text-body)}.experiment .reframed{font-size:var(--text-body);line-height:1.75}.experiment mark{background:var(--vermilion-wash);color:var(--fg);border-bottom:1.5px solid var(--vermilion-plate)}
.experiment .quiet{font:400 var(--text-sm)/1.6 var(--sans);color:var(--mut)}.experiment .fine{font:400 var(--text-sm)/1.6 var(--sans);color:var(--mut)}.experiment .muted{color:var(--mut)}
.experiment .picker{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:2px;padding:3px;background:var(--plate);gap:3px;margin:20px 0}.experiment .picker button{background:transparent;border:0;color:var(--mut);padding:8px 13px;border-radius:2px;font-size:var(--text-sm);margin:0}.experiment .picker button[aria-pressed=true]{background:var(--fg);color:var(--paper)}
.experiment .picker a{display:block;text-decoration:none;border:0;color:var(--mut);padding:8px 13px;border-radius:2px;font:600 var(--text-sm) var(--sans)}.experiment .picker a:hover{color:var(--fg)}.experiment .picker a[aria-current=true]{background:var(--fg);color:var(--paper)}
body[data-lens=agent] .experiment .picker a[aria-current=true],body[data-lens=agent] .experiment .picker button[aria-pressed=true]{background:var(--cobalt);color:#0B0E14}
.tag{font:600 0.8125rem var(--mono);color:var(--mut)}
.experiment label.field{display:block;font:600 var(--text-sm) var(--sans);margin:18px 0 8px}.experiment input:not([type=checkbox]),.experiment textarea,.experiment select{width:100%;background:var(--surface);border:1px solid var(--mut);color:var(--fg);padding:13px 14px;border-radius:2px;font:400 var(--text-body) var(--sans);min-width:0}.experiment textarea{min-height:150px;resize:vertical}
.experiment button{margin:10px 0}button:disabled{opacity:.45;cursor:not-allowed}
.experiment .actions{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.experiment .actions a.btn{display:inline-block;text-decoration:none;margin:10px 0}.experiment .notice{font:400 var(--text-sm)/1.65 var(--sans);padding:14px 18px;border:1px solid var(--line);border-left:3px solid var(--tone);border-radius:2px;margin:18px 0;overflow-wrap:anywhere;background:var(--plate)}.experiment .notice.error{border-left-color:var(--vermilion-plate)}
.experiment .facts{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:16px;padding-top:12px;border-top:1px solid var(--line)}.experiment .facts span{font:500 var(--text-sm) var(--mono);color:var(--mut)}
.experiment .reasons{counter-reset:reason}.experiment .reasons li{padding:12px 0;border-top:1px solid var(--line);font-size:var(--text-body)}.experiment .reasons b{font-weight:600;color:var(--tone)}
.experiment[data-experiment="facts-with-flair"] .split>article:first-child{background:var(--plate)}.experiment[data-experiment="facts-with-flair"] .split>article:nth-child(2){border-color:var(--fg);border-left:4px solid var(--vermilion-plate);background:var(--surface)}
.experiment .method{max-width:65ch}.experiment .method p{color:var(--body-ink);font-size:var(--text-body)}.experiment .next{margin-top:60px;border-top:1px solid var(--line);padding:28px 0;display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}.experiment .next a{font-size:var(--text-body);font-weight:600}
.experiment .theme{border-top:1px solid var(--line);padding:18px 0}.experiment .theme strong{display:block;font-size:var(--text-body)}.experiment .theme p{margin:6px 0;color:var(--body-ink);font:400 var(--text-sm)/1.6 var(--sans)}.experiment .price{font-size:var(--text-heading);line-height:1.1;letter-spacing:-.03em}.experiment .price small{font:400 var(--text-sm) var(--sans);letter-spacing:0;color:var(--mut)}.experiment .check{display:flex;gap:12px;font:400 var(--text-sm)/1.6 var(--sans);margin:20px 0}.experiment .check input{width:20px;height:20px;flex:0 0 20px;accent-color:var(--vermilion-plate)}
.experiment .gates li{padding:15px 0;border-top:1px solid var(--line);font:400 var(--text-sm)/1.6 var(--sans)}.experiment .gates b{display:block}.experiment [hidden]{display:none!important}.experiment .agent-box{margin-top:35px}
.copy{margin-left:8px;padding:6px 12px;font-size:var(--text-sm)}
@media (max-width:820px){.research-spread,.bet-head-plate,.flair-compare{grid-template-columns:1fr;gap:20px}.flair-compare{gap:0}.flair-after{border-left:0;border-top:3px solid var(--vermilion-plate)}.gb-rail{grid-template-columns:1fr 1fr}.gb-cols,.work-cta .surface,.swarm-lanes,.tracker-summary,.next-chain,.claims-grid{grid-template-columns:1fr}.rubric-row{grid-template-columns:1fr 1fr 48px}.swarm-debate li,.logit-row{grid-template-columns:1fr;gap:6px}.bet{padding:44px 0;margin-top:24px}.thesis{margin:16px 0 22px}.spotlight{padding:18px;margin-bottom:24px}.spotlight-mm{padding:0}.flair-col,.mcp-console{padding:16px}.hero{padding-top:24px}.hero-sub{flex-direction:column;align-items:flex-start}.cmd-trigger{display:none}.system{grid-template-columns:1fr;gap:0}.experiment .split{grid-template-columns:1fr}.experiment .surface{padding:20px}.experiment{padding-top:20px}}
@media (max-width:640px){html{scroll-padding-top:96px}nav{padding:6px 16px;gap:4px 12px}nav b{width:auto}.bet-nav{order:3;width:100%;justify-content:flex-start;gap:20px;font-size:0.875rem;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;border-top:1px solid var(--line);padding-top:2px}.bet-nav::-webkit-scrollbar{display:none}.nav-agent{font-size:0.875rem}.hero{padding-top:18px}.hero p.lead{font-size:1.02rem;line-height:1.54}.experiment .crumb{margin-bottom:14px}}
footer{border-top:2px solid var(--fg);padding:44px 20px 80px;max-width:1180px;margin:auto;color:var(--mut);font-size:var(--text-sm)}
footer h3{font:600 var(--text-sm) var(--display);color:var(--fg);margin:18px 0 8px}footer li{margin:4px 0}
@media (pointer:coarse){nav a{min-block-size:38px}.seg-tabs button,.mcp-console-btns button,.swarm-step-btn,.js-ruler-notch,.js-screening-pin,.plate-motion-btn,.mcp-pill,.experiment .picker a,.experiment .picker button,.fl-jump-nav a{min-block-size:44px;display:inline-flex;align-items:center}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
</style></head>
<body>
<a class="sk" href="#main">Skip to content</a>
<header class="top"><nav aria-label="Primary"><b><a href="/"${!view ? ' aria-current="page"' : ""}>Jack Smyth</a></b>
<div class="bet-nav"><a href="/#differentiation"${!view ? ' class="on"' : ""}>The Essay</a><a href="/research"${view?.path === "/research" ? ' aria-current="page" class="on"' : ""}>Studies</a><a href="/experiments/field-lab"${view?.path === "/experiments/field-lab" ? ' aria-current="page" class="on"' : ""}>Living Lab</a></div>
<button type="button" class="cmd-trigger" id="cmd-open" aria-label="Open quick navigation">Jump</button>
<a class="nav-agent" href="/#mcp">Bring a question</a></nav></header>
<main id="main" tabindex="-1">
${view ? view.body : `
<section class="hero" data-agent-spec="ENTITY: schema.org/Person + Dataset · DISCOVERY: /llms.txt · /design.md · /.well-known/agent-card.json · /mcp">
  <div class="hero-frontispiece">
    <div class="hero-head">
      <h1>How machines see <em>brands</em>.</h1>
      <p class="lead">In 2025 I called agents the most important audience you’ll never meet. I was half right: they’re not the audience—they’re the medium billions of people now look through every month via AI Overviews and assistants. A brand is only as strong as what a machine can see in it. Marshall McLuhan showed the medium is the message; John Berger showed the frame changes what we value. AI is both a filter and a medium.</p>
    </div>
    <figure class="js-plate hero-plate">
      <div class="js-plate-frame">
        <img src="/plates/the-stack.jpg" alt="Halftone frontispiece: layered everyday objects compressed into one silhouette with a single Signal-Vermilion cut refusing to register." width="1080" height="810" fetchpriority="high" decoding="async">
      </div>
      <figcaption><strong>The Stack</strong> — Five rival packs layered into one silhouette; one concrete cue refuses to blend.</figcaption>
    </figure>
    <div class="hero-meta">
      <div class="hero-actions">
        <a class="btn" href="/#differentiation">Read the essay ↓</a>
        <a class="inline-link" href="/#mcp">Run your brand →</a>
      </div>
      <p class="hero-byline">Jack Smyth · Country Lead: Australia, <a href="https://thebrandtechgroup.com" rel="noopener">The Brandtech Group</a>.</p>
    </div>
  </div>
  <div class="hero-index" role="navigation" aria-label="Four transformations of meaning">
    <a href="/#differentiation"><span>I · Compression</span><strong>What survives?</strong></a>
    <a href="/#research"><span>II · Selection</span><strong>What makes the cut?</strong></a>
    <a href="/#multimodality"><span>III · Expansion</span><strong>What else is visible?</strong></a>
    <a href="/#anticipation"><span>IV · Translation</span><strong>Desire into choice?</strong></a>
  </div>
</section>

<section class="chapter" id="differentiation" data-bet="differentiation" data-agent-spec='MCP: get_positions({ bet: "differentiation" }) · BUILD: /experiments/facts-with-flair'>
  <div class="chapter-kicker">
    <div>
      <span class="chapter-num">I · Compression</span>
      <h2 class="chapter-title">What survives when a machine summarises you?</h2>
    </div>
  </div>
  <div class="essay-rhythm">
    <p>Across 33 brands in 10 categories, <strong>72% of distinctive website words never appeared</strong> in sampled AI answers, and in <strong>two-thirds</strong> of rival pairs a brand sounded closer to a competitor than to itself. Yet three Design Tools brands (including Canva and Figma) saw <strong>50% less overlap</strong>—where each stood for a clear buying job, AI sharpened them.</p>
    <p>John Berger showed why: inside a new frame, whatever sits beside an image rewrites its meaning. In an AI summary, rivals always sit beside you—generic claims let neighbours overwrite you.</p>
    <p class="essay-bridge">Losing exact words isn’t proof of lost meaning—models paraphrase. Still: how much of your distinction actually travels?</p>
    <details class="method-note">
      <summary>Method &amp; sample (1,369 answers · 33 brands)</summary>
      <p>Lexical absence is not proof of semantic loss. Generic public category prompts across ChatGPT, Claude, Gemini, and Perplexity via Brandtech’s Share of Model platform (Aug–Dec 2026); brand names and domains masked, rival co-mentions excluded, length-matched resampling. UK Baby Care also showed lower overlap (−28%); UK Breakdown Cover was already flat on its own sites. <a href="/ai-smoothing">Read full study</a> · <a href="/research#compression">Evidence &amp; nulls</a>.</p>
    </details>
  </div>
  <div class="js-scrubber spotlight" aria-label="Illustrative compression sketch">
    <div class="js-scrubber-grid">
      <figure class="js-plate">
        <div class="js-scrubber-stage">
          <img data-scrubber-plate-bottom src="/plates/the-stack-unstacked.jpg" alt="Distinct halftone everyday objects spaced cleanly apart across uncoated warm paper before compression." width="1080" height="810" loading="lazy" decoding="async">
          <img class="js-scrubber-plate-top" data-scrubber-plate-top src="/plates/the-stack.jpg" alt="Layered halftone everyday objects stacked into one muddy grey silhouette with a single razor-cut Signal-Vermilion bottle refusing to register." width="1080" height="810" loading="lazy" decoding="async">
        </div>
        <figcaption><span><strong>Plate I · The Stack</strong> — Generic claims collapse into grey; one sharp cue holds.</span></figcaption>
      </figure>
      <div class="js-scrubber-copy">
        <div class="js-scrubber-head">
          <h3>Watch distinctive copy flatten.</h3>
        </div>
        <p class="illustrative-note">Illustrative sketch · study average: 72% absent</p>
        <div class="seg-tabs js-scrubber-snaps" role="group" aria-label="Compression presets">
          <button type="button" data-scrubber-snap="0" aria-pressed="false">Original 0%</button>
          <button type="button" data-scrubber-snap="80" aria-pressed="true">Smoothed 80%</button>
          <button type="button" data-scrubber-snap="100" aria-pressed="false">Wallpaper 100%</button>
        </div>
        <span class="js-scrubber-metric" data-scrubber-metric aria-live="polite">80% smoothed · 4 of 5 cues flattened</span>
        <div class="js-scrubber-readout" data-scrubber-readout aria-live="polite">
          <span class="tok-smoothed">Quality</span> <span class="tok-smoothed">red wine,</span> <span class="tok-smoothed">carefully crafted,</span> <span class="tok-smoothed">offering a smooth, balanced finish,</span> <span class="tok-distinct">bottled unfined by three sisters in Marananga.</span>
        </div>
        <div class="js-scrubber-control">
          <label class="js-scrubber-hint" for="smoothing-scrubber">Scrub:</label>
          <input id="smoothing-scrubber" class="js-scrubber-range" type="range" min="0" max="100" value="80" step="20" data-scrubber-range>
          <div class="js-scrubber-ticks" aria-hidden="true"><span>0%</span><span>20%</span><span>40%</span><span>60%</span><span>80%</span><span>100%</span></div>
        </div>
        <div class="spotlight-foot">
          <a class="btn" href="/ai-smoothing">Read the AI Smoothing study →</a>
          <a class="inline-link" href="/experiments/facts-with-flair">8 real reframings →</a>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="chapter" id="research" data-agent-spec="LATEST RESEARCH: /research (.md) · /content-or-creator (.md) · /ai-smoothing (.md) · /back-2-brand (.md)">
  <div class="chapter-kicker">
    <div>
      <span class="chapter-num">II · Selection</span>
      <h2 class="chapter-title">What matters enough to make the shortlist?</h2>
    </div>
  </div>
  <div class="essay-rhythm">
    <p>Berger saw that publicity works by performing glamour to a buyer; in an AI medium, machines rarely take a brand’s own word for it—only <strong>8 of 412</strong> AI-cited videos in our 7-brand benchmark were brand-owned, while <strong>396</strong> came from independent creators and <strong>8</strong> from retailers or publishers (alongside 2,409 cited videos in our separate 38-brand Australian study).</p>
    <p class="essay-beat">The most useful thing a brand can say is something worth having someone else say.</p>
    <p>Within the same creators, direct answers won <strong>82%</strong> of pairs while polish showed no edge (<strong>50%</strong>). Mentioned isn’t chosen—and even when you’re named, the retailer often owns the hand-off: across 111 Australian grocery runs, assistants named multiple brands yet routed <strong>94.6%</strong> of shopping paths to Coles, Woolworths, or Aldi. In a <a href="#brxnd-exhibit">2025 airline benchmark</a> (reported, denominator unpublished), Delta appeared in <strong>91%</strong> of answers yet averaged <strong>rank 7</strong>—well outside a top-three shortlist.</p>
    <div class="person-proof" aria-label="Observed AU Meta Muse repeat-run and shopper-context playback">
      <div class="person-proof-head">
        <span class="person-proof-kicker">AU Meta Muse</span>
      </div>
      <div class="person-proof-controls">
        <div class="person-proof-row">
          <span class="person-proof-label">Test</span>
          <div class="seg-tabs" role="group" aria-label="Choose Meta Muse observation">
            <button type="button" data-person-ask="repeat" aria-pressed="true">Same prompt, asked twice</button>
            <button type="button" data-person-ask="context" aria-pressed="false">Different shopper context</button>
          </div>
        </div>
        <div class="person-proof-row">
          <span class="person-proof-label">View</span>
          <div class="seg-tabs" role="group" aria-label="Toggle run or shopper context">
            <button type="button" data-person-who="a" aria-pressed="true">Run 1</button>
            <button type="button" data-person-who="b" aria-pressed="false">Run 2</button>
          </div>
        </div>
      </div>
      <div class="person-proof-stage" aria-live="polite">
        <div class="person-proof-cell is-primary" data-person-primary>
          <span class="person-proof-cell-label" data-person-out-label>Active · Run 1</span>
          <span class="person-proof-val" data-person-out-val>#1 brand pick shifts</span>
          <span class="person-proof-status" data-person-out-note>no static shortlist</span>
        </div>
        <div class="person-proof-cell" data-person-compare>
          <span class="person-proof-cell-label" data-person-cmp-label>Run 1 ↔ Run 2</span>
          <span class="person-proof-val" data-person-cmp-val>Retailer routing · 79%</span>
          <span class="person-proof-status" data-person-cmp-note>stays steady across repeats</span>
        </div>
      </div>
      <p class="person-proof-foot" data-person-foot>Same prompt, asked twice → #1 brand pick shifts · no static shortlist.</p>
    </div>
    <p class="essay-bridge">Repeat runs didn’t hold a fixed #1 brand pick, while Coles-aligned shoppers were sent to Coles <strong>85–92%</strong> of the time and Woolworths-aligned shoppers to Woolworths <strong>80–93%</strong>. AI is both a filter and a medium—routing and composing answers on the spot rather than reading from a static directory, though whether models rewrite a single brand’s copy across personas remains an open test.</p>
    <details class="method-note">
      <summary>Method &amp; caveats (YouTube · Meta Muse)</summary>
      <p>Dec 2026 AU datasets: (1) 767 YouTube videos across 7 brands (412 AI-cited in this benchmark, alongside 2,409 cited videos in our separate 38-brand Australian study: 396 independent creators [96.1%], 8 brand channels [1.9%], and 8 retailers/publishers [1.9%]; reflects creator supply volume as well as selection); (2) 2,409 cited creator videos, 744 resolved 4-platform entities (779 with ad checks), 403 live IG/TikTok profiles, and 28 within-creator pairs from 113 scored videos (direct answer 82.1% win; polish 50.0% on its own rubric; authenticity flat; raw subscriber count showed no advantage; multi-platform credibility and commercial partnership signals associated with higher citation odds—strictly observational). Across 245 AU Meta Muse journeys (111 unbranded grocery runs), 94.6% of unbranded grocery queries routed to supermarkets (Coles, Woolworths, or Aldi): Coles-aligned shoppers were sent to Coles 85–92% of the time, and Woolworths-aligned shoppers to Woolworths 80–93%. Across 86 paired prompts repeated identically, retailer overlap held steady at 79% while #1 brand agreement stayed low (Cohen’s κ = 0.24—measuring run-to-run repeat instability, not per-person copy re-composition; holding one brand fixed across personas to measure copy re-composition remains an open test). Airline benchmark (Delta 91% mention rate / rank 7): reported in my BRXND 2025 talk; denominator unpublished, unverified. <a href="/research#selection">Full evidence &amp; nulls →</a></p>
    </details>
  </div>
  <div class="chapter-spread is-reversed">
    <div class="toc-research studies-anchor" id="studies">
      <div class="studies-subhead">Underlying studies</div>
      <article class="toc-row">
        <span class="toc-stat">82%</span>
        <div>
          <h3><a href="/content-or-creator">Content or creator?</a></h3>
          <p>Direct answers beat polish; multi-platform proof beats follower count.</p>
          <span class="r-meta">113 scored videos · 2,409 AU cited videos</span>
        </div>
      </article>
      <article class="toc-row">
        <span class="toc-stat">66%</span>
        <div>
          <h3><a href="/ai-smoothing">The AI Smoothing Test</a></h3>
          <p>Two-thirds sounded closer to a rival than to themselves; functional tools sharpened.</p>
          <span class="r-meta">1,369 answers · 10 categories · 44 pairs</span>
        </div>
      </article>
      <article class="toc-row">
        <span class="toc-stat">94.6%</span>
        <div>
          <h3><a href="/back-2-brand">B2A is really Back 2 Brand</a></h3>
          <p>Unbranded grocery runs route to supermarkets—leaving retailer routing dominant unless buyers ask by name.</p>
          <span class="r-meta">111 AU grocery runs · 245 journeys</span>
        </div>
      </article>
      <div class="studies-foot">
        <a href="/research">All 16 evidence records across 25 published sources →</a>
      </div>
    </div>
    <figure class="js-plate" data-motion-plate>
      <div class="js-plate-frame">
        <img src="/plates/the-mask.jpg" data-static-src="/plates/the-mask.jpg" data-animated-src="/plates/the-mask-animated.webp" alt="Heavy charcoal-black masking-tape crop overlay obscuring a crowded halftone contact sheet except for one razor-cut vermilion aperture revealing two sharp fragments." width="1080" height="810" loading="lazy" decoding="async">
      </div>
      <figcaption><span><strong>Plate II · The Mask</strong> — A crop blacks out the sheet; two or three proofs survive.</span><button type="button" class="plate-motion-btn" data-plate-motion aria-pressed="false">Pause motion</button></figcaption>
    </figure>
  </div>
</section>

<section class="chapter" id="multimodality" data-bet="multimodality" data-agent-spec='MCP: get_positions({ bet: "multimodality" }) · LAB: /experiments/field-lab/mcp'>
  <div class="chapter-kicker">
    <div>
      <span class="chapter-num">III · Expansion</span>
      <h2 class="chapter-title">What becomes visible when machines watch and listen?</h2>
    </div>
  </div>
  <div class="essay-rhythm">
    <p class="essay-beat">“Seeing comes before words,” John Berger wrote in 1972.</p>
    <p>Models are catching up. Given my 11-minute <a href="#brxnd-exhibit">BRXND talk</a> and its 11-word description, Gemini pulled on-screen charts and a Bud Light leaf-blower visual gag straight from the frames (<a href="https://www.linkedin.com/pulse/slop-seminal-different-pov-ai-video-jack-smyth-mcare/" rel="noopener"><em>Slop or seminal?</em> ↗</a>).</p>
    <p>In live retrieval today, speech still carries the signal: in our 16-pair AU pilot, spoken product trade-offs appeared <strong>2.3×</strong> more often in cited videos while lightweight keyframe checks showed no visual retrieval lift yet. <strong>Capability is visible; retrieval lift is still unproven</strong> until our proposed 12-ad <a href="/experiments/field-lab#exp-multimodal-increment">Transcript Blindfold Test</a> runs.</p>
    <blockquote class="fractal-callout">
      <span class="fractal-kicker">Open hypothesis</span>
      <p>If machines stitch cues across clips, could <strong>coherent fragments</strong> deepen a brand rather than flatten it?</p>
      <footer><a href="/experiments/field-lab#exp-fractal-fragments">Fragment test →</a> · <a href="/research#expansion">Evidence →</a></footer>
    </blockquote>
    <details class="method-note">
      <summary>Pilot method (16 AU pairs)</summary>
      <p>16 long-form within-creator pairs (3+ minutes) comparing spoken transcripts and eight sampled keyframes per video scored via lightweight keyframe checks (Qwen2.5-VL-3B). Spoken product trade-offs (“worth it”, “pros and cons”, “compared to”) appeared 2.3× more often per minute in cited videos (0.30 vs. 0.13 per minute; observational, not causal—distinct from multi-platform creator citation odds in Study II). Static visual checks showed no clear separation at pilot size: product-proof frames, on-screen spec overlays (12% vs. 12%), and brand visibility (88% vs. 88%) all stayed flat. <a href="/content-or-creator">Full study</a> · <a href="/research#expansion">Research Catalogue</a>.</p>
    </details>
  </div>
  <figure class="js-plate plate-strip" data-motion-plate>
    <div class="js-plate-frame">
      <img src="/plates/the-strip.jpg" data-static-src="/plates/the-strip.jpg" data-animated-src="/plates/the-strip-animated.webp" alt="Editorial halftone collage splicing a human eye, a 16mm optical audio waveform, a vermilion bar chart, and a mouth mid-sentence under one cobalt attention bracket." width="1200" height="675" loading="lazy" decoding="async">
    </div>
    <figcaption><span><strong>Plate III · The Strip</strong> — Eye, waveform, chart, and voice read as one surface.</span><button type="button" class="plate-motion-btn" data-plate-motion aria-pressed="false">Pause motion</button></figcaption>
  </figure>
  <div class="strip-legend" aria-label="Plate III four-channel key">
    <div><strong>01 · Eye</strong>Visual craft.</div>
    <div><strong>02 · Audio</strong>Spoken trade-offs.</div>
    <div><strong>03 · Chart</strong>On-screen proof.</div>
    <div><strong>04 · Voice</strong>Human advocacy.</div>
  </div>
  <div class="chapter-break">
    <details class="exhibit-drawer" id="brxnd-exhibit">
      <summary>What Gemini read in my BRXND talk</summary>
      <div class="js-screening spotlight">
        <div class="spotlight-bar">
          <div>
            <h3>Three moments absent from the 11-word YouTube description.</h3>
            <p>One model’s capability—not proof of live retrieval across every engine.</p>
          </div>
        </div>
        <div class="js-screening-grid">
          <div class="js-screening-room">
            <a class="js-screening-frame" href="https://www.youtube.com/watch?v=MHm_zAgki1s" rel="noopener" aria-label="Watch on YouTube · 11 min — Jack Smyth's BRXND LA 2025 talk: The Most Important Audience You'll Never Meet">
              <img src="/lab/brxnd-la-2025.jpg" alt="Jack Smyth presenting The Most Important Audience You'll Never Meet at BRXND Marketing X AI Conf LA 2025" width="1280" height="720" loading="lazy" decoding="async">
            </a>
            <div class="js-screening-bar">
              <span>BRXND LA 2025 · 11:22</span>
              <a href="https://www.youtube.com/watch?v=MHm_zAgki1s" rel="noopener">Watch full talk ↗</a>
            </div>
          </div>
          <div class="js-screening-pins">
            <div class="flair-col-label">Inspect extracted timestamps</div>
            <div class="js-screening-pin-list" role="group" aria-label="Annotated moments in BRXND LA 2025 talk">
              <button type="button" class="js-screening-pin" data-screening-pin="p1" aria-pressed="true">05:12 · Shortlist cut-off</button>
              <button type="button" class="js-screening-pin" data-screening-pin="p2" aria-pressed="false">06:01 · Model gap</button>
              <button type="button" class="js-screening-pin" data-screening-pin="p3" aria-pressed="false">10:45 · Visual gag</button>
            </div>
            <div class="js-screening-excerpt" data-screening-panel="p1">
              <h4>05:12 · Delta’s 91% mention rate vs. rank 7</h4>
              <p>On-screen chart from a 2025 airline benchmark (reported in my BRXND 2025 talk; denominator unpublished, unverified): Delta appeared in 91% of answers yet averaged rank 7—well outside a typical top-three shortlist.</p>
              <a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=312s" rel="noopener">Jump to 05:12 ↗</a>
            </div>
            <div class="js-screening-excerpt" data-screening-panel="p2" hidden>
              <h4>06:01 · American Airlines’ Llama vs. Gemini gap</h4>
              <p>Stacked bar chart read straight from the frame shows a wide Llama 3.1 share versus a sliver in Gemini 1.5.</p>
              <a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=361s" rel="noopener">Jump to 06:01 ↗</a>
            </div>
            <div class="js-screening-excerpt" data-screening-panel="p3" hidden>
              <h4>10:45 · Bud Light leaf-blower visual gag</h4>
              <p>Gemini identifies the physical gag of leaf-blowing guests out of a party and critiques its comedic timing.</p>
              <a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=645s" rel="noopener">Jump to 10:45 ↗</a>
            </div>
          </div>
        </div>
      </div>
    </details>
    <div class="lab-bridge">
      <p>Open questions tested in public—nulls included.</p>
      <a class="btn ghost" href="/experiments/field-lab">Living Lab →</a>
    </div>
  </div>
</section>

<section class="chapter" id="anticipation" data-bet="anticipation" data-agent-spec='MCP: get_positions({ bet: "anticipation" }) · ACTION MCP: /experiments/leaderbored/mcp'>
  <div class="chapter-kicker">
    <div>
      <span class="chapter-num">IV · Translation</span>
      <h2 class="chapter-title">How does human desire become choice—or action?</h2>
    </div>
  </div>
  <div class="essay-rhythm">
    <p class="essay-beat">Every time someone asks an assistant a category question, the model edits your brand on the fly. You don’t control that edit. You control the footage.</p>
    <p>Every product page, creator clip, and brand film is a brief the machine composes from. McLuhan showed new media change the environment; optimising only for blue links treats an active medium like a directory.</p>
    <p>Human desire comes first. Ask for <em>“a good moisturiser”</em> and AI guesses from clichés. Ask for <em>“that unfragranced chemist moisturiser my sister swears by”</em>—when AI suggests a cheaper substitute, does the shopper accept it, or push back?</p>
    <p>Berger diagnosed how publicity manufactures desire. In an AI medium, that splits into <strong>Berger’s paradox</strong>: brand building creates the pull to ask by name, while independent voices supply the proof machines check.</p>
    <p class="essay-bridge">Equity shows up when a shopper refuses the swap. We haven’t measured that in an AI checkout yet—a buyer-choice study is next. Build brands that <strong>people want and machines understand</strong>—so buyers ask for yours.</p>
  </div>
  <div class="chapter-spread">
    <figure class="js-plate">
      <div class="js-plate-frame">
        <img src="/plates/the-fan.jpg" alt="Riveted printer's swatch-fan of heavy grey cliché strips clustered tightly together with one crisp Signal-Vermilion slip pulled upward in cobalt brackets." width="1080" height="810" loading="lazy" decoding="async">
      </div>
      <figcaption><span><strong>Plate IV · The Fan</strong> — Clichés fan in grey; one distinctive slip pulls clear.</span></figcaption>
    </figure>
    <aside class="spotlight spotlight-lb">
      <h3>Asset → Machine Brief.</h3>
      <div class="brief-tool" aria-label="Interactive asset to machine brief instrument">
        <div class="brief-group">
          <span class="brief-group-label">Asset</span>
          <div class="seg-tabs" role="group" aria-label="Choose source asset">
            <button type="button" data-brief-asset="page" aria-pressed="true">Product page</button>
            <button type="button" data-brief-asset="creator" aria-pressed="false">Creator video</button>
            <button type="button" data-brief-asset="film" aria-pressed="false">Brand film</button>
          </div>
        </div>
        <div class="brief-group">
          <span class="brief-group-label">Buyer</span>
          <div class="seg-tabs" role="group" aria-label="Choose person asking">
            <button type="button" data-brief-person="dry" aria-pressed="true">Dry skin</button>
            <button type="button" data-brief-person="sensitive" aria-pressed="false">Sensitive skin</button>
          </div>
        </div>
        <div class="brief-stage" aria-live="polite">
          <div class="brief-row is-dropped">
            <span class="brief-row-label">Dropped</span>
            <p data-brief-dropped>“Deeply nourishing hydration for radiant, modern skin.”</p>
          </div>
          <div class="brief-row is-composed">
            <span class="brief-row-label">Composed</span>
            <p data-brief-composed>5% urea + ceramides, fragrance-free; heavy balm for cracked winter skin, not under makeup.</p>
          </div>
          <div class="brief-row is-sub">
            <span class="brief-row-label">Substitution</span>
            <p data-brief-sub>Shopper remembers the winter-balm fit and refuses a generic swap.</p>
          </div>
        </div>
      </div>
      <div class="spotlight-foot">
        <a class="btn" href="/#mcp">Run your brand →</a>
        <div class="spotlight-links">
          <a class="inline-link" href="/experiments/facts-with-flair">Facts with Flair →</a>
          <a class="inline-link" href="/experiments/leaderbored">Leaderbored →</a>
        </div>
      </div>
    </aside>
  </div>
</section>

<section class="monday-strip" aria-labelledby="monday-title">
  <p class="gem-signature">I call this <strong>Generative Engine Marketing (GEM)</strong>, not Generative Engine Optimisation (GEO)—backing three compounding levers: <strong>brand media</strong> (so buyers refuse the substitute), <strong>creator partnership ads</strong> (so independent voices prove trade-offs), and <strong>retail media</strong> (where assistants hand off).</p>
  <div class="monday-head">
    <span class="chapter-num">In practice</span>
    <h2 id="monday-title">Three moves before Monday.</h2>
  </div>
  <ol class="monday-grid">
    <li><span class="monday-num">01</span><p>Test one hero product against a rival in three models—cut every line of category wallpaper.</p></li>
    <li><span class="monday-num">02</span><p>Give creators honest trade-offs to prove out loud, not a brand monologue.</p></li>
    <li><span class="monday-num">03</span><p>Treat every video, pack, and page as a brief machines re-compose from—and win the retail or aggregator hand-off.</p></li>
  </ol>
</section>

<section id="mcp" data-agent-spec="TRANSPORT: Streamable HTTP · AUTH: none (read-only) · TOOLS: 8 (including see_your_brand) · PROTOCOLS: MCP, A2A 1.0, Poppy 1.0, OpenAPI, WebMCP">
<h2>Try it on your brand.</h2>
<p class="rules">Test any brand against the <a href="/research">Research Catalogue</a> in ChatGPT or Claude.</p>

<div class="mcp-console">
  <div class="mcp-console-top">
    <strong>Run the four lenses</strong>
    <span class="mcp-console-badge">Free · No setup</span>
  </div>
  <p class="mcp-plain-desc">One action, one overlooked question, one test. <span class="mcp-qualifier">${esc(DEMO_ILLUSTRATIVE_QUALIFIER)}</span></p>
  <form class="mcp-brand-form" id="mcp-brand-form">
    <label class="mcp-field-label" for="mcp-brand-input">1. Brand</label>
    <input id="mcp-brand-input" class="mcp-brand-input" type="text" value="${esc(DEFAULT_DEMO_BRAND)}" placeholder="Type any brand (e.g. ${esc(DEMO_BRAND_PILLS.join(", "))}…)" autocomplete="off" maxlength="80">
  </form>
  <div class="mcp-brand-pills" role="group" aria-label="Pick an example brand">
    <span class="mcp-pills-label">Examples:</span>
    ${DEMO_BRAND_PILLS.map((pill, i) => `<button type="button" class="mcp-pill" data-brand-pill="${esc(pill)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(pill)}</button>`).join("\n    ")}
  </div>
  <div class="mcp-step-label">2. Open or copy</div>
  <div class="mcp-launch-row">
    <a class="btn" id="mcp-open-chatgpt" href="${esc(buildChatGptUrl(DEFAULT_DEMO_BRAND, base))}" target="_blank" rel="noopener">Open in ChatGPT ↗</a>
    <a class="btn ghost" id="mcp-open-claude" href="${esc(buildClaudeUrl(DEFAULT_DEMO_BRAND, base))}" target="_blank" rel="noopener">Open in Claude ↗</a>
    <button type="button" class="btn ghost" id="mcp-copy-brief">Copy brief</button>
  </div>
  <p class="mcp-launch-footnote" id="mcp-prompt-status">Links open public study pages in your assistant (they do not install or connect MCP automatically).</p>
  <details class="mcp-copy-drawer">
    <summary>Copy a brand check or connect your AI assistant</summary>
    <div class="mcp-copy-drawer-body">
      <div class="mcp-copy-actions">
        <button type="button" class="btn ghost" id="mcp-copy-nomcp">Copy prompt (works in any chat)</button>
        <button type="button" class="btn ghost" id="mcp-copy-prompt">Copy prompt for connected assistants</button>
      </div>
      <pre class="mcp-prompt-box" tabindex="0" aria-label="Custom AI prompt"><code id="mcp-prompt-preview">${esc(buildMcpPrompt(DEFAULT_DEMO_BRAND, `${base}/mcp`))}</code></pre>
    </div>
  </details>
</div>

<div class="ask" role="search">
  <h2>Search the evidence</h2>
  <p>Try “where might I be wrong” or “YouTube”.</p>
  <form id="f" toolautosubmit toolname="search_knowledge_form" tooldescription="Search Jack Smyth's source-backed evidence, counterarguments, positions and work." action="/search" method="get"><input id="q" name="q" aria-label="Search the evidence" toolparamdescription="Keywords for Jack's evidence, counterarguments, profile, positions, apps and writing." placeholder="e.g. evidence against compression, persona routing, YouTube, Flint…" autocomplete="off" minlength="2" maxlength="200" required><button type="submit">Search</button></form>
  <div id="answer" aria-live="polite"></div>
</div>

<div class="archive-drawer">
  <details id="three-bets">
    <summary>Writing, archive &amp; experiments</summary>
    <div class="archive-drawer-inner">
      <p class="rules">Earlier versions grouped this work under <strong>Differentiation</strong>, <strong>Multimodality</strong>, and <strong>Anticipation</strong>. Full archive: <a href="/research">Research Catalogue</a> · <a href="/knowledge.json">/knowledge.json</a> · <a href="/llms.txt">/llms.txt</a>.</p>
      <p class="rules"><strong>External:</strong> <a href="https://hbr.org/2025/06/forget-what-you-know-about-seo-heres-how-to-optimize-your-brand-for-llms" rel="noopener">Harvard Business Review</a> (owner-reported) · <a href="https://www.thedrum.com/open-mic/the-b2a-revolution-why-your-brand-must-win-over-ai-agents" rel="noopener">The Drum</a> · <a href="https://www.adweek.com/media/marketers-new-metric-share-of-model-llms/" rel="noopener">ADWEEK</a> · <a href="https://www.youtube.com/watch?v=MHm_zAgki1s" rel="noopener">BRXND LA</a>.</p>
      <p class="rules"><strong>Experiments:</strong> <a href="/experiments/field-lab">Living Lab</a> · <a href="/experiments/facts-with-flair">Facts with Flair</a> · <a href="/experiments/leaderbored">Leaderbored</a> (<a href="https://jacksmyth.fyi/experiments/leaderbored.md">leaderbored.md</a>).</p>
    </div>
  </details>

  <details class="mcp-dev-drawer">
    <summary>Connect your AI assistant (for developers)</summary>
    <div class="archive-drawer-inner">
      <div class="mcp-copy-row">
        <code id="mcpurl">${esc(base)}/mcp</code>
        <button class="btn ghost copy" data-copy="MCP_URL" type="button">Copy link</button>
      </div>
      <div class="mcp-dev-console">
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
      <pre tabindex="0" aria-label="MCP client configuration"><code>{ "mcpServers": { "jack-smyth": { "type": "http", "url": "${esc(base)}/mcp" } } }</code></pre>
      <aside class="species-pulse" id="species-pulse" aria-label="Live monthly human and AI agent readership">
        <span><strong>Readership</strong> · Humans: <strong id="pulse-humans">—</strong> · Agents: <strong id="pulse-agents">—</strong></span>
        <span class="pulse-bar" id="pulse-bar" aria-hidden="true">█████░░░░░</span>
        <span>Top: <strong id="pulse-bots">Listening…</strong> · <span id="pulse-cwv">Zero-PII</span></span>
      </aside>
      <p class="rules">8 read-only tools. Discovery: <a href="/research.md">research.md</a> · <a href="/llms.txt">llms.txt</a> · <a href="/knowledge.json">knowledge.json</a> · <a href="/openapi.json">openapi.json</a> · <a href="/.well-known/agent-card.json">A2A</a> · <a href="/.well-known/poppy.json">Poppy</a> · <a href="/protocols.json">protocols</a> · <a href="/design.md">design.md</a>.</p>
      <p class="rules" id="webmcp-state" role="status">Transactional MCPs: <a href="/experiments/field-lab#guardrails">Living Lab</a> · <a href="/experiments/leaderbored#for-agents">Leaderbored</a> · <a href="/.well-known/feedback-mcp.json">Feedback</a>.</p>
    </div>
  </details>
</div>
</section>

<section id="work-with-me" class="work-cta">
  <div class="surface">
    <div>
      <h2>Pull up a chair.</h2>
      <p>The sharpest parts came from marketers pushing back. Have a counterexample or brand to test?</p>
    </div>
    <div class="actions">
      <a class="btn" href="https://linkedin.com/in/jtsmyth" rel="noopener">Write on LinkedIn →</a>
      <a class="btn ghost" href="/research">Research Catalogue →</a>
    </div>
  </div>
</section>
`}
</main>
<footer>
<div${!view ? ' id="sources"' : ""}>
  <p><strong>How machines see brands.</strong> <a href="/#differentiation">Compression</a> · <a href="/#research">Selection</a> · <a href="/#multimodality">Expansion</a> · <a href="/#anticipation">Translation</a> · <a href="/research">Studies</a> · <a href="/experiments/field-lab">Living Lab</a> · <a href="/design.md">Design</a> · <a href="/brand.css">Stylesheet</a> · <a href="/privacy">Privacy</a></p>
  <p><strong>Sources:</strong> 16 structured evidence records across ${SOURCES.length - 1} published sources (<a href="/research">Catalogue</a> · <a href="/knowledge.json">JSON</a> · <a href="/llms.txt">llms.txt</a>).${!view ? " “Billions”: Google’s 1.5B–2B+ monthly AI Overviews plus assistants. Frame: Marshall McLuhan (1964), John Berger (1972). Endpoints aid discovery, not guaranteed inclusion." : ""}</p>
</div>
</footer>
<script nonce="${nonce}">
const f=document.getElementById('f'),a=document.getElementById('answer');
async function rpc(method,params){const r=await fetch('/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});const t=await r.text();const line=t.split('\\n').find(l=>l.startsWith('data:'));return JSON.parse(line?line.slice(5):t)}
async function runSearch(){a.style.display='block';a.textContent='Searching…';
try{const r=await rpc('tools/call',{name:'search',arguments:{query:f.q.value,limit:6}});const d=JSON.parse(r.result.content[0].text);
if(!d.results.length){a.textContent='No matches. Try broader terms.';return d}
a.innerHTML=d.results.map(h=>{const i=h.item;const t=h.type==='source'?i.title:h.type==='work'?i.title+' — '+i.summary:h.type==='evidence'?i.metric+': '+i.value+' — '+i.statement:h.type==='hypothesis'||h.type==='worldview'?i.title+' — '+i.statement:h.type==='lens'?i.title+' ('+i.plate+'): '+i.question+' — '+i.summary:h.type==='lens_counterargument'?i.lens+': '+i.strongest_counterargument:(i.text||'');const badge=i.epistemic_status||i.label||'';const s=(i.sources||[]).filter(x=>x.url&&!x.url.startsWith('about:')).map(x=>'<a href="'+x.url+'" rel="noopener">'+(x.publisher||x.title)+'</a>').join(' · ')||(i.source_url?'<a href="'+i.source_url+'" rel="noopener">source</a>':h.type==='source'?'<a href="'+i.url+'" rel="noopener">open</a>':'');
return '<div class="hit"><small>'+h.type+(badge?' · '+badge:'')+'</small><div>'+t.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'})[c])+'</div><small>'+s+'</small></div>'}).join('');return d}catch(err){a.textContent='Search failed.';return {error:'Search failed'}}}
if(f)f.addEventListener('submit',e=>{e.preventDefault();const result=runSearch();if(e.agentInvoked&&typeof e.respondWith==='function')e.respondWith(result)});
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.origin+'/mcp');b.textContent='Copied';}catch{b.textContent='Select endpoint to copy';}setTimeout(()=>b.textContent='Copy',1800)}));
try{localStorage.removeItem('js-lens')}catch{}
const secs=[...document.querySelectorAll('#differentiation,#studies,#multimodality,#anticipation,#mcp')],links=[...document.querySelectorAll('header nav a')];
if ('IntersectionObserver' in window) { const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const target=(e.target.id==='differentiation'||e.target.id==='studies'||e.target.id==='multimodality'||e.target.id==='anticipation')?'/#differentiation':'/#'+e.target.id;links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')===target))}}),{rootMargin:'-40% 0px -55% 0px'}); secs.forEach(s=>observer.observe(s)); }
const topHdr=document.querySelector('header.top');
if(topHdr){const onScroll=()=>{if(window.scrollY>8)topHdr.setAttribute('data-scrolled','true');else topHdr.removeAttribute('data-scrolled')};onScroll();window.addEventListener('scroll',onScroll,{passive:true})}
</script>
<dialog id="cmd-palette" class="cmd-palette" closedby="any" aria-labelledby="cmd-title">
  <div class="cmd-head">
    <h2 id="cmd-title">Quick Navigation</h2>
    <form method="dialog"><button type="submit" value="close">Close</button></form>
  </div>
  <div class="cmd-search-wrap">
    <label class="sk" for="cmd-filter">Filter commands</label>
    <input id="cmd-filter" type="search" placeholder="Jump to a study, experiment, or endpoint…" autocomplete="off" autofocus>
  </div>
  <div class="cmd-list">
    <a class="cmd-item" data-cmd-item href="/research"><span>Research Catalogue</span><code>/research.md</code></a>
    <a class="cmd-item" data-cmd-item href="/content-or-creator"><span>Content or creator?</span><code>/content-or-creator.md</code></a>
    <a class="cmd-item" data-cmd-item href="/ai-smoothing"><span>The AI Smoothing Test</span><code>/ai-smoothing.md</code></a>
    <a class="cmd-item" data-cmd-item href="/back-2-brand"><span>B2A is really Back 2 Brand</span><code>/back-2-brand.md</code></a>
    <a class="cmd-item" data-cmd-item href="/experiments/field-lab"><span>Living Lab</span><code>field_lab_get_cycle</code></a>
    <a class="cmd-item" data-cmd-item href="/experiments/facts-with-flair"><span>Facts with Flair</span><code>w-fwf</code></a>
    <a class="cmd-item" data-cmd-item href="/experiments/leaderbored"><span>Leaderbored</span><code>leaderbored_catalog</code></a>
    <a class="cmd-item" data-cmd-item href="/design.md"><span>Design Canon</span><code>/design.md</code></a>
    <button type="button" class="cmd-item" data-cmd-item data-cmd-action="copy-mcp"><span>Copy MCP URL</span><code>/mcp</code></button>
    <a class="cmd-item" data-cmd-item href="/#mcp"><span>Bring a question</span><code>see_your_brand</code></a>
    <a class="cmd-item" data-cmd-item href="/llms.txt"><span>Markdown index</span><code>/llms.txt</code></a>
    <a class="cmd-item" data-cmd-item href="/.well-known/poppy.json"><span>Poppy 1.0</span><code>poppy.json</code></a>
    <a class="cmd-item" data-cmd-item href="/.well-known/agent-card.json"><span>A2A 1.0 Card</span><code>agent-card.json</code></a>
  </div>
</dialog>
<script src="/webmcp.js" defer></script>
<script src="/telemetry.js" defer></script>
<script src="/home-ui.js?v=${HOME_UI_VER}" defer></script>
${view?.script ? `<script src="${esc(view.script)}" defer></script>` : ""}
${agentationEnabled ? `<script src="/__dev/agentation.js" defer></script>` : ""}
</body></html>`;
}
