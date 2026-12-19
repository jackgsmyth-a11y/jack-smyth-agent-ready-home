import { createHash } from "node:crypto";
import { SITE, WORKS, sourceRefs } from "./knowledge.js";
import { homeClientScript } from "./home-client.js";
import { renderLifecycleFramework, renderPlateI, renderPlateII, renderPlateIII, renderPlateIV, renderWayfinderRail, stageIcon } from "./plates.js";
import { STANDALONE_TOOLS } from "./standalone-tools.js";

export const HOME_UI_VER = createHash("sha256").update(homeClientScript).digest("hex").slice(0, 8);

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export interface PageView {
  path: string;
  title: string;
  description: string;
  body: string;
  side?: "seeing" | "making";
  agentHref?: string;
  isStudy?: boolean;
}

const CRITICAL_CSS = `
@font-face{font-family:"DM Sans";font-style:normal;font-weight:400 800;font-display:swap;src:url("/fonts/dmsans-9fea608a94.woff2") format("woff2")}
@font-face{font-family:"Space Grotesk";font-style:normal;font-weight:400 700;font-display:swap;src:url("/fonts/spacegrotesk-0640890476.woff2") format("woff2")}
@font-face{font-family:"DM Mono";font-style:normal;font-weight:400;font-display:swap;src:url("/fonts/dmmono-e1896b13b2.woff2") format("woff2")}

@media (prefers-reduced-motion:no-preference){
  @view-transition{navigation:auto}
  ::view-transition-old(root){animation:180ms ease-out both vt-out}
  ::view-transition-new(root){animation:220ms ease-out both vt-in}
}
@keyframes vt-out{to{opacity:0}}
@keyframes vt-in{from{opacity:0}}

:root{
  color-scheme:light;
  --paper:#F5F0E6;--bg:#F5F0E6;--plate:#EBE4D5;--surface:#FDFBF7;
  --fg:#161513;--body-ink:#4B4740;--mut:#59544C;--line:#D4CCBD;
  --vermilion:#B82C15;--vermilion-plate:#C9351C;--vermilion-wash:rgba(201,53,28,.12);
  --cobalt:#1D3A7A;--cobalt-wash:rgba(29,58,122,.11);--sage:#2C6B4F;
  --inv-bg:#11100E;--inv-fg:#F5F0E6;--inv-vermilion:#FF6B52;
  --sans:"DM Sans",ui-sans-serif,system-ui,-apple-system,sans-serif;
  --display:"Space Grotesk",var(--sans);
  --mono:"DM Mono",ui-monospace,SFMono-Regular,Menlo,monospace;
  --ease:cubic-bezier(0.22,1,0.36,1);
}
:root[data-side="making"]{
  color-scheme:dark;
  --paper:#11100E;--bg:#11100E;--plate:#1A1815;--surface:#1F1D19;
  --fg:#F5F0E6;--body-ink:#CFC7B8;--mut:#A1998B;--line:#302C26;
  --vermilion:#FF6B52;--vermilion-plate:#FF6247;--vermilion-wash:rgba(255,98,71,.16);
  --cobalt:#7BA4FF;--cobalt-wash:rgba(123,164,255,.16);--sage:#5CD69C;
  --inv-bg:#F5F0E6;--inv-fg:#161513;--inv-vermilion:#B82C15;
}

*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:114px}
body{margin:0;background:var(--bg);color:var(--fg);font:400 1rem/1.65 var(--sans);font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;overflow-wrap:break-word}
h1,h2,h3,h4{font-family:var(--display);font-weight:600}
h1,h2,h3{text-wrap:balance}p{text-wrap:pretty}
:where(a,code){overflow-wrap:anywhere}
a{color:inherit;text-decoration-color:var(--vermilion);text-underline-offset:3px}
a:hover{color:var(--vermilion)}
:focus-visible{outline:2px solid var(--cobalt);outline-offset:3px}
::selection{background:var(--vermilion-wash);color:var(--fg)}
.sk{position:absolute;left:-999px}.sk:focus{left:12px;top:12px;background:var(--cobalt);color:#FDFBF7;padding:8px 12px;z-index:9}

/* Streamlined 3-element header — locked 60px height from 320px to 1440px */
header.top{position:sticky;top:0;z-index:20;height:60px;background:color-mix(in srgb,var(--bg) 95%,transparent);border-bottom:1px solid var(--line);backdrop-filter:blur(8px)}
.primary-nav{max-width:1120px;height:100%;margin:auto;padding:0 20px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px}
.brand-home{justify-self:start;font:700 1.15rem/1 var(--display);letter-spacing:-.04em;text-decoration:none;color:var(--fg);padding:6px 0;min-height:36px;display:inline-flex;align-items:center;white-space:nowrap}
.brand-home:hover{color:var(--vermilion)}
.side-switch{justify-self:center;display:inline-flex;align-items:center;padding:3px;border:1px solid var(--fg);border-radius:2px;background:var(--surface);gap:2px}
.side-switch a{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:5px 14px;font:600 0.875rem/1 var(--sans);text-decoration:none;color:var(--mut);border-radius:1px;white-space:nowrap;transition:background-color 160ms var(--ease),color 160ms var(--ease)}
.side-switch a:hover{color:var(--fg)}
.side-switch a[aria-current="page"]{background:var(--fg);color:var(--bg)}
.side-switch a[aria-current="page"]::after{content:"";position:absolute;inset:auto 8px 3px;border-bottom:2px solid var(--vermilion-plate)}
.nav-mcp{justify-self:end;font:500 0.8125rem/1 var(--mono);color:var(--mut);text-decoration:none;padding:7px 10px;border:1px solid var(--line);border-radius:2px;background:var(--surface);white-space:nowrap;min-height:34px;display:inline-flex;align-items:center}
.nav-mcp:hover{color:var(--fg);border-color:var(--fg)}
@media (max-width:520px){
  .primary-nav{padding:0 12px;gap:8px}
  .brand-home{font-size:1rem}
  .side-switch{padding:2px}
  .side-switch a{padding:4px 11px;font-size:0.8125rem;min-height:32px}
  .nav-mcp{padding:5px 8px;font-size:0.75rem;min-height:32px}
}
@media (pointer:coarse){
  .btn,button:not(.p4-term):not(.p1-stop-btn),.sp-pill,.press-btn,.mk-index a{min-block-size:42px}
  .p1-stop-btn{min-block-size:38px}
  .fw-range{min-height:44px}
}

main{max-width:1120px;margin:auto;padding:0 20px}
code,pre{font-family:var(--mono)}
code{background:var(--plate);padding:2px 5px;border-radius:2px;font-size:.9em}
pre code{background:none;padding:0}
.btn,button{background:var(--fg);color:var(--bg);border:1px solid var(--fg);border-radius:2px;padding:10px 16px;font:600 0.875rem/1.1 var(--sans);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px;transition:background-color 160ms var(--ease),color 160ms var(--ease),border-color 160ms var(--ease)}
.btn:hover,button:hover{background:var(--vermilion-plate);border-color:var(--vermilion-plate);color:#FDFBF7}
.btn.ghost,button.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
.btn.ghost:hover,button.ghost:hover{border-color:var(--fg);background:var(--plate);color:var(--fg)}

/* Side A: Ways of Seeing */
.fw-essay{max-width:860px;margin:0 auto;padding:32px 0 64px}
.fw-open{padding-bottom:32px;border-bottom:1.5px solid var(--fg)}
.fw-open h1{font-size:clamp(2.45rem,7.8vw,5rem);line-height:.96;letter-spacing:-.045em;margin:0 0 22px;color:var(--fg)}
.fw-open p{font-size:1.1rem;line-height:1.66;color:var(--body-ink);margin:0 0 14px;max-width:60ch}
.fw-open p.fw-hook{font-size:1.18rem;color:var(--fg);font-weight:500}
.fw-open p.fw-q{font-family:var(--display);font-size:clamp(1.2rem,2.4vw,1.45rem);font-weight:600;color:var(--fg);margin:20px 0 18px;letter-spacing:-.02em}
.fw-open .fw-byline{font:400 .84rem/1.5 var(--mono);color:var(--mut);margin:22px 0 0;padding-top:14px;border-top:1px solid var(--line);max-width:none}

/* CMO Linear Visual Lifecycle Loop Framework */
.lc-framework{margin:0;border:1px solid var(--fg);background:var(--surface);padding:15px 18px 13px}
.lc-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px 16px;margin-bottom:12px}
.lc-title{font:600 0.94rem/1.2 var(--display);color:var(--fg);letter-spacing:-.01em}
.lc-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.lc-step{position:relative;display:flex;flex-direction:column;justify-content:flex-start;padding:13px 13px 11px;border:1px solid var(--line);background:var(--bg);text-decoration:none;color:var(--fg);transition:border-color 180ms var(--ease),transform 180ms var(--ease),background-color 180ms var(--ease)}
.lc-step:hover,.lc-step:focus-visible{border-color:var(--fg);background:var(--surface);transform:translateY(-2px);color:var(--fg)}
.lc-step-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px}
.lc-num{font:700 0.8125rem/1 var(--mono);color:var(--vermilion);letter-spacing:.03em}
.lc-icon{display:block;width:40px;height:26px;color:var(--fg);flex-shrink:0}
.lc-name{display:block;font:700 1.02rem/1.15 var(--display);letter-spacing:-.02em;color:var(--fg);margin-bottom:3px}
.lc-q{display:block;font:500 0.75rem/1.3 var(--mono);color:var(--mut);margin-bottom:9px}
.lc-sowhat{margin:0 0 12px!important;font:400 0.86rem/1.48 var(--sans)!important;color:#2E2B26!important;max-width:none!important}
.lc-jump{display:block;margin-top:auto;font:600 0.72rem/1 var(--mono);color:var(--vermilion);padding-top:8px;border-top:1px solid var(--line)}
.lc-step:hover .lc-jump{text-decoration:underline}
.lc-arrow{position:absolute;right:-11px;top:24px;z-index:2;width:12px;height:16px;display:flex;align-items:center;justify-content:center;font:700 0.78rem/1 var(--mono);color:var(--vermilion);background:var(--surface);pointer-events:none;animation:lc-step-pulse 4.8s ease-in-out infinite}
.lc-arrow-1{animation-delay:0s}
.lc-arrow-2{animation-delay:1.1s}
.lc-arrow-3{animation-delay:2.2s}
.lc-return{display:flex;align-items:center;gap:10px;margin-top:12px;padding-top:11px;border-top:1px dashed var(--line);font:400 0.8125rem/1.45 var(--mono);color:var(--body-ink)}
.lc-return strong{color:var(--fg);font-weight:600}
.lc-return-svg{width:28px;height:16px;flex-shrink:0;animation:lc-step-pulse 4.8s ease-in-out 3.3s infinite}
@keyframes lc-step-pulse{0%,62%,100%{opacity:.42;transform:translateX(0)}22%{opacity:1;transform:translateX(2px)}}
@media (max-width:860px){
  .lc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .lc-arrow{display:none}
}
@media (max-width:560px){
  .lc-framework{padding:14px 14px 12px}
  .lc-grid{grid-template-columns:1fr;gap:0;border-left:2px solid var(--vermilion-plate);padding-left:12px}
  .lc-step{padding:11px 0;border:0;border-bottom:1px solid var(--line);background:transparent}
  .lc-step:last-child{border-bottom:0}
  .lc-step:hover,.lc-step:focus-visible{transform:none;background:transparent}
  .lc-step-top{margin-bottom:5px}
  .lc-sowhat{margin-bottom:6px!important}
  .lc-jump{border-top:0;padding-top:2px}
  .lc-return{font-size:0.76rem;align-items:flex-start}
}

/* Sticky Lifecycle Wayfinder Rail (persistent desktop & mobile context locked flush under 60px header) */
.fw-rail{position:fixed;left:0;right:0;top:60px;z-index:19;background:color-mix(in srgb,var(--bg) 96%,transparent);border-bottom:1px solid var(--line);backdrop-filter:blur(8px);opacity:0;transform:translateY(-6px);pointer-events:none;transition:opacity 180ms var(--ease),transform 180ms var(--ease)}
.fw-rail[data-visible="1"]{opacity:1;transform:translateY(0);pointer-events:auto}
.fw-rail-inner{max-width:860px;margin:0 auto;padding:0 20px;display:flex;align-items:center;justify-content:space-between;gap:8px;height:40px}
.wf-steps{display:flex;align-items:center;gap:4px;min-width:0;flex:1}
.wf-link{position:relative;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:6px 10px;text-decoration:none;color:var(--mut);font:500 0.78rem/1 var(--mono);border-radius:2px;white-space:nowrap;transition:color 140ms ease,background-color 140ms ease}
.wf-link:hover{color:var(--fg);background:var(--plate)}
.wf-link[aria-current="location"]{color:var(--fg);font-weight:600;background:var(--surface)}
.wf-link[aria-current="location"]::after{content:"";position:absolute;left:8px;right:8px;bottom:2px;height:2px;background:var(--vermilion-plate)}
.wf-icon{width:18px;height:12px;flex-shrink:0;color:currentColor}
.wf-num{color:var(--vermilion);font-weight:700}
.wf-top{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:30px;padding:4px 9px;text-decoration:none;color:var(--mut);border:1px solid var(--line);border-radius:2px;background:var(--surface);font:500 0.75rem/1 var(--mono);flex-shrink:0;white-space:nowrap}
.wf-top:hover{color:var(--fg);border-color:var(--fg)}
@media (max-width:640px){
  .fw-rail-inner{padding:0 12px;height:42px;gap:6px}
  .wf-steps{gap:2px;justify-content:space-between}
  .wf-link{min-height:36px;padding:6px 7px;gap:4px;font-size:0.74rem}
  .wf-link:not([aria-current="location"]) .wf-name{display:none}
  .wf-top{min-width:34px;min-height:34px;padding:4px}
  .wf-top-lbl{display:none}
  .wf-icon{width:16px;height:11px}
}

/* Note: omit content-visibility:auto on .fw-ch so sticky scroll-driven parallax runways work natively */
.fw-ch{padding:44px 0;border-bottom:1px solid var(--line)}
.fw-ch-head{display:inline-flex;align-items:center;gap:9px;margin-bottom:8px}
.ch-icon{display:block;width:28px;height:18px;color:var(--fg);flex-shrink:0}
.fw-ch-num{display:inline-block;font:600 0.8125rem/1 var(--mono);color:var(--vermilion);letter-spacing:.04em}
.fw-ch h2{font-size:clamp(1.7rem,3.6vw,2.4rem);line-height:1.1;letter-spacing:-.03em;margin:0 0 16px;color:var(--fg)}
.fw-ch p{font-size:1.06rem;line-height:1.68;color:var(--body-ink);margin:0 0 16px;max-width:62ch}
.fw-ch p strong{color:var(--fg)}
.fw-loop-close{padding:12px 14px;border-left:3px solid var(--vermilion-plate);background:var(--plate);font:400 0.94rem/1.55 var(--sans)!important;color:var(--fg)!important;margin:20px 0 6px!important}
.fw-loop-close a{font-weight:600;color:var(--vermilion)}
.mod-glyph{display:inline-block;width:14px;height:14px;vertical-align:-2px;flex-shrink:0}
.fw-onward{margin-top:18px;font:600 0.95rem var(--sans)}
.fw-onward a{display:inline-block;text-decoration:none;border-bottom:1.5px solid var(--vermilion-plate);padding:8px 0 4px;color:var(--fg)}
.fw-onward a:hover{color:var(--vermilion)}
.fw-onward-note{display:inline-block;margin-left:8px;font:400 0.8125rem var(--mono);color:var(--mut)}

/* Section III: Subtle Press Coverage Buttons */
.press-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:18px}
.press-label{font:500 0.78rem var(--mono);color:var(--mut);margin-right:4px}
.press-btn{display:inline-flex;align-items:center;gap:9px;padding:8px 14px;border:1px solid var(--line);border-radius:2px;background:var(--surface);color:var(--fg);text-decoration:none;font:500 0.8125rem/1 var(--mono);transition:border-color 160ms var(--ease),background-color 160ms var(--ease)}
.press-btn:hover{border-color:var(--fg);background:var(--plate);color:var(--fg)}
.press-logo{display:block;height:15px;width:auto;fill:currentColor}
.press-ext{color:var(--vermilion);font-size:0.85rem}

/* Shared Plate Shell */
.fw-js-only{display:none}
html.fw-js .fw-js-only{display:block}
.fw-plate{margin:24px 0;border:1px solid var(--line);background:var(--surface)}
.fw-controls{padding:14px 18px;border-top:1px solid var(--line);background:var(--plate)}
.fw-range-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;font:500 0.8125rem var(--mono);color:var(--mut)}
.fw-counter{color:var(--fg);font-weight:600}
.fw-range-row{display:flex;align-items:center;gap:10px}
.fw-range{flex:1;accent-color:var(--vermilion-plate);cursor:pointer;height:36px;touch-action:pan-y}
.fw-range::-webkit-slider-thumb{width:22px;height:22px}
.fw-chip{background:var(--surface)!important;color:var(--fg)!important;border:1px solid var(--line)!important;padding:7px 12px!important;font:600 0.8125rem/1 var(--mono)!important}
.fw-chip:hover,.fw-chip[aria-pressed="true"]{border-color:var(--fg)!important;background:var(--fg)!important;color:var(--bg)!important}
.fw-cap{padding:11px 18px;border-top:1px solid var(--line);font:400 0.8125rem/1.55 var(--mono);color:var(--mut);background:var(--surface)}
.fw-cap strong{color:var(--fg)}
.fw-noscript{padding:12px 18px;border-top:1px solid var(--line);font-size:0.875rem;color:var(--body-ink)}

/* ---- Plate I · Compression: 3-Stage Side-by-Side Commercial Copy Scrubber ---- */
.p1-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line);background:var(--plate)}
.p1-cats{display:flex;flex-wrap:wrap;gap:6px}
.p1-arch{font:500 0.78rem var(--mono);color:var(--mut)}
.p1-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:var(--line);gap:1px}
.p1-col{display:flex;flex-direction:column;justify-content:space-between;padding:18px 16px;min-height:248px;transition:box-shadow 200ms var(--ease),background-color 200ms var(--ease)}
.p1-col.is-active{box-shadow:inset 0 3px 0 var(--vermilion-plate)}
.p1-col-brand{background:#FDFBF7;background-image:radial-gradient(rgba(22,21,19,.055) 1px,transparent 1px);background-size:14px 14px}
.p1-col-latent{background:#EEF1F6;background-image:linear-gradient(rgba(29,58,122,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(29,58,122,.045) 1px,transparent 1px);background-size:18px 18px}
.p1-col-answer{background:#EAE7E1}
.p1-col-head{display:flex;align-items:baseline;gap:7px;flex-wrap:wrap;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid rgba(22,21,19,.12)}
.p1-col-num{font:600 0.75rem var(--mono);color:#9E2410}
.p1-col-head strong{font:600 0.94rem var(--display);color:var(--fg)}
.p1-badge{margin-left:auto;font:500 0.6875rem var(--mono);color:#4A463F}
.p1-copy{margin:0 0 14px!important;max-width:none!important}
.p1-col-brand .p1-copy{font:500 1.02rem/1.55 Georgia,"Times New Roman",serif;color:#161513!important}
.p1-col-latent .p1-copy{font:400 0.875rem/1.62 var(--mono);color:#1B2840!important}
.p1-col-answer .p1-copy{font:400 0.94rem/1.58 var(--sans);color:#3B3832!important}
.p1-tok{border-radius:2px;padding:0 2px;transition:background-color 180ms ease,color 180ms ease}
.p1-tok-distinct{background:rgba(201,53,28,.13);color:#161513;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.p1-col-brand.is-crossed .p1-tok-distinct{text-decoration:line-through;text-decoration-color:var(--vermilion-plate);text-decoration-thickness:2px;background:rgba(201,53,28,.08);color:#4F4A43}
.p1-tok-smoothed{background:rgba(29,58,122,.12);color:#1B356E;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.p1-col-latent.is-smoothed .p1-tok-smoothed{text-decoration:line-through;text-decoration-color:var(--cobalt);text-decoration-thickness:1.5px;color:#394B6B}
.p1-tok-generic{background:rgba(22,21,19,.08);color:#2F2C27;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.p1-col-foot{font:400 0.75rem/1.4 var(--mono);color:#4A463F;padding-top:10px;border-top:1px solid rgba(22,21,19,.1)}
.p1-stops{display:flex;flex-wrap:wrap;gap:6px}
.p1-stop-btn{padding:5px 10px!important;font:500 0.75rem/1 var(--mono)!important;background:var(--surface)!important;color:var(--mut)!important;border:1px solid var(--line)!important}
.p1-stop-btn[aria-pressed="true"]{background:var(--fg)!important;color:var(--bg)!important;border-color:var(--fg)!important}
@media (max-width:740px){
  .p1-cats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%}
  .p1-cat-btn{justify-content:center;padding:9px 8px!important}
  .p1-grid{grid-template-columns:1fr}
  .p1-col{min-height:auto;padding:15px 14px}
}

/* ---- Plate II · Parallels: Swiss-Watch Horology Scroll-Parallax Teardown ---- */
.fw-plate-ii{--p:0;--p2-step:154px;--p2-scale:0.34}
.p2-runway{position:relative;height:960px;background:#E6DEC9;background-image:radial-gradient(rgba(22,21,19,.08) 1px,transparent 1px);background-size:18px 18px}
.p2-sticky{position:sticky;top:108px;height:560px;display:flex;align-items:center;justify-content:center;padding:24px 20px;overflow:hidden}
.p2-stage{position:relative;width:100%;max-width:600px;aspect-ratio:16/9;perspective:1300px;transform-style:preserve-3d}
.p2-layer{position:absolute;inset:0;border:1px solid rgba(22,21,19,.36);background:var(--surface);box-shadow:0 16px 32px rgba(22,21,19,.2);will-change:transform,opacity;transform-origin:center center}
.p2-layer img{display:block;width:100%;height:100%;object-fit:cover}
.p2-l-text{background:#FDFBF7;display:flex;flex-direction:column;justify-content:flex-end;padding:14px 18px 44px}
.p2-text-glass{width:100%}
.p2-tg-top{display:flex;justify-content:space-between;font:600 0.72rem var(--mono);color:var(--vermilion);letter-spacing:.05em;border-bottom:1px solid var(--line);padding-bottom:6px;margin-bottom:8px}
.p2-tg-body{margin:0}
.p2-tg-line{margin:0 0 10px!important;font:500 clamp(0.86rem,1.5vw,1.02rem)/1.38 var(--sans);color:var(--fg)!important;max-width:none!important}
.p2-tg-line mark{background:var(--vermilion-wash);color:var(--vermilion);padding:1px 5px;font-family:var(--mono);font-size:.82em}
.p2-tg-tokens{display:flex;flex-wrap:wrap;gap:5px}
.p2-tg-tokens span{font:500 0.72rem var(--mono);padding:3px 7px;background:var(--plate);border:1px solid var(--line);color:var(--fg)}
.p2-caliper{position:absolute;right:10px;bottom:10px;display:inline-flex;align-items:center;gap:7px;padding:5px 10px;background:#161513;color:#F5F0E6;border:1px solid #F5F0E6;font:500 0.75rem/1.1 var(--mono);white-space:nowrap;box-shadow:0 4px 12px rgba(22,21,19,.28)}
.p2-caliper strong{font-family:var(--display);font-weight:600;color:#FDFBF7}
.p2-caliper small{color:#CFC7B8;font-size:0.68rem}
.p2-c-num{color:#FF6B52;font-weight:600}
.p2-caliper-top{bottom:12px;right:12px}

/* Manual / JS-fallback driven transforms via --p (0..1) — all 4 modality plates stay opacity:1 for crisp contrast */
.p2-l-hero{z-index:5;transform:translateY(calc(var(--p) * -44%)) scale(calc(1 - var(--p) * 0.14));opacity:calc(1 - min(1, var(--p) * 2.6))}
.p2-l-image{z-index:4;transform:rotateX(calc(var(--p) * 34deg)) rotateZ(calc(var(--p) * -3deg)) translateY(calc(var(--p) * var(--p2-step) * -1)) scale(calc(1 - var(--p) * var(--p2-scale)))}
.p2-l-voice{z-index:3;transform:rotateX(calc(var(--p) * 34deg)) rotateZ(calc(var(--p) * -3deg)) translateY(calc(var(--p) * var(--p2-step) * -0.335)) scale(calc(1 - var(--p) * var(--p2-scale)))}
.p2-l-video{z-index:2;transform:rotateX(calc(var(--p) * 34deg)) rotateZ(calc(var(--p) * -3deg)) translateY(calc(var(--p) * var(--p2-step) * 0.335)) scale(calc(1 - var(--p) * var(--p2-scale)))}
.p2-l-text{z-index:1;transform:rotateX(calc(var(--p) * 34deg)) rotateZ(calc(var(--p) * -3deg)) translateY(calc(var(--p) * var(--p2-step))) scale(calc(1 - var(--p) * var(--p2-scale)))}

/* Native CSS Scroll-Driven Parallax (Baseline 2026) when not manually overridden */
@supports ((animation-timeline:view()) and (animation-range:entry)){
  @media (prefers-reduced-motion:no-preference){
    .fw-plate-ii:not([data-manual="1"]) .p2-runway{view-timeline:--p2-watch block}
    .fw-plate-ii:not([data-manual="1"]) .p2-l-hero{animation:p2-hero-out linear both;animation-timeline:--p2-watch;animation-range:contain 0% contain 42%}
    .fw-plate-ii:not([data-manual="1"]) .p2-l-image{animation:p2-fan-1 linear both;animation-timeline:--p2-watch;animation-range:contain 5% contain 88%}
    .fw-plate-ii:not([data-manual="1"]) .p2-l-voice{animation:p2-fan-2 linear both;animation-timeline:--p2-watch;animation-range:contain 5% contain 88%}
    .fw-plate-ii:not([data-manual="1"]) .p2-l-video{animation:p2-fan-3 linear both;animation-timeline:--p2-watch;animation-range:contain 5% contain 88%}
    .fw-plate-ii:not([data-manual="1"]) .p2-l-text{animation:p2-fan-4 linear both;animation-timeline:--p2-watch;animation-range:contain 5% contain 88%}
  }
}
@keyframes p2-hero-out{
  0%{transform:translateY(0) scale(1);opacity:1}
  100%{transform:translateY(-36%) scale(.86);opacity:0}
}
@keyframes p2-fan-1{
  0%{transform:rotateX(0deg) rotateZ(0deg) translateY(0) scale(1)}
  100%{transform:rotateX(34deg) rotateZ(-3deg) translateY(calc(var(--p2-step) * -1)) scale(calc(1 - var(--p2-scale)))}
}
@keyframes p2-fan-2{
  0%{transform:rotateX(0deg) rotateZ(0deg) translateY(0) scale(1)}
  100%{transform:rotateX(34deg) rotateZ(-3deg) translateY(calc(var(--p2-step) * -0.335)) scale(calc(1 - var(--p2-scale)))}
}
@keyframes p2-fan-3{
  0%{transform:rotateX(0deg) rotateZ(0deg) translateY(0) scale(1)}
  100%{transform:rotateX(34deg) rotateZ(-3deg) translateY(calc(var(--p2-step) * 0.335)) scale(calc(1 - var(--p2-scale)))}
}
@keyframes p2-fan-4{
  0%{transform:rotateX(0deg) rotateZ(0deg) translateY(0) scale(1)}
  100%{transform:rotateX(34deg) rotateZ(-3deg) translateY(var(--p2-step)) scale(calc(1 - var(--p2-scale)))}
}
@media (max-width:640px){
  .fw-plate-ii{--p2-step:126px;--p2-scale:0.20}
  .p2-runway{height:600px;min-height:600px}
  .p2-sticky{top:106px;height:460px;min-height:460px;padding:12px 10px}
  .p2-caliper{right:6px;bottom:6px;padding:4px 8px;font-size:0.68rem}
  .p2-caliper small{display:none}
  .p2-l-text{padding:8px 10px 30px}
  .p2-tg-top{display:none}
  .p2-tg-line{font-size:0.74rem!important;line-height:1.3!important;margin-bottom:5px!important}
  .p2-tg-tokens span{font-size:0.62rem;padding:2px 5px}
  .p2-tg-tokens span:last-child{display:none}
}

/* ---- Plate III · Affinity: Zero-Void 121-Creator Mosaic + Layer Cake Citation Clusters ---- */
.fw-plate-iii{--p:0}
.p3-runway{position:relative;height:820px;background:#161513}
.p3-sticky{position:sticky;top:108px;padding:16px;display:flex;align-items:center;justify-content:center}
.p3-viewport{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border:1px solid #302C26;background:#161513}
.p3-canvas{position:relative;width:100%;height:100%;transform-origin:50% 50%;will-change:transform;transform:scale(calc(5.2 - var(--p) * 4.2))}
.p3-wall-img{display:block;width:100%;height:100%;object-fit:cover}
.p3-cluster-grid{position:absolute;inset:0;display:grid;grid-template-columns:repeat(11,1fr);grid-template-rows:repeat(11,1fr);pointer-events:none;z-index:1}
.p3-cell{transition:background-color 220ms ease,box-shadow 220ms ease}
.fw-plate-iii[data-active-cluster]:not([data-active-cluster="all"]) .p3-cell{background:rgba(17,16,14,.76)}
.fw-plate-iii[data-active-cluster="text"] .p3-cell[data-cluster="text"],
.fw-plate-iii[data-active-cluster="voice"] .p3-cell[data-cluster="voice"],
.fw-plate-iii[data-active-cluster="video"] .p3-cell[data-cluster="video"],
.fw-plate-iii[data-active-cluster="image"] .p3-cell[data-cluster="image"]{background:rgba(255,107,82,.14);box-shadow:inset 0 0 0 1.5px rgba(255,107,82,.82)}
.fw-plate-iii[data-active-cluster]:not([data-active-cluster="all"]) .p3-cell[data-cluster="hero"]{background:transparent;box-shadow:inset 0 0 0 2px #F5F0E6}
.p3-reticle{position:absolute;left:45.35%;top:45.35%;width:9.3%;height:9.3%;border:2px solid #FF5A3F;box-shadow:0 0 0 2px rgba(22,21,19,.88);opacity:calc(var(--p));pointer-events:none;z-index:2}
.p3-hud{position:absolute;left:12px;bottom:12px;z-index:3;pointer-events:none}
.p3-hud-badge{display:inline-block;padding:5px 10px;background:rgba(17,16,14,.9);color:#F5F0E6;border:1px solid rgba(245,240,230,.38);font:600 0.75rem/1 var(--mono)}

.p3-clusters-bar{padding:16px 18px;border-top:1px solid var(--line);background:var(--surface);display:grid;gap:12px}
.p3-cl-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:4px 12px}
.p3-cl-label{font:600 0.875rem var(--display);color:var(--fg)}
.p3-cl-sub{font:400 0.75rem var(--mono);color:var(--mut)}
.p3-cl-pills{display:flex;flex-wrap:wrap;gap:6px}
.p3-cl-btn{display:inline-flex!important;align-items:center;gap:7px;font-size:0.75rem!important;padding:7px 11px!important}
.p3-cl-txt{display:inline-flex;align-items:baseline;gap:5px;text-align:left}
.p3-cl-txt strong{font-weight:700}
.p3-cl-txt small{font-size:0.72rem;opacity:.82}
.p3-cl-card{padding:13px 15px;border:1px solid var(--line);border-left:3px solid var(--vermilion-plate);background:var(--bg);display:grid;gap:6px}
.p3-cl-card-top{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px 12px}
.p3-cl-card-top strong{font:600 0.96rem/1.3 var(--display);color:var(--fg)}
.p3-cl-stat{font:600 0.75rem var(--mono);color:var(--vermilion)}
.p3-cl-card p{margin:0!important;font:400 0.92rem/1.52 var(--sans)!important;color:var(--body-ink)!important;max-width:none!important}
.p3-cl-link{font:500 0.75rem/1.4 var(--mono);color:var(--cobalt)}

@supports ((animation-timeline:view()) and (animation-range:entry)){
  @media (prefers-reduced-motion:no-preference) and (min-width:741px){
    .fw-plate-iii:not([data-manual="1"]) .p3-runway{view-timeline:--p3-zoom block}
    .fw-plate-iii:not([data-manual="1"]) .p3-canvas{animation:p3-zoom-out linear both;animation-timeline:--p3-zoom;animation-range:contain 5% contain 88%}
    .fw-plate-iii:not([data-manual="1"]) .p3-reticle{animation:p3-ret-in linear both;animation-timeline:--p3-zoom;animation-range:contain 25% contain 88%}
  }
}
@keyframes p3-zoom-out{
  0%{transform:scale(5.2)}
  100%{transform:scale(1)}
}
@keyframes p3-ret-in{
  0%{opacity:0}
  100%{opacity:1}
}
@media (max-width:740px){
  /* Zero dead space & zero scroll resizing on mobile */
  .p3-runway{height:auto;min-height:0}
  .p3-sticky{position:relative;top:auto;padding:0;min-height:0}
  .p3-viewport{aspect-ratio:16/9;border:0}
  .p3-clusters-bar{padding:14px 13px}
  .p3-cl-pills{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
  .p3-cl-btn:first-child{grid-column:1/-1;justify-content:center}
  .p3-cl-btn{justify-content:flex-start;text-align:left;padding:8px 9px!important;font-size:0.72rem!important}
  .p3-cl-all{justify-content:center}
  .p3-cl-txt{flex-direction:column;gap:1px;line-height:1.2}
  .p3-cl-txt small{font-size:0.68rem}
}

/* ---- Plate IV · Expression: Intuitive Slider-Driven Multimodal Refraction Plate ---- */
.p4-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line);background:var(--plate)}
.p4-cats{display:flex;flex-wrap:wrap;gap:6px}
.p4-provenance{font:500 0.75rem var(--mono);color:var(--mut)}
.p4-pipeline{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 18px;border-bottom:1px solid var(--line);background:var(--surface)}
.p4-pipe-node{display:inline-flex!important;align-items:center;gap:8px;padding:8px 12px!important;border:1px solid var(--line)!important;background:var(--bg)!important;font:500 0.76rem/1 var(--mono)!important;color:var(--mut)!important;transition:border-color 180ms ease,color 180ms ease,background-color 180ms ease}
.p4-pipe-node:hover{border-color:var(--fg)!important;color:var(--fg)!important;background:var(--plate)!important}
.p4-pipe-node[aria-pressed="true"]{--cobalt:#7BA4FF;--vermilion-plate:#FF6B52;border-color:#161513!important;background:#161513!important;color:#F5F0E6!important}
.p4-pipe-icon{width:26px;height:16px;flex-shrink:0;color:currentColor}
.p4-pipe-line{flex:1;height:1px;background:var(--line);min-width:12px}
.p4-body{padding:18px;display:grid;gap:16px}
.p4-stage-card{padding:20px 18px;border:1px solid var(--line);background:#FDFBF7;background-image:radial-gradient(rgba(22,21,19,.05) 1px,transparent 1px);background-size:14px 14px;transition:background-color 220ms var(--ease),border-color 220ms var(--ease)}
.fw-plate-iv[data-stage="1"] .p4-stage-card{background:#EEF1F6;background-image:linear-gradient(rgba(29,58,122,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(29,58,122,.05) 1px,transparent 1px);background-size:18px 18px;border-color:var(--cobalt)}
.fw-plate-iv[data-stage="2"] .p4-stage-card{background:#161513;background-image:none;border-color:#161513;color:#F5F0E6}
.p4-stage-meta{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px 12px;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid rgba(22,21,19,.12)}
.fw-plate-iv[data-stage="2"] .p4-stage-meta{border-bottom-color:rgba(245,240,230,.18)}
.p4-stage-tag{font:600 0.78rem var(--mono);color:var(--vermilion)}
.fw-plate-iv[data-stage="1"] .p4-stage-tag{color:var(--cobalt)}
.fw-plate-iv[data-stage="2"] .p4-stage-tag{color:#FF6B52}
.p4-stage-hint{font:400 0.72rem var(--mono);color:var(--mut)}
.fw-plate-iv[data-stage="2"] .p4-stage-hint{color:#CFC7B8}
.p4-live-copy{margin:0!important;font:500 clamp(1.06rem,2vw,1.26rem)/1.65 Georgia,"Times New Roman",serif;color:#161513!important;max-width:none!important}
.fw-plate-iv[data-stage="1"] .p4-live-copy{font-family:var(--mono);font-size:clamp(0.92rem,1.6vw,1.02rem);line-height:1.72;color:#1B2840!important}
.fw-plate-iv[data-stage="2"] .p4-live-copy{font-family:var(--display);font-weight:500;color:#F5F0E6!important}
.p4-term{display:inline!important;padding:2px 6px 2px 3px!important;margin:0;border-radius:2px!important;font:inherit!important;line-height:inherit!important;vertical-align:baseline;border:1px solid transparent!important;transition:background-color 160ms ease,border-color 160ms ease}
.p4-term-orig{background:rgba(201,53,28,.12)!important;color:#161513!important;border-color:rgba(201,53,28,.35)!important}
.p4-term-mem{background:rgba(29,58,122,.13)!important;color:#162D60!important;border-color:rgba(29,58,122,.35)!important}
.p4-term-exp{background:rgba(255,107,82,.22)!important;color:#FFFFFF!important;border-color:#FF6B52!important}
.p4-term.is-focus{box-shadow:0 0 0 1.5px var(--vermilion-plate)}
.fw-plate-iv[data-stage="2"] .p4-term.is-focus{background:#B82C15!important;color:#FDFBF7!important;border-color:#F5F0E6!important;box-shadow:none}
.fw-plate-iv[data-stage="2"] .p4-term.is-focus .p4-pin{background:#FDFBF7;color:#B82C15}
.p4-pin{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;margin-right:5px;border-radius:50%;background:#B82C15;color:#FDFBF7;font:700 0.68rem/1 var(--mono);vertical-align:1px;flex-shrink:0}
.p4-scrubber-bar{border:1px solid var(--line);border-radius:2px}
.p4-links-wrap{display:grid;gap:10px}
.p4-links-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px 12px;font:600 0.8125rem var(--mono);color:var(--fg)}
.p4-bar-nums{font-weight:500;color:var(--mut)}
.p4-bar-nums strong{color:var(--vermilion)}
.p4-bar{display:flex;height:8px;width:100%;overflow:hidden;background:var(--surface);border:1px solid var(--fg)}
.p4-seg{display:block;height:100%;transition:width 260ms var(--ease)}
.p4-seg-keep{width:32%;background:#161513}
.p4-seg-smooth{width:24%;background:#B5ADA0}
.p4-seg-new{width:44%;background:var(--vermilion-plate)}
.p4-pairs{display:grid;gap:7px}
.p4-pair-row{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;width:100%;padding:11px 13px!important;text-align:left;background:var(--bg)!important;color:var(--fg)!important;border:1px solid var(--line)!important;font:400 0.88rem/1.35 var(--sans)!important}
.p4-pair-row:hover{border-color:var(--fg)!important;background:var(--plate)!important;color:var(--fg)!important}
.p4-pair-row[aria-pressed="true"]{background:#161513!important;color:#F5F0E6!important;border-color:#161513!important;box-shadow:inset 3px 0 0 #FF6B52}
.p4-pair-left{display:inline-flex;align-items:center;gap:4px;min-width:0}
.p4-orig-txt{font-family:Georgia,"Times New Roman",serif;color:var(--body-ink)}
.p4-pair-row[aria-pressed="true"] .p4-orig-txt{color:#CFC7B8}
.p4-pair-bridge{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border:1px solid var(--line);background:var(--surface);color:var(--cobalt);font:600 0.72rem/1 var(--mono);white-space:nowrap}
.p4-pair-row[aria-pressed="true"] .p4-pair-bridge{background:#25221E;border-color:#4A443C;color:#FF8570}
.p4-bridge-arr{color:var(--vermilion)}
.p4-pair-row[aria-pressed="true"] .p4-bridge-arr{color:#FF6B52}
.p4-pair-right{font:600 0.92rem/1.3 var(--display);color:var(--vermilion);justify-self:end;text-align:right}
.p4-pair-row[aria-pressed="true"] .p4-pair-right{color:#FF8570}
.p4-inspect{padding:14px 16px;border:1px solid var(--line);border-left:3px solid var(--vermilion-plate);background:var(--bg)}
.p4-insp-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px 10px}
.p4-inspect strong{font:600 0.95rem/1.35 var(--display);color:var(--fg)}
.p4-insp-mod{display:inline-block;padding:2px 8px;font:600 0.72rem var(--mono);background:var(--plate);color:var(--cobalt);border:1px solid var(--line)}
.p4-inspect p{margin:8px 0 0!important;font:400 0.92rem/1.55 var(--sans);color:var(--body-ink)!important;max-width:none!important}
@media (max-width:720px){
  .p4-cats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%}
  .p4-cat-btn{justify-content:center;text-align:center;font-size:0.75rem!important;padding:9px 6px!important}
  .p4-pipeline{display:grid;grid-template-columns:1fr 12px 1fr 12px 1fr;align-items:center;padding:10px 10px;gap:4px}
  .p4-pipe-node{flex-direction:column;justify-content:center;text-align:center;padding:6px 4px;gap:4px;font-size:0.65rem;line-height:1.2}
  .p4-pipe-icon{width:22px;height:14px}
  .p4-pipe-line{min-width:8px}
  .p4-body{padding:13px}
  .p4-stage-card{padding:15px 13px}
  .p1-stops{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%;gap:5px}
  .p1-stop-btn{justify-content:center;text-align:center;padding:6px 4px!important;font-size:0.68rem!important;line-height:1.15!important}
  .p4-pair-row{grid-template-columns:1fr;gap:6px;padding:11px 12px!important}
  .p4-pair-bridge{justify-self:start}
  .p4-pair-right{justify-self:start;text-align:left}
}

.fw-close{padding:44px 0 28px}
.fw-close h2{font-size:clamp(1.65rem,3.6vw,2.35rem);line-height:1.12;letter-spacing:-.03em;margin:0 0 12px}
.fw-close p{font-size:1.06rem;color:var(--body-ink);margin:0}

/* Inverse Doorway Bridge between Side A & Side B */
.doorway{display:flex;align-items:center;justify-content:space-between;gap:20px;margin:28px 0 8px;padding:24px 26px;background:var(--inv-bg);color:var(--inv-fg);text-decoration:none;border:1px solid var(--fg);transition:transform 180ms var(--ease)}
.doorway:hover{color:var(--inv-fg);transform:translateY(-2px)}
.doorway-kicker{display:block;font:500 0.78rem var(--mono);color:var(--inv-vermilion);margin-bottom:6px;letter-spacing:.03em}
.doorway strong{display:block;font:600 clamp(1.35rem,2.6vw,1.8rem)/1.12 var(--display);letter-spacing:-.025em;margin-bottom:6px}
.doorway span:last-child{display:block;font-size:0.95rem;opacity:.82;max-width:52ch}
.doorway-arrow{font:500 1.75rem/1 var(--display);flex-shrink:0;color:var(--inv-vermilion)}

/* Side B: Ways of Making (Darkroom Obsidian Inverse) */
.mk-page{padding:36px 0 64px}
.mk-open{padding-bottom:32px;border-bottom:1.5px solid var(--fg)}
.mk-open h1{font-size:clamp(2.5rem,7.2vw,4.75rem);line-height:.96;letter-spacing:-.045em;margin:0 0 18px}
.mk-lead{font-size:1.12rem;line-height:1.65;color:var(--body-ink);margin:0 0 24px;max-width:58ch}
.mk-index{display:flex;flex-wrap:wrap;gap:8px 18px}
.mk-index a{display:inline-flex;align-items:center;gap:7px;font:500 0.875rem var(--sans);color:var(--mut);text-decoration:none;padding:6px 0;border-bottom:1px solid transparent}
.mk-index a:hover{color:var(--fg);border-bottom-color:var(--vermilion-plate)}
.mk-idx-n{font:600 0.78rem var(--mono);color:var(--vermilion)}

.mk-list{display:flex;flex-direction:column}
.mk-tool{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:28px 42px;align-items:center;padding:48px 0;border-bottom:1px solid var(--line)}
.mk-meta-line{display:flex;align-items:center;gap:10px;font:500 0.8125rem var(--mono);color:var(--mut);margin-bottom:10px}
.mk-num{color:var(--vermilion);font-weight:600}
.mk-copy h2{font-size:clamp(1.65rem,3vw,2.25rem);line-height:1.08;letter-spacing:-.03em;margin:0 0 8px}
.mk-tagline{font:500 1.05rem/1.45 var(--sans);color:var(--fg);margin:0 0 12px}
.mk-explainer{font-size:0.98rem;line-height:1.65;color:var(--body-ink);margin:0 0 18px;max-width:52ch}
.mk-facts{margin:0 0 20px;padding-top:12px;border-top:1px solid var(--line);display:grid;gap:6px}
.mk-facts>div{display:grid;grid-template-columns:108px 1fr;gap:10px;font-size:0.84rem;line-height:1.45}
.mk-facts dt{font-family:var(--mono);color:var(--mut)}
.mk-facts dd{margin:0;color:var(--body-ink)}
.mk-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.mk-bridge{padding-top:24px}

/* Embedded Interactive Specimen Previews (Darkroom Instrument Frames) */
.sp-frame{border:1px solid var(--line);background:var(--plate);border-radius:2px;overflow:hidden;contain:layout style}
.sp-chrome{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;border-bottom:1px solid var(--line);background:var(--surface)}
.sp-host{font:600 0.75rem/1 var(--mono);color:var(--mut);letter-spacing:.04em}
.sp-pills{display:inline-flex;gap:4px}
.sp-pill{background:transparent!important;color:var(--mut)!important;border:1px solid var(--line)!important;padding:7px 11px!important;font:600 0.75rem/1 var(--mono)!important;min-height:36px}
.sp-pill[aria-pressed="true"]{background:var(--fg)!important;color:var(--bg)!important;border-color:var(--fg)!important}
.sp-body{padding:18px}
.sp-verdict{margin:0 0 12px;font:500 0.98rem/1.4 var(--display);color:var(--body-ink)}
.sp-verdict strong{color:var(--vermilion)}
.sp-venn-svg{display:block;width:100%;height:auto}
.sp-v-ring{fill:none;stroke:var(--fg);stroke-opacity:.45;stroke-width:1.6}
.sp-v-lbl{font:600 10px var(--mono);fill:var(--mut);letter-spacing:.06em}
.sp-v-accent{fill:var(--vermilion)}
.sp-v-word{font:500 11.5px var(--mono);fill:var(--mut)}
.sp-v-cut{text-decoration:line-through;opacity:.55}
.sp-v-keep{font:700 10.5px var(--mono);fill:#11100E}
.sp-v-sub{font:500 11.5px var(--mono);fill:var(--body-ink)}
.sp-metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding-top:14px;margin-top:12px;border-top:1px solid var(--line)}
.sp-metrics-top{padding-top:0;margin-top:0;padding-bottom:14px;margin-bottom:14px;border-top:0;border-bottom:1px solid var(--line)}
.sp-metrics strong{display:block;font:700 1.25rem/1.1 var(--display);color:var(--fg)}
.sp-metrics span{font:400 0.75rem var(--mono);color:var(--mut)}

.sp-subline{margin:0 0 12px;font:500 0.8125rem var(--mono);color:var(--mut)}
.sp-receipt-grid{display:grid;gap:10px}
.sp-rcell{padding:12px;border:1px solid var(--line);background:var(--surface)}
.sp-rcell strong{display:block;font:600 1.05rem/1.25 var(--display);margin:6px 0 3px;color:var(--fg)}
.sp-rcell small{font:400 0.78rem var(--mono);color:var(--mut)}
.sp-tag{display:inline-block;padding:2px 6px;font:600 0.6875rem/1.2 var(--mono);letter-spacing:.04em}
.sp-tag-obs{background:var(--fg);color:var(--bg)}
.sp-tag-inf{border:1px solid var(--mut);color:var(--body-ink)}
.sp-code{margin:0;padding:12px;background:var(--bg);border:1px solid var(--line);font:400 0.78rem/1.55 var(--mono);color:var(--body-ink);overflow-x:auto}

.sp-score-row{display:flex;align-items:center;gap:18px;margin-bottom:16px}
.sp-score-big{display:flex;align-items:baseline;gap:3px;padding:10px 14px;border:1px solid var(--fg);background:var(--surface)}
.sp-score-big strong{font:700 2rem/1 var(--display);color:var(--fg)}
.sp-score-big span{font:400 0.8125rem var(--mono);color:var(--mut)}
.sp-score-meta strong{display:block;font:600 1.05rem var(--display);color:var(--fg)}
.sp-score-meta small{display:block;font:400 0.84rem/1.45 var(--sans);color:var(--mut);margin-top:2px}
.sp-bars{display:grid;gap:12px}
.sp-bar-row{display:grid;grid-template-columns:1fr auto;gap:5px 10px;font:500 0.8125rem var(--mono);color:var(--body-ink)}
.sp-bar-row output{color:var(--fg)}
.sp-track{grid-column:1/-1;height:7px;background:var(--surface);border:1px solid var(--line)}
.sp-fill{height:100%;width:16%;background:var(--vermilion-plate);transition:width 260ms var(--ease)}
.sp-fill-cobalt{width:24%;background:var(--cobalt)}
.sp-legal{margin:14px 0 0;padding-top:10px;border-top:1px solid var(--line);font:400 0.75rem/1.45 var(--mono);color:var(--mut)}

.sp-aa-card{padding:14px;border:1px solid var(--line);background:var(--surface)}
.sp-aa-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:8px}
.sp-aa-top strong{font:600 1.05rem var(--display)}
.sp-aa-score{font:700 0.94rem var(--mono);color:var(--vermilion)}
.sp-aa-card p{margin:0 0 8px;font-size:0.9rem;line-height:1.5;color:var(--body-ink)}
.sp-aa-card small{font:400 0.75rem var(--mono);color:var(--mut)}

@media (max-width:860px){
  .mk-tool{grid-template-columns:1fr;gap:22px;padding:34px 0}
}

/* Quiet Colophon Footer */
footer{border-top:1px solid var(--line);padding:26px 20px 54px;max-width:1120px;margin:auto;color:var(--mut);font:400 0.84rem/1.65 var(--mono)}
footer .ft-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px}
footer a{color:var(--fg);text-decoration:none;border-bottom:1px solid var(--line)}
footer a:hover{border-bottom-color:var(--vermilion)}

@media (prefers-reduced-motion:reduce){
  *{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  .p2-runway,.p3-runway{height:auto!important;min-height:auto!important}
  .p2-sticky,.p3-sticky{position:static!important;height:auto!important}
}
`.replace(/\n\s+/g, "\n");

const DIGIDAY_WORDMARK = `<svg class="press-logo" viewBox="0 0 92 18" aria-hidden="true"><text x="0" y="14.5" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="14.5" letter-spacing="1.4">DIGIDAY</text></svg>`;
const ADAGE_WORDMARK = `<svg class="press-logo" viewBox="0 0 68 18" aria-hidden="true"><text x="0" y="14.5" font-family="Georgia, serif" font-weight="700" font-size="16" letter-spacing="-0.4">AdAge</text></svg>`;

export function page(base: string, view?: PageView, nonce = "") {
  const side: "seeing" | "making" = view?.side || "seeing";
  const currentPath = view?.path || "/";
  const pageUrl = `${base}${currentPath}`;
  const pageTitle = view?.title || "How models see brands. · Jack Smyth";
  const pageDesc =
    view?.description ||
    "How models see brands: four ways AI models perceive, pull apart, triangulate, and express brands — Compression, Parallels, Affinity, and Expression. By Jack Smyth.";
  const ogImage = `${base}/og-image-v2.png`;
  const lastMod = "2026-12-19";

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
          "Multimodal branding",
          "Generative engine marketing (GEM)",
          "Brand-to-agent (B2A) marketing",
          "Share of Model",
          "AI brand smoothing",
          "Agentic customer experience",
          "YouTube AI citations",
          "Model Context Protocol (MCP)",
        ],
        description: SITE.shortSummary,
      },
      { "@type": "WebSite", "@id": `${base}/#site`, url: base, name: "Jack Smyth", about: { "@id": `${base}/#jack` } },
      ...(side === "seeing" && currentPath === "/"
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
              contentUrl: `${base}/plates/thumbs/proof-1.webp`,
              width: 360,
              height: 270,
              name: "Plate I · Compression — Brand to Latent Space to AI Answer",
              creator: { "@id": `${base}/#jack` },
            },
            {
              "@type": "ImageObject",
              contentUrl: `${base}/plates/p2-hero-1200.webp`,
              width: 1200,
              height: 675,
              name: "Plate II · Parallels — 16:9 YouTube creator multimodal teardown",
              creator: { "@id": `${base}/#jack` },
            },
            {
              "@type": "ImageObject",
              contentUrl: `${base}/plates/p3-creator-wall-121.webp`,
              width: 1600,
              height: 900,
              name: "Plate III · Affinity — 121 YouTube creators shaping AI perception",
              creator: { "@id": `${base}/#jack` },
            },
            {
              "@type": "ImageObject",
              contentUrl: `${base}/plates/thumbs/proof-4.webp`,
              width: 360,
              height: 270,
              name: "Plate IV · Expression — Optical membrane refracting brand language",
              creator: { "@id": `${base}/#jack` },
            },
          ]
        : []),
      ...(side === "making"
        ? [
            {
              "@type": "CollectionPage",
              "@id": `${base}/making#collection`,
              url: `${base}/making`,
              name: pageTitle,
              description: pageDesc,
              dateModified: lastMod,
              isPartOf: { "@id": `${base}/#site` },
              about: { "@id": `${base}/#jack` },
              hasPart: STANDALONE_TOOLS.map((t) => ({ "@id": `${base}/making#tool-${t.slug}` })),
            },
            ...STANDALONE_TOOLS.map((t) => ({
              "@type": "SoftwareApplication",
              "@id": `${base}/making#tool-${t.slug}`,
              name: t.name,
              description: t.explainer,
              url: t.url,
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web",
              creator: { "@id": `${base}/#jack` },
            })),
          ]
        : []),
      ...(view?.isStudy
        ? [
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

  const seeingBody = `${renderWayfinderRail()}<article class="fw-essay">
<section class="fw-open">
  <h1>How models see brands.</h1>
  <p class="fw-hook">People now see the world through AI, so what a model sees in a brand matters.</p>
  <p>In 1972, John Berger asked us to look again at the images around us. <em>Ways of Seeing</em> revealed how meaning changes through a medium.</p>
  <p>Today, models are a medium. The brands we build are found, perceived, changed, and expressed by AI interfaces with their own language.</p>
  <p class="fw-q">So what happens when models see your brand?</p>
  ${renderLifecycleFramework()}
  <p class="fw-byline">Jack Smyth · Country Lead, Australia · <a href="https://thebrandtechgroup.com" rel="noopener">The Brandtech Group</a></p>
</section>

<section class="fw-ch" id="compression">
  <div class="fw-ch-head">${stageIcon("compression", "ch-icon")}<span class="fw-ch-num">I · Compression</span></div>
  <h2>What survives?</h2>
  <p>Your brand exists in latent space. It’s been flattened, vectorized, reconstituted, and regurgitated in an answer. Don’t take it personally.</p>
  ${renderPlateI()}
  <p>As marketers rush to ensure models understand their brand they risk losing what made it meaningful in the first place.</p>
  <p>I analysed thousands of AI answers to find exactly what was pared away by models speaking on your behalf.</p>
  <p class="fw-onward"><a href="/making#tool-smoothing">Test it live: The Brand Smoothing Test →</a></p>
</section>

<section class="fw-ch" id="parallels">
  <div class="fw-ch-head">${stageIcon("parallels", "ch-icon")}<span class="fw-ch-num">II · Parallels</span></div>
  <h2>Pixels and pedants.</h2>
  <p>A picture’s worth a thousand words. For a multimodal model a video’s perceived as a thousand pictures.</p>
  <p>Every asset is now a brief to someone else’s agent. Every pixel is a proofpoint.</p>
  ${renderPlateII()}
  <p>A machine can perceive your brand in parallel modalities. You’ve never had a more attentive audience for every asset. But do you know what they see?</p>
  <p class="fw-onward"><a href="/making#tool-layer-cake">Pull a video apart live: Layer Cake →</a></p>
</section>

<section class="fw-ch" id="affinity">
  <div class="fw-ch-head">${stageIcon("affinity", "ch-icon")}<span class="fw-ch-num">III · Affinity</span></div>
  <h2>Who speaks for you?</h2>
  <p>Brand is what other people say about you when you’re not in the room.</p>
  <p>But now every facial expression, intonation, hesitation, note of sarcasm or sincerity is context for a recommendation.</p>
  ${renderPlateIII()}
  <p>A trillion parameter model won’t take your word for it.</p>
  <p>Who do machines look to when they want to be sure your brand is the right answer?</p>
  <div class="press-row" aria-label="Press coverage of the Brandtech AI Influence Index">
    <span class="press-label">Brandtech AI Influence Index:</span>
    <a class="press-btn" href="https://digiday.com/marketing/agencies-race-to-stay-ahead-of-demand-for-ai-visibility-creator-marketing-fixes/" target="_blank" rel="noopener" aria-label="DIGIDAY — Brandtech AI Influence Index coverage">${DIGIDAY_WORDMARK}<span class="press-ext" aria-hidden="true">↗</span></a>
    <a class="press-btn" href="https://adage.com/influencers-creators/aa-ai-search-strategies-marketing-tips-brandtech-group/" target="_blank" rel="noopener" aria-label="AdAge — Brandtech AI Influence Index coverage">${ADAGE_WORDMARK}<span class="press-ext" aria-hidden="true">↗</span></a>
  </div>
</section>

<section class="fw-ch" id="expression">
  <div class="fw-ch-head">${stageIcon("expression", "ch-icon")}<span class="fw-ch-num">IV · Expression</span></div>
  <h2>A medium is a membrane.</h2>
  <p>Every asset is a brief. Your brand is someone else’s training set.</p>
  <p>So what happens when models refract your brand as something new? When a medium becomes a membrane and something new emerges.</p>
  ${renderPlateIV()}
  <p>This membrane surrounds your brand. Every customer is offered an expression of what you said through their agent.</p>
  <p>What if a brand was simply a set of instructions. A starter kit for an experience. Could you be useful and unique?</p>
  <p class="fw-loop-close"><span aria-hidden="true">↺</span> And once that new expression is published, shared, and cited, it re-enters the training set — feeding straight back into <a href="#compression">I · Compression</a>.</p>
  <p class="fw-onward"><a href="/making#tool-agent-audit">Watch real agents meet Australian brands: agentaudit.com.au →</a></p>
</section>

<section class="fw-close" id="work-with-me">
  <h2>What are your assets communicating to and through models?</h2>
  <p>Pick one you’d hate to lose. <a href="https://linkedin.com/in/jtsmyth" target="_blank" rel="noopener">Write to me ↗</a></p>
  <a class="doorway doorway-to-making" href="/making">
    <div>
      <span class="doorway-kicker">Step inside · Five live tools</span>
      <strong>Ways of Making</strong>
      <span>Curated guide to five standalone tools: Brand Smoothing Test, Layer Cake, Myna, Invisibility Audit, and Australian Agent Audit.</span>
    </div>
    <span class="doorway-arrow" aria-hidden="true">→</span>
  </a>
</section>
</article>`;

  return `<!doctype html>
<html lang="en" data-side="${side}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="${side === "making" ? "dark" : "light"}">
<meta name="theme-color" content="${side === "making" ? "#11100E" : "#F5F0E6"}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(pageDesc)}">
<link rel="canonical" href="${esc(pageUrl)}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/spacegrotesk-0640890476.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/dmsans-9fea608a94.woff2" as="font" type="font/woff2" crossorigin>
<link rel="alternate" type="text/markdown" href="${esc(view?.agentHref || "/index.md")}">
<link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt">
<meta property="og:type" content="${view ? "article" : "website"}"><meta property="og:site_name" content="Jack Smyth"><meta property="og:url" content="${esc(pageUrl)}">
<meta property="og:title" content="${esc(pageTitle)}"><meta property="og:description" content="${esc(pageDesc)}">
<meta property="og:image" content="${esc(ogImage)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(pageTitle)}"><meta name="twitter:description" content="${esc(pageDesc)}"><meta name="twitter:image" content="${esc(ogImage)}">
<script nonce="${nonce}">document.documentElement.classList.add('fw-js');</script>
<script nonce="${nonce}" type="application/ld+json">${JSON.stringify(ld)}</script>
<style nonce="${nonce}">${CRITICAL_CSS}</style>
</head>
<body>
<a class="sk" href="#main">Skip to content</a>
<header class="top">
  <div class="primary-nav">
    <a class="brand-home" href="/">Jack Smyth</a>
    <nav class="side-switch" aria-label="Site side">
      <a href="/"${side === "seeing" ? ' aria-current="page"' : ""}>Seeing</a>
      <a href="/making"${side === "making" ? ' aria-current="page"' : ""}>Making</a>
    </nav>
    <a class="nav-mcp" href="/llms.txt" title="Machine-readable knowledge base and MCP">/mcp</a>
  </div>
</header>
<main id="main" tabindex="-1">
${view ? view.body : seeingBody}
</main>
<footer>
  <div class="ft-row">
    <span>Jack Smyth · Country Lead, Australia · <a href="https://thebrandtechgroup.com" rel="noopener">The Brandtech Group</a> · <a href="https://linkedin.com/in/jtsmyth" rel="noopener">LinkedIn ↗</a></span>
    <span>For agents &amp; research: <a href="/llms.txt">llms.txt</a> · <a href="/llms-full.txt">llms-full.txt</a> · <a href="/knowledge.json">JSON</a> · <a href="/.well-known/mcp.json">MCP</a> · <a href="/privacy">Privacy</a></span>
  </div>
</footer>
<script src="/webmcp.js" defer></script>
${view?.isStudy ? "" : `<script src="/home-ui.js?v=${HOME_UI_VER}" defer></script>`}
</body></html>`;
}
