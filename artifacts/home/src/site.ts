import { createHash } from "node:crypto";
import { SITE, SOURCES, WORKS, sourceRefs } from "./knowledge.js";
import { homeClientScript } from "./home-client.js";
import { renderLabelReturn, renderPlateI, renderPlateII, renderPlateIII, renderPlateIV } from "./plates.js";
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
  --cobalt:#1D3A7A;--sage:#2C6B4F;
  --inv-bg:#11100E;--inv-fg:#F5F0E6;--inv-vermilion:#FF6B52;
  --sans:"DM Sans",ui-sans-serif,system-ui,-apple-system,sans-serif;
  --display:"Space Grotesk",var(--sans);
  --mono:"DM Mono",ui-monospace,SFMono-Regular,Menlo,monospace;
  --text-body:1rem;--text-sm:0.875rem;
  --ease:cubic-bezier(0.22,1,0.36,1);
}
:root[data-side="making"]{
  color-scheme:dark;
  --paper:#11100E;--bg:#11100E;--plate:#1A1815;--surface:#1F1D19;
  --fg:#F5F0E6;--body-ink:#CFC7B8;--mut:#A1998B;--line:#302C26;
  --vermilion:#FF6B52;--vermilion-plate:#FF6247;--vermilion-wash:rgba(255,98,71,.16);
  --cobalt:#7BA4FF;--sage:#5CD69C;
  --inv-bg:#F5F0E6;--inv-fg:#161513;--inv-vermilion:#B82C15;
}

*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:76px}
body{margin:0;background:var(--bg);color:var(--fg);font:400 1rem/1.65 var(--sans);font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;overflow-wrap:break-word}
h1,h2,h3,h4{font-family:var(--display);font-weight:600}
h1,h2,h3{text-wrap:balance}p{text-wrap:pretty}
:where(a,code){overflow-wrap:anywhere}
a{color:inherit;text-decoration-color:var(--vermilion);text-underline-offset:3px}
a:hover{color:var(--vermilion)}
:focus-visible{outline:2px solid var(--cobalt);outline-offset:3px}
::selection{background:var(--vermilion-wash);color:var(--fg)}
.sk{position:absolute;left:-999px}.sk:focus{left:12px;top:12px;background:var(--cobalt);color:#FDFBF7;padding:8px 12px;z-index:9}

/* Streamlined 3-element header — single row from 320px to 1440px */
header.top{position:sticky;top:0;z-index:10;background:color-mix(in srgb,var(--bg) 94%,transparent);border-bottom:1px solid var(--line);backdrop-filter:blur(8px)}
.primary-nav{max-width:1120px;margin:auto;padding:10px 20px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px}
.brand-home{justify-self:start;font:700 1.15rem/1 var(--display);letter-spacing:-.04em;text-decoration:none;color:var(--fg);padding:8px 0;white-space:nowrap}
.brand-home:hover{color:var(--vermilion)}
.side-switch{justify-self:center;display:inline-flex;align-items:center;padding:3px;border:1px solid var(--fg);border-radius:2px;background:var(--surface);gap:2px}
.side-switch a{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:6px 14px;font:600 0.875rem/1 var(--sans);text-decoration:none;color:var(--mut);border-radius:1px;white-space:nowrap;transition:background-color 160ms var(--ease),color 160ms var(--ease)}
.side-switch a:hover{color:var(--fg)}
.side-switch a[aria-current="page"]{background:var(--fg);color:var(--bg)}
.side-switch a[aria-current="page"]::after{content:"";position:absolute;inset:auto 8px 3px;border-bottom:2px solid var(--vermilion-plate)}
.nav-mcp{justify-self:end;font:500 0.8125rem/1 var(--mono);color:var(--mut);text-decoration:none;padding:8px 10px;border:1px solid var(--line);border-radius:2px;background:var(--surface);white-space:nowrap;min-height:36px;display:inline-flex;align-items:center}
.nav-mcp:hover{color:var(--fg);border-color:var(--fg)}
@media (max-width:520px){
  .primary-nav{padding:8px 12px;gap:8px}
  .brand-home{font-size:1rem}
  .side-switch a{padding:6px 11px;font-size:0.8125rem;min-height:38px}
  .nav-mcp{padding:6px 8px;font-size:0.75rem;min-height:38px}
}
@media (pointer:coarse){
  .side-switch a,.nav-mcp,.btn,button,.sp-pill{min-block-size:44px}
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
.fw-essay{max-width:740px;margin:0 auto;padding:32px 0 64px}
.fw-open{padding-bottom:32px;border-bottom:1.5px solid var(--fg)}
.fw-open h1{font-size:clamp(2.45rem,8vw,5rem);line-height:.96;letter-spacing:-.045em;margin:0 0 22px;color:var(--fg)}
.fw-open p{font-size:1.1rem;line-height:1.66;color:var(--body-ink);margin:0 0 16px;max-width:60ch}
.fw-open p.fw-hook{font-size:1.16rem;color:var(--fg);font-weight:500}
.fw-open .fw-byline{font:400 .84rem/1.5 var(--mono);color:var(--mut);margin:22px 0 0;padding-top:14px;border-top:1px solid var(--line);max-width:none}

.fw-proof{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0 0 26px}
.fw-proof a{position:relative;display:block;aspect-ratio:4/3;overflow:hidden;background:var(--plate);border:1px solid var(--line)}
.fw-proof img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .3s var(--ease)}
.fw-proof a:hover img{transform:scale(1.05)}
.fw-proof small{position:absolute;left:0;bottom:0;background:var(--paper);color:var(--fg);font:500 .78rem/1 var(--mono);padding:5px 7px}
.fw-proof a:is(:hover,:focus-visible) small{background:var(--vermilion-plate);color:#FDFBF7}

.fw-ch{padding:40px 0;border-bottom:1px solid var(--line);content-visibility:auto;contain-intrinsic-size:auto 760px}
.fw-ch-num{display:block;font:600 0.8125rem var(--mono);color:var(--vermilion);letter-spacing:.04em;margin-bottom:6px}
.fw-ch h2{font-size:clamp(1.65rem,3.6vw,2.35rem);line-height:1.1;letter-spacing:-.03em;margin:0 0 16px;color:var(--fg)}
.fw-ch p{font-size:1.05rem;line-height:1.68;color:var(--body-ink);margin:0 0 16px;max-width:62ch}
.fw-ch p strong{color:var(--fg)}
.fw-ch blockquote{margin:22px 0;padding:15px 18px;border-left:3px solid var(--vermilion-plate);background:var(--plate);font-size:1.06rem;line-height:1.6;color:var(--fg)}
.fw-ch blockquote p{margin:0;color:var(--fg)}
.fw-ch .fw-wager{font-family:var(--display);font-size:clamp(1.5rem,4.2vw,2.35rem);line-height:1.08;font-weight:700;color:var(--fg);letter-spacing:-.02em;margin:22px 0 16px}
.fw-onward{margin-top:16px;font:600 0.94rem var(--sans)}
.fw-onward a{text-decoration:none;border-bottom:1.5px solid var(--vermilion-plate);padding-bottom:2px;color:var(--fg)}
.fw-onward a:hover{color:var(--vermilion)}

.fw-js-only{display:none}
html.fw-js .fw-js-only{display:block}
html.fw-js .fw-zip-rail.fw-js-only{display:block}
.fw-plate{margin:22px 0;border:1px solid var(--line);background:var(--surface)}
.fw-stage{position:relative;overflow:hidden;background:var(--plate)}
.fw-stage-bag,.fw-stage-fan{aspect-ratio:4/3}
.fw-stage-door{aspect-ratio:16/9}
.fw-stage-sisters{aspect-ratio:600/303}
.fw-layer{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.fw-layer-mark{transition:opacity 180ms ease}
.fw-plate-i .fw-stage-wine{display:grid;grid-template-columns:1fr;background:var(--surface)}
.fw-wine-detail{position:relative;aspect-ratio:4/3;overflow:hidden;background:var(--plate)}
.fw-wine-copy-box{display:grid;align-items:center;padding:18px;border-top:1px solid var(--line);background:var(--surface)}
.fw-wine-space{grid-area:1/1;visibility:hidden;pointer-events:none;font:500 1.08rem/1.5 var(--sans)}
.fw-wine-copy{grid-area:1/1;margin:0!important;font:500 1.08rem/1.5 var(--sans);color:var(--fg)!important}
@media (min-width:680px){
  .fw-plate-i .fw-stage-wine{grid-template-columns:58% 42%}
  .fw-wine-copy-box{border-top:0;border-left:1px solid var(--line);padding:22px}
  .fw-wine-copy,.fw-wine-space{font-size:1.2rem}
}
.fw-controls{padding:14px 18px;border-top:1px solid var(--line);background:var(--plate)}
.fw-range-head,.fw-beat-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:8px;font:500 0.8125rem var(--mono);color:var(--mut)}
.fw-counter{color:var(--fg);font-weight:600}
.fw-range-row{display:flex;align-items:center;gap:10px}
.fw-step-btn{min-width:36px;min-height:36px;padding:4px 10px!important;background:var(--surface)!important;color:var(--fg)!important;border:1px solid var(--line)!important}
.fw-step-btn:hover{border-color:var(--fg)!important}
.fw-range{flex:1;accent-color:var(--vermilion-plate);cursor:pointer;height:28px;touch-action:pan-y}
.fw-action-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.fw-btn{padding:8px 14px!important;font-size:0.875rem!important}
.fw-btn[aria-pressed="true"]{background:var(--vermilion-plate)!important;border-color:var(--vermilion-plate)!important;color:#FDFBF7!important}
.fw-chip{background:var(--surface)!important;color:var(--fg)!important;border:1px solid var(--line)!important;padding:8px 12px!important;font-size:0.8125rem!important}
.fw-chip:hover,.fw-chip[aria-pressed="true"]{border-color:var(--fg)!important;background:var(--fg)!important;color:var(--bg)!important}
.fw-cap{padding:10px 18px;border-top:1px solid var(--line);font:400 0.8125rem/1.5 var(--mono);color:var(--mut);background:var(--surface)}
.fw-cap strong{color:var(--fg)}
.fw-noscript{padding:12px 18px;border-top:1px solid var(--line);font-size:0.875rem;color:var(--body-ink)}
.fw-mask-reveal{position:absolute;inset:0;clip-path:inset(0 100% 0 0);pointer-events:none}
.fw-swing-tag{position:absolute;top:14px;left:16px;z-index:2;background:var(--paper);color:var(--fg);border:1px solid var(--fg);padding:4px 10px;font:600 0.8125rem var(--mono)}
.fw-zip-rail{position:absolute;inset:0;width:100%;height:100%;z-index:3;touch-action:pan-y}
.fw-rail-track{stroke:rgba(253,251,247,.38);stroke-width:3;stroke-linecap:round}
.fw-rail-fill{stroke:var(--vermilion-plate);stroke-width:4;stroke-linecap:round}
.fw-ring-handle{cursor:grab}.fw-ring-hit{fill:transparent;stroke:transparent;stroke-width:32px;vector-effect:non-scaling-stroke}
.fw-ring-outer{fill:#C79A4B;stroke:#161513;stroke-width:3.5}.fw-ring-inner{fill:var(--paper);stroke:#161513;stroke-width:2}
.fw-reveal-line{margin:0!important;font:600 0.94rem/1.45 var(--sans);color:var(--fg)!important;flex:1 1 200px}
.fw-reveal-line:empty{display:none}
.fw-door-threshold{position:absolute;left:41.5%;right:27.5%;bottom:22%;height:11%;overflow:hidden;pointer-events:none;z-index:3}
.fw-door-shadow{position:absolute;left:0;bottom:0;width:48%;height:100%;background:radial-gradient(ellipse at center,rgba(15,13,12,.85) 0%,rgba(15,13,12,0) 72%);opacity:0}
.fw-door-latch{position:absolute;right:29.4%;top:2.6%;width:5.8%;height:3.2%;border-radius:3px;background:linear-gradient(90deg,rgba(248,226,160,.55),rgba(32,26,18,.35));opacity:0;transform-origin:85% 50%;z-index:3}
.fw-strip-progress{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(22,21,19,.25);z-index:4}
.fw-strip-bar{display:block;height:100%;width:0;background:var(--vermilion-plate)}
.fw-status-note{font:500 0.8125rem var(--mono);color:var(--mut);margin-left:auto}
.fw-sound-desc{margin:8px 0 0!important;font:400 0.8125rem/1.45 var(--mono);color:var(--mut)!important}
.fw-tick-svg{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
.fw-tick-ghost{fill:none;stroke:rgba(22,21,19,.12);stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round}
.fw-tick-stroke{fill:none;stroke:var(--fg);stroke-width:5.2;stroke-linecap:round;stroke-linejoin:round}
.fw-tick-settle{fill:var(--vermilion-plate);transform-box:fill-box;transform-origin:center}
.fw-beat-rail{position:relative;height:44px;margin:4px 12px 6px;cursor:pointer;touch-action:pan-y}
.fw-beat-track{position:absolute;left:0;right:0;top:50%;height:2px;background:var(--fg);transform:translateY(-50%)}
.fw-beat-dot{position:absolute;top:50%;transform:translate(-50%,-50%);border-radius:50%}
.fw-beat-fixed{width:14px;height:14px;background:var(--fg);border:2px solid var(--paper)}
.fw-beat-start{left:0}.fw-beat-end{left:100%}
.fw-beat-mid{left:27.27%;width:44px!important;height:44px!important;padding:0!important;background:transparent!important;border:0!important;cursor:ew-resize}
.fw-beat-mid::after{content:"";display:block;width:22px;height:22px;margin:auto;border-radius:50%;background:var(--vermilion-plate);border:2px solid var(--paper);box-shadow:0 0 0 1.5px var(--fg)}
.fw-return{margin:18px 0 22px;padding:16px 18px;border:1px solid var(--line);border-left:3px solid var(--vermilion-plate);background:var(--surface)}
.fw-return-crop{margin-top:14px}.fw-return-crop[hidden]{display:none!important}
.fw-sister-ink,.fw-sister-emboss{transition:opacity 180ms ease}
.fw-sister-emboss{opacity:0;mix-blend-mode:multiply}
.fw-beat-markers{position:absolute;left:10%;right:58%;bottom:10px;display:flex;justify-content:space-between;z-index:4;pointer-events:none}
.fw-return-pulse{width:9px;height:9px;border-radius:50%;background:rgba(22,21,19,.2);transition:transform 160ms ease,background-color 160ms ease}
.fw-return-pulse.is-lit{background:var(--vermilion-plate);transform:scale(1.4)}
.fw-return-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}
.fw-return-line{margin:0!important;font:600 1.05rem/1.4 var(--display);color:var(--fg)!important}
.fw-return-actions{display:flex;gap:10px;align-items:center}
.fw-link-quiet{font:500 0.875rem var(--mono);color:var(--mut);text-decoration:none;border-bottom:1px solid var(--line);padding:6px 0}
.fw-link-quiet[hidden]{display:none}
.fw-close{padding:40px 0 28px}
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
.sp-pill{background:transparent!important;color:var(--mut)!important;border:1px solid var(--line)!important;padding:5px 10px!important;font:600 0.75rem/1 var(--mono)!important;min-height:30px}
.sp-pill[aria-pressed="true"]{background:var(--fg)!important;color:var(--bg)!important;border-color:var(--fg)!important}
.sp-body{padding:18px}
.sp-verdict{margin:0 0 12px;font:500 0.98rem/1.4 var(--display);color:var(--body-ink)}
.sp-verdict strong{color:var(--vermilion)}
.sp-venn-svg{display:block;width:100%;height:auto}
.sp-v-ring{fill:none;stroke:var(--fg);stroke-opacity:.45;stroke-width:1.6}
.sp-v-lens{fill:var(--fg);fill-opacity:.92}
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

@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
`.replace(/\n\s+/g, "\n");

export function page(base: string, view?: PageView, nonce = "") {
  const side: "seeing" | "making" = view?.side || "seeing";
  const currentPath = view?.path || "/";
  const pageUrl = `${base}${currentPath}`;
  const pageTitle = view?.title || "How machines see brands. · Jack Smyth";
  const pageDesc =
    view?.description ||
    "How machines see brands: four ways machines mediate a brand's relationship with people—Compression, Selection, Expansion and Translation. By Jack Smyth.";
  const ogImage = `${base}/og-image-v2.png`;
  const lastMod = "2026-12-18";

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
              contentUrl: `${base}/plates/fw-wine-full.webp`,
              width: 1200,
              height: 900,
              name: "Plate I · Compression — How to lose a vineyard",
              creator: { "@id": `${base}/#jack` },
            },
            {
              "@type": "ImageObject",
              contentUrl: `${base}/plates/fw-bag-closed.webp`,
              width: 1200,
              height: 900,
              name: "Plate II · Selection — Would you buy 'easy to use'?",
              creator: { "@id": `${base}/#jack` },
            },
            {
              "@type": "ImageObject",
              contentUrl: `${base}/plates/fw-door-landing.webp`,
              width: 1280,
              height: 720,
              name: "Plate III · Expansion — Is someone coming home?",
              creator: { "@id": `${base}/#jack` },
            },
            {
              "@type": "ImageObject",
              contentUrl: `${base}/plates/fw-fan-leaves.webp`,
              width: 1200,
              height: 900,
              name: "Plate IV · Translation — Can you see a sound?",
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

  const seeingBody = `<article class="fw-essay">
<section class="fw-open">
  <h1>How machines see brands.</h1>
  <nav class="fw-proof" aria-label="Jump to an interactive plate">
    <a href="#compression" aria-label="I · Compression — What survives?">
      <img src="/plates/thumbs/proof-1.webp" width="360" height="270" alt="" fetchpriority="high" decoding="async">
      <small aria-hidden="true">I</small>
    </a>
    <a href="#selection" aria-label="II · Selection — Who gets to describe you?">
      <img src="/plates/thumbs/proof-2.webp" width="360" height="270" alt="" fetchpriority="high" decoding="async">
      <small aria-hidden="true">II</small>
    </a>
    <a href="#expansion" aria-label="III · Expansion — What did I leave out?">
      <img src="/plates/thumbs/proof-3.webp" width="360" height="270" alt="" fetchpriority="high" decoding="async">
      <small aria-hidden="true">III</small>
    </a>
    <a href="#translation" aria-label="IV · Translation — Can you see a sound?">
      <img src="/plates/thumbs/proof-4.webp" width="360" height="270" alt="" fetchpriority="high" decoding="async">
      <small aria-hidden="true">IV</small>
    </a>
  </nav>
  <p class="fw-hook">The bit of John Berger’s <em>Ways of Seeing</em> I keep coming back to is the music.</p>
  <p>In 1972, Berger showed us how to change a Caravaggio. He changed the soundtrack. Italian opera, then a religious chorale.</p>
  <p>In 2025 I called AI agents the most important audience you’ll never meet. I’ve changed my mind. The audience is still human. The medium now has ways of seeing of its own.</p>
  <p>How much of your brand have you ever put into words?</p>
  <p class="fw-byline">Jack Smyth · Country Lead, Australia · <a href="https://thebrandtechgroup.com" rel="noopener">The Brandtech Group</a></p>
</section>

<section class="fw-ch" id="compression">
  <span class="fw-ch-num">I · Compression</span>
  <h2>What survives?</h2>
  <p>We took the 15 most distinctive words from each of 33 brands’ websites. Across 1,369 AI answers to category questions, 72% of those words never appeared.</p>
  ${renderPlateI("home")}
  <p>I can count the missing words. I can’t tell you how much of the brand went with them.</p>
  <p>What if a machine got every fact right and left out the one thing I’d recognise you by?</p>
  <p class="fw-onward"><a href="/making#tool-smoothing">Test it live: The Brand Smoothing Test →</a></p>
</section>

<section class="fw-ch" id="selection">
  <span class="fw-ch-num">II · Selection</span>
  <h2>Who gets to describe you?</h2>
  <p>The most useful thing a brand can say is something worth having someone else say.</p>
  <p>You can write “easy to use” on a swing tag. I’d rather watch someone open the zip in ski gloves.</p>
  ${renderPlateII("home")}
  <p>Just eight of the 412 YouTube videos AI cited in our study came from official brand channels. Perhaps there were simply more independent reviews to choose from.</p>
  <p class="fw-onward"><a href="/making#tool-myna">Pull live AU receipts inside your AI: Myna →</a></p>
</section>

<section class="fw-ch" id="expansion">
  <span class="fw-ch-num">III · Expansion</span>
  <h2>What did I leave out?</h2>
  ${renderPlateIII("home")}
  <p>Berger had a Caravaggio. I’ve got a bag on a landing.</p>
  <p>Did you change your mind about who’s on the other side?</p>
  <p>Gemini picked out a chart in my eleven-minute talk that I’d neglected to mention in the eleven-word description. Hardly a fair fight.</p>
  <p>Give it the transcript, the titles and every word on screen. What would it still need eyes and ears for?</p>
  <p class="fw-onward"><a href="/making#tool-invisibility">Monitor brand drift &amp; convergence: Invisibility Audit →</a></p>
</section>

<section class="fw-ch" id="translation">
  <span class="fw-ch-num">IV · Translation</span>
  <h2>Can you see a sound?</h2>
  <p>There’s a small problem with my bank’s sonic identity.</p>
  <p>My phone’s on silent.</p>
  ${renderPlateIV("home")}
  <blockquote><p>Take the three notes a bank plays when a payment clears. Use their rhythm to animate the tick on my screen.</p></blockquote>
  <p>Would I recognise my bank by the way a tick moves?</p>
  <p>That’s what excites me about multimodal branding. A composer could be writing the brief for an interface nobody’s invented yet.</p>
  <p class="fw-wager">Every asset is a brief.</p>
  ${renderLabelReturn("home")}
  <p class="fw-onward"><a href="/making#tool-agent-audit">Watch real agents meet Australian brands: agentaudit.com.au →</a></p>
</section>

<section class="fw-close" id="work-with-me">
  <h2>What are your brand assets communicating <em>to and through</em> machines?</h2>
  <p>Pick one you’d hate to lose. <a href="https://linkedin.com/in/jtsmyth" target="_blank" rel="noopener">Write to me ↗</a></p>
  <a class="doorway doorway-to-making" href="/making">
    <div>
      <span class="doorway-kicker">Step inside · Inverse darkroom</span>
      <strong>Ways of Making</strong>
      <span>Curated guide to four standalone tools: Brand Smoothing Test, Myna, Invisibility Audit, and Australian Agent Audit.</span>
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
