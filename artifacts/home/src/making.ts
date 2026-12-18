// Side B: "Ways of Making" (/making) — Darkroom Obsidian Inverse Canvas.
// Curated guide to Jack Smyth's four standalone working experiments, each paired
// with a zero-dependency interactive specimen preview (never broken X-Frame-Options iframes),
// a plain-English explainer, direct launch link, and copyable MCP endpoint.

import { STANDALONE_TOOLS } from "./standalone-tools.js";

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function renderSmoothingSpecimen(): string {
  return `<div class="sp-frame" data-specimen="smoothing">
  <div class="sp-chrome">
    <span class="sp-host">THE SMOOTHING MACHINE</span>
    <div class="sp-pills" role="group" aria-label="Brand smoothing example">
      <button type="button" class="sp-pill" data-smooth-brand="cotton-on" aria-pressed="true">Cotton On</button>
      <button type="button" class="sp-pill" data-smooth-brand="subaru" aria-pressed="false">Subaru</button>
    </div>
  </div>
  <div class="sp-body">
    <p class="sp-verdict" data-smooth-verdict>AI kept two words: <strong>affordable &amp; basics.</strong></p>
    <div class="sp-venn" role="img" aria-label="Optical Venn diagram comparing brand website vocabulary with words surviving in AI answers">
      <svg viewBox="0 0 460 204" class="sp-venn-svg" aria-hidden="true">
        <defs>
          <clipPath id="sp-clip-l"><circle cx="180" cy="102" r="88"/></clipPath>
        </defs>
        <circle cx="280" cy="102" r="88" clip-path="url(#sp-clip-l)" fill="#F5F0E6"/>
        <circle cx="180" cy="102" r="88" class="sp-v-ring"/>
        <circle cx="280" cy="102" r="88" class="sp-v-ring"/>
        <text x="132" y="11" text-anchor="middle" class="sp-v-lbl">BRAND SITE</text>
        <text x="328" y="11" text-anchor="middle" class="sp-v-lbl">AI ANSWERS</text>
        <text x="230" y="201" text-anchor="middle" class="sp-v-lbl sp-v-accent">SURVIVED</text>
        <g data-smooth-left>
          <text x="134" y="78" text-anchor="middle" class="sp-v-word sp-v-cut">sun-drenched</text>
          <text x="134" y="104" text-anchor="middle" class="sp-v-word sp-v-cut">effortless</text>
          <text x="134" y="130" text-anchor="middle" class="sp-v-word sp-v-cut">Aussie vibe</text>
        </g>
        <g data-smooth-mid>
          <text x="230" y="96" text-anchor="middle" class="sp-v-keep">affordable</text>
          <text x="230" y="114" text-anchor="middle" class="sp-v-keep">basics</text>
        </g>
        <g data-smooth-right>
          <text x="326" y="78" text-anchor="middle" class="sp-v-sub">fast fashion</text>
          <text x="326" y="104" text-anchor="middle" class="sp-v-sub">return window</text>
          <text x="326" y="130" text-anchor="middle" class="sp-v-sub">click &amp; collect</text>
        </g>
      </svg>
    </div>
    <div class="sp-metrics">
      <div><strong data-smooth-surv>13%</strong><span>survived</span></div>
      <div><strong data-smooth-mult>1.8×</strong><span>smoother in AI</span></div>
      <div><strong>1,369</strong><span>LLM answers</span></div>
    </div>
  </div>
</div>`;
}

function renderMynaSpecimen(): string {
  return `<div class="sp-frame" data-specimen="myna">
  <div class="sp-chrome">
    <span class="sp-host">MYNA · LIVE AU RECEIPT</span>
    <div class="sp-pills" role="group" aria-label="Myna preview mode">
      <button type="button" class="sp-pill" data-myna-view="receipt" aria-pressed="true">AU Receipt</button>
      <button type="button" class="sp-pill" data-myna-view="mcp" aria-pressed="false">MCP Pulse</button>
    </div>
  </div>
  <div class="sp-body">
    <div data-myna-panel="receipt">
      <p class="sp-subline">Temple &amp; Webster (<code>templeandwebster.com.au</code>)</p>
      <div class="sp-receipt-grid">
        <div class="sp-rcell">
          <span class="sp-tag sp-tag-obs">OBSERVED</span>
          <strong>326 live AU ads</strong>
          <small>218 Meta AU · 94 Google · 14 LinkedIn</small>
        </div>
        <div class="sp-rcell">
          <span class="sp-tag sp-tag-obs">OBSERVED</span>
          <strong>1.42M / mo · 50% AI SOV</strong>
          <small>2 of 4 AU prompts · unbid A$1.15</small>
        </div>
        <div class="sp-rcell">
          <span class="sp-tag sp-tag-inf">INFERRED</span>
          <strong>14–21d creative lag</strong>
          <small>61% discount hooks · promo wear-out</small>
        </div>
      </div>
    </div>
    <div data-myna-panel="mcp" hidden>
      <p class="sp-subline">Inside Claude, ChatGPT, or Gemini · <code>POST /api/mcp</code></p>
      <pre class="sp-code"><code>→ myna_quick_pulse({ domain: "templeandwebster.com.au" })
{
  "active_ads_au": 326,           // OBSERVED
  "ai_shopping_sov": "50%",       // OBSERVED
  "non_brand_cpc_aud": 3.40,      // OBSERVED
  "creative_fatigue": "14-21d"    // INFERRED
}</code></pre>
    </div>
  </div>
</div>`;
}

function renderInvisibilitySpecimen(): string {
  return `<div class="sp-frame" data-specimen="invisibility">
  <div class="sp-chrome">
    <span class="sp-host">DUAL-AXIS RISK MONITOR</span>
    <div class="sp-pills" role="group" aria-label="Invisibility risk comparison">
      <button type="button" class="sp-pill" data-inv-mode="distinct" aria-pressed="true">Distinctive</button>
      <button type="button" class="sp-pill" data-inv-mode="smoothed" aria-pressed="false">GEO-Smoothed</button>
    </div>
  </div>
  <div class="sp-body">
    <div class="sp-score-row">
      <div class="sp-score-big">
        <strong data-inv-score>19</strong><span>/ 100</span>
      </div>
      <div class="sp-score-meta">
        <strong data-inv-band>Distinctive</strong>
        <small data-inv-note>Low category convergence · anchored to declared voice</small>
      </div>
    </div>
    <div class="sp-bars">
      <div class="sp-bar-row">
        <span>Axis A · Category Convergence (65%)</span>
        <output data-inv-a>16 / 100</output>
        <div class="sp-track"><div class="sp-fill" data-inv-a-bar></div></div>
      </div>
      <div class="sp-bar-row">
        <span>Axis B · Brand Drift (35%)</span>
        <output data-inv-b>24 / 100</output>
        <div class="sp-track"><div class="sp-fill sp-fill-cobalt" data-inv-b-bar></div></div>
      </div>
    </div>
    <p class="sp-legal">Brand-analytics software service, not an APRA/ASIC-regulated insurance or financial product.</p>
  </div>
</div>`;
}

function renderAgentAuditSpecimen(): string {
  return `<div class="sp-frame" data-specimen="agent-audit">
  <div class="sp-chrome">
    <span class="sp-host">AGENTAUDIT.COM.AU · 2026-12</span>
    <div class="sp-pills" role="group" aria-label="Inspect Australian brand score">
      <button type="button" class="sp-pill" data-aa-brand="hnry" aria-pressed="true">Hnry</button>
      <button type="button" class="sp-pill" data-aa-brand="commbank" aria-pressed="false">CommBank</button>
      <button type="button" class="sp-pill" data-aa-brand="woolworths" aria-pressed="false">Woolworths</button>
    </div>
  </div>
  <div class="sp-body">
    <div class="sp-metrics sp-metrics-top">
      <div><strong>15%</strong><span>resolved cleanly</span></div>
      <div><strong>2.8/5</strong><span>mean satisfaction</span></div>
      <div><strong>WAF 403</strong><span>#1 blocker</span></div>
    </div>
    <div class="sp-aa-card">
      <div class="sp-aa-top">
        <strong data-aa-name>Hnry (Lorikeet Concierge)</strong>
        <span class="sp-aa-score" data-aa-score>4.1 / 5</span>
      </div>
      <p data-aa-detail>Top-ranked Australian service across 24 Gemini &amp; Meta Muse runs. Clear public policy answers without login walls or automated WAF blocks.</p>
      <small data-aa-meta>10 ABS-grounded AU personas · 12 major AU brands · monthly refresh</small>
    </div>
  </div>
</div>`;
}

function renderLayerCakeSpecimen(): string {
  return `<div class="sp-frame" data-specimen="layer-cake">
  <div class="sp-chrome">
    <span class="sp-host">LAYER CAKE · GEMINI 4 MODALITIES</span>
    <div class="sp-pills" role="group" aria-label="Layer Cake teardown preset">
      <button type="button" class="sp-pill" data-lc-sp="headphones" aria-pressed="true">Headphones</button>
      <button type="button" class="sp-pill" data-lc-sp="skincare" aria-pressed="false">Skincare</button>
      <button type="button" class="sp-pill" data-lc-sp="workspace" aria-pressed="false">B2B SaaS</button>
    </div>
  </div>
  <div class="sp-body">
    <p class="sp-verdict" data-lc-sp-verdict><strong>65% non-text signal</strong> drives the AI Mode verdict.</p>
    <div class="sp-bars">
      <div class="sp-bar-row">
        <span>01 Image (70 tok/frame)</span>
        <output data-lc-sp-img>22%</output>
        <div class="sp-track"><div class="sp-fill" data-lc-sp-img-bar></div></div>
      </div>
      <div class="sp-bar-row">
        <span>02 Voice (32 tok/sec)</span>
        <output data-lc-sp-voi>15%</output>
        <div class="sp-track"><div class="sp-fill sp-fill-cobalt" data-lc-sp-voi-bar></div></div>
      </div>
      <div class="sp-bar-row">
        <span>03 Video (1 FPS motion)</span>
        <output data-lc-sp-vid>28%</output>
        <div class="sp-track"><div class="sp-fill" data-lc-sp-vid-bar></div></div>
      </div>
      <div class="sp-bar-row">
        <span>04 Text (transcript)</span>
        <output data-lc-sp-txt>35%</output>
        <div class="sp-track"><div class="sp-fill sp-fill-cobalt" data-lc-sp-txt-bar></div></div>
      </div>
    </div>
    <p class="sp-legal" data-lc-sp-delta>Blindfold delta: Text misses two-handed control fumbling, squinting at an ambiguous LED, and magnetic cushion swaps.</p>
  </div>
</div>`;
}

function specimenFor(id: string): string {
  if (id === "brand-smoothing-test") return renderSmoothingSpecimen();
  if (id === "layer-cake") return renderLayerCakeSpecimen();
  if (id === "myna") return renderMynaSpecimen();
  if (id === "invisibility-audit") return renderInvisibilitySpecimen();
  return renderAgentAuditSpecimen();
}

export function renderMakingBody(): string {
  const indexLinks = STANDALONE_TOOLS.map(
    (t) => `<a href="#tool-${t.slug}"><span class="mk-idx-n">${t.numeral}</span>${esc(t.name)}</a>`,
  ).join("");

  const sections = STANDALONE_TOOLS.map((t) => {
    const protocols = [
      "MCP",
      ...(t.webmcp ? ["WebMCP"] : []),
      ...(t.agentCardUrl ? ["A2A 1.0"] : []),
      ...(t.llmsUrl ? ["llms.txt"] : []),
    ].join(" · ");

    return `<section class="mk-tool" id="tool-${t.slug}">
  <div class="mk-copy">
    <div class="mk-meta-line"><span class="mk-num">${t.numeral}</span><span>${esc(t.lensLabel)}</span></div>
    <h2>${esc(t.name)}</h2>
    <p class="mk-tagline">${esc(t.tagline)}</p>
    <p class="mk-explainer">${esc(t.explainer)}</p>
    <dl class="mk-facts">
      <div><dt>Address</dt><dd>${esc(t.displayHost)}</dd></div>
      <div><dt>Agent surface</dt><dd>${esc(protocols)}</dd></div>
      <div><dt>Method</dt><dd>${esc(t.stackNote)}</dd></div>
    </dl>
    <div class="mk-actions">
      <a class="btn mk-launch" href="${esc(t.url)}" target="_blank" rel="noopener">Open ${esc(t.name)} ↗</a>
      <button type="button" class="btn ghost mk-copy-mcp" data-copy-url="${esc(t.mcpUrl)}">Copy MCP URL</button>
    </div>
  </div>
  <div class="mk-preview">
    ${specimenFor(t.id)}
  </div>
</section>`;
  }).join("\n");

  return `<article class="mk-page">
<section class="mk-open">
  <h1>Ways of making.</h1>
  <p class="mk-lead">Working instruments built to test how models compress, read in parallel, triangulate, and express brands. Each runs independently at its own URL, with its own MCP server.</p>
  <nav class="mk-index" aria-label="Jump to an experiment">${indexLinks}</nav>
</section>

<div class="mk-list">
${sections}
</div>

<section class="mk-bridge" aria-label="Switch to Ways of Seeing">
  <a class="doorway doorway-to-seeing" href="/">
    <div>
      <span class="doorway-kicker">The front door · Warm paper</span>
      <strong>Read Ways of Seeing</strong>
      <span>Four interactive plates on how models compress, parse, triangulate, and refract brands.</span>
    </div>
    <span class="doorway-arrow" aria-hidden="true">←</span>
  </a>
</section>
</article>`;
}
