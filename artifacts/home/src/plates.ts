// SSR renderers for Ways of Seeing (/):
//   - Pure monochromatic archival SVG iconography shared across Lifecycle, Wayfinder, Chapters, and Plate IV
//   - CMO Lifecycle Loop Framework
//   - Sticky Wayfinder Rail
//   - Plate I   · Compression: 3 category tabs + 3-stage comparison + 1 slider
//   - Plate II  · Parallels:   16:9 clip decomposed into 4 parallel layers via scroll or 1 slider (reference benchmark)
//   - Plate III · Affinity:    121-voice mosaic + 1 zoom slider + quiet Plate II modality lens bar (zero study clutter)
//   - Plate IV  · Expression:  3 category tabs + 1 membrane stage with inline paired shifts + 1 slider

import {
  LIFECYCLE_LOOP_LINE,
  LIFECYCLE_STAGES,
  PLATE1_CATEGORIES,
  PLATE3_CLUSTERS,
  PLATE4_REFRACTIONS,
  type LifecycleStage,
  type Plate4Refraction,
  type StageToken,
} from "./plate-data.js";

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

// Pure monochromatic architectural linework (inherits currentColor cleanly on light or dark surfaces)
export function stageIcon(id: LifecycleStage["id"], cls = "fw-icon"): string {
  if (id === "compression") {
    return `<svg class="${cls}" viewBox="0 0 42 26" fill="none" aria-hidden="true">
      <line x1="4" y1="3" x2="4" y2="23" stroke="currentColor" stroke-width="2.2"/>
      <line x1="10" y1="7" x2="10" y2="23" stroke="currentColor" stroke-width="2.2"/>
      <line x1="16" y1="12" x2="16" y2="23" stroke="currentColor" stroke-width="2.2" opacity="0.45"/>
      <path d="M21 5L28 11.5M21 21L28 14.5" stroke="currentColor" stroke-width="1.2" opacity="0.38"/>
      <line x1="30" y1="13" x2="39" y2="13" stroke="currentColor" stroke-width="2.4"/>
    </svg>`;
  }
  if (id === "parallels") {
    return `<svg class="${cls}" viewBox="0 0 42 26" fill="none" aria-hidden="true">
      <polygon points="8,6 32,2.5 36,6 12,9.5" stroke="currentColor" stroke-width="1.4"/>
      <polygon points="8,11 32,7.5 36,11 12,14.5" stroke="currentColor" stroke-width="1.3" opacity="0.72"/>
      <polygon points="8,16 32,12.5 36,16 12,19.5" stroke="currentColor" stroke-width="1.3" opacity="0.48"/>
      <polygon points="8,21 32,17.5 36,21 12,24.5" stroke="currentColor" stroke-width="1.2" opacity="0.3"/>
    </svg>`;
  }
  if (id === "affinity") {
    return `<svg class="${cls}" viewBox="0 0 42 26" fill="none" aria-hidden="true">
      <rect x="8" y="2" width="7" height="6" stroke="currentColor" stroke-width="1.2" opacity="0.34"/>
      <rect x="17.5" y="2" width="7" height="6" stroke="currentColor" stroke-width="1.2" opacity="0.34"/>
      <rect x="27" y="2" width="7" height="6" stroke="currentColor" stroke-width="1.2" opacity="0.34"/>
      <rect x="8" y="10" width="7" height="6" stroke="currentColor" stroke-width="1.2" opacity="0.34"/>
      <rect x="17.5" y="10" width="7" height="6" fill="currentColor"/>
      <rect x="27" y="10" width="7" height="6" stroke="currentColor" stroke-width="1.2" opacity="0.34"/>
      <rect x="8" y="18" width="7" height="6" stroke="currentColor" stroke-width="1.2" opacity="0.34"/>
      <rect x="17.5" y="18" width="7" height="6" stroke="currentColor" stroke-width="1.2" opacity="0.34"/>
      <rect x="27" y="18" width="7" height="6" stroke="currentColor" stroke-width="1.2" opacity="0.34"/>
    </svg>`;
  }
  return `<svg class="${cls}" viewBox="0 0 42 26" fill="none" aria-hidden="true">
    <line x1="2" y1="13" x2="17" y2="13" stroke="currentColor" stroke-width="1.8"/>
    <line x1="20" y1="2" x2="20" y2="24" stroke="currentColor" stroke-width="2"/>
    <line x1="22.5" y1="13" x2="39" y2="4.5" stroke="currentColor" stroke-width="1.5"/>
    <line x1="22.5" y1="13" x2="39" y2="13" stroke="currentColor" stroke-width="1.4" opacity="0.65"/>
    <line x1="22.5" y1="13" x2="39" y2="21.5" stroke="currentColor" stroke-width="1.4" opacity="0.4"/>
  </svg>`;
}

export function renderLifecycleFramework(): string {
  const cards = LIFECYCLE_STAGES.map(
    (s, i) => `<a class="lc-step" href="${s.href}" data-lc-step="${s.id}">
      <div class="lc-step-top">
        <span class="lc-num">${s.numeral}</span>
        ${stageIcon(s.id, "lc-icon")}
      </div>
      <div class="lc-step-body">
        <strong class="lc-name">${esc(s.name)}</strong>
        <span class="lc-q">${esc(s.question)}</span>
        <p class="lc-sowhat">${esc(s.cmoSoWhat)}</p>
      </div>
      <span class="lc-jump" aria-hidden="true">Explore ${s.numeral} ↓</span>
      ${i < LIFECYCLE_STAGES.length - 1 ? `<span class="lc-arrow lc-arrow-${i + 1}" aria-hidden="true">→</span>` : ""}
    </a>`,
  ).join("");

  return `<nav class="lc-framework" id="lifecycle" aria-label="The four stage multimodal brand lifecycle">
  <div class="lc-head">
    <span class="lc-title">The multimodal brand lifecycle</span>
  </div>
  <div class="lc-grid">${cards}</div>
  <div class="lc-return">
    <svg class="lc-return-svg" viewBox="0 0 28 16" fill="none" aria-hidden="true">
      <path d="M25 2V7C25 10.5 22.5 12.5 19 12.5H4" stroke="currentColor" stroke-width="1.5"/>
      <path d="M8 9L3.5 12.5L8 15.5" stroke="currentColor" stroke-width="1.5"/>
    </svg>
    <span><strong>The loop:</strong> ${esc(LIFECYCLE_LOOP_LINE)}</span>
  </div>
</nav>`;
}

export function renderWayfinderRail(): string {
  const items = LIFECYCLE_STAGES.map(
    (s, idx) => `<a class="wf-link" href="${s.href}" data-wf-step="${s.id}"${idx === 0 ? ' aria-current="location"' : ""}>
      ${stageIcon(s.id, "wf-icon")}
      <span class="wf-num">${s.numeral}</span>
      <span class="wf-name">${esc(s.name)}</span>
    </a>`,
  ).join("");

  return `<nav class="fw-rail" data-fw-rail data-visible="0" aria-label="Current stage in the multimodal lifecycle">
  <div class="fw-rail-inner">
    <div class="wf-steps">${items}</div>
    <a class="wf-top" href="#lifecycle" aria-label="Return to the lifecycle overview" title="Lifecycle overview"><span aria-hidden="true">↺</span><span class="wf-top-lbl">Overview</span></a>
  </div>
</nav>`;
}

function renderTokens(tokens: readonly StageToken[]): string {
  return tokens
    .map((t) => {
      if (!t.kind) return esc(t.text);
      return `<span class="p1-tok p1-tok-${t.kind}">${esc(t.text)}</span>`;
    })
    .join("");
}

export function renderPlateI(): string {
  const first = PLATE1_CATEGORIES[0];
  const tabs = PLATE1_CATEGORIES.map(
    (c, idx) =>
      `<button type="button" class="fw-tab p1-cat-btn" data-p1-cat="${c.id}" aria-pressed="${idx === 0 ? "true" : "false"}">${esc(c.label)}</button>`,
  ).join("");

  return `<figure class="fw-plate fw-plate-i" data-fw-plate="compression" data-cat="${first.id}" data-stage="0">
  <div class="plate-bar">
    <div class="plate-tabs" role="group" aria-label="Select anonymised brand category">${tabs}</div>
    <span class="plate-sub" data-p1-arch>${esc(first.archetype)}</span>
  </div>
  <div class="p1-grid" data-p1-grid>
    <div class="p1-col p1-col-brand is-active" data-p1-col="0">
      <div class="p1-col-head">
        <span class="p1-col-num">01</span>
        <strong>Brand</strong>
      </div>
      <p class="p1-copy" data-p1-text="brand">${renderTokens(first.brandTokens)}</p>
      <div class="p1-col-foot" data-p1-note="brand">${esc(first.notes.brand)}</div>
    </div>
    <div class="p1-col p1-col-latent" data-p1-col="1">
      <div class="p1-col-head">
        <span class="p1-col-num">02</span>
        <strong>Latent space</strong>
      </div>
      <p class="p1-copy" data-p1-text="latent">${renderTokens(first.latentTokens)}</p>
      <div class="p1-col-foot" data-p1-note="latent">${esc(first.notes.latent)}</div>
    </div>
    <div class="p1-col p1-col-answer" data-p1-col="2">
      <div class="p1-col-head">
        <span class="p1-col-num">03</span>
        <strong>AI answer</strong>
      </div>
      <p class="p1-copy" data-p1-text="answer">${renderTokens(first.answerTokens)}</p>
      <div class="p1-col-foot" data-p1-note="answer">${esc(first.notes.answer)}</div>
    </div>
  </div>
  <div class="fw-controls fw-js-only">
    <div class="fw-range-head">
      <span>Brand voice</span>
      <output class="fw-counter" data-p1-meter for="smoothing-scrubber">01 Brand voice</output>
      <span>AI answer</span>
    </div>
    <div class="fw-range-row">
      <input id="smoothing-scrubber" class="fw-range" type="range" min="0" max="100" step="1" value="0" aria-label="Slide from brand copy through latent space to AI answer" aria-valuetext="Brand voice">
    </div>
  </div>
  <noscript>
    <div class="fw-noscript">
      <p><strong>Brand to AI answer (B2B SaaS):</strong> Distinctive terms (“builders who despise status meetings”) soften in latent space (“workflow clarity”) and flatten in AI answers (“modern project management platform”).</p>
    </div>
  </noscript>
  <figcaption class="fw-cap"><strong>Slide across to watch compression happen.</strong> Commercial distinctiveness crosses out, softens into embeddings, and settles into category boilerplate. Anonymised by category.</figcaption>
</figure>`;
}

export function renderPlateII(): string {
  return `<figure class="fw-plate fw-plate-ii" data-fw-plate="parallels" data-explode="0">
  <div class="p2-runway" data-p2-runway>
    <div class="p2-sticky">
      <div class="p2-stage" data-p2-stage>
        <div class="p2-layer p2-l-text" data-p2-layer="text">
          <div class="p2-text-glass" aria-hidden="true">
            <div class="p2-tg-body">
              <div class="p2-tg-top"><span>CAPTION · 00:14.2</span><span>CHAPTER · HONEST VERDICT</span></div>
              <p class="p2-tg-line">“Look, the noise cancelling is unreal, <mark>[0.4s pause]</mark> but if you chuck these in a backpack every day…”</p>
              <div class="p2-tg-tokens">
                <span>entity: over_ear_anc</span>
                <span>cue: tactile_critique</span>
                <span>sentiment: candid_mixed</span>
              </div>
            </div>
          </div>
          <span class="p2-caliper"><span class="p2-c-num">04</span><strong>Text</strong><small>transcript · chapters · tokens</small></span>
        </div>
        <div class="p2-layer p2-l-video" data-p2-layer="video">
          <img src="/plates/p2-layer-video.webp" width="1200" height="675" alt="Optical flow and temporal motion plate tracking head tilt, eye gaze, and hand gestures across video frames." loading="lazy" decoding="async">
          <span class="p2-caliper"><span class="p2-c-num">03</span><strong>Video</strong><small>1 fps motion · gaze · gestures</small></span>
        </div>
        <div class="p2-layer p2-l-voice" data-p2-layer="voice">
          <img src="/plates/p2-layer-voice.webp" width="1200" height="675" alt="Acoustic prosody engraving radiating from the speaker into the microphone, capturing cadence and hesitation." loading="lazy" decoding="async">
          <span class="p2-caliper"><span class="p2-c-num">02</span><strong>Voice</strong><small>32 tok/s · pitch · hesitation</small></span>
        </div>
        <div class="p2-layer p2-l-image" data-p2-layer="image">
          <img src="/plates/p2-layer-image.webp" width="1200" height="675" alt="Technical extraction isolating the headphones, smartphone, condenser microphone, and facial expression." loading="lazy" decoding="async">
          <span class="p2-caliper"><span class="p2-c-num">01</span><strong>Image</strong><small>70 tok/frame · objects · framing</small></span>
        </div>
        <div class="p2-layer p2-l-hero" data-p2-layer="hero">
          <img src="/plates/thumbs/p2-hero-800.webp" srcset="/plates/thumbs/p2-hero-800.webp 800w, /plates/p2-hero-1200.webp 1200w" sizes="(max-width: 780px) 100vw, 740px" width="800" height="450" alt="Still of a YouTube creator speaking directly to camera with matte charcoal headphones around their neck, holding an unbranded smartphone beside a studio microphone." loading="lazy" decoding="async">
          <span class="p2-caliper p2-caliper-top"><span class="p2-c-num">00</span><strong>Unified 16:9 clip</strong><small>Scroll to pull apart</small></span>
        </div>
      </div>
    </div>
  </div>
  <div class="fw-controls fw-js-only">
    <div class="fw-range-head">
      <span>Assembled 16:9 clip</span>
      <output class="fw-counter" data-p2-readout for="p2-scrub">Scroll through or drag to separate layers</output>
      <span>Exploded 4 modalities</span>
    </div>
    <div class="fw-range-row">
      <input id="p2-scrub" class="fw-range" type="range" min="0" max="100" step="1" value="0" aria-label="Manually separate video, image, voice, and text layers">
    </div>
  </div>
  <noscript>
    <div class="fw-noscript">
      <p><strong>Four parallel modalities extracted from one 16:9 clip:</strong> Image (headphones, smartphone, expression), Voice (prosody, hesitation, sarcasm), Video (motion and gaze), and Text (transcript and chapters).</p>
    </div>
  </noscript>
  <figcaption class="fw-cap"><strong>Scroll to pull the frame apart.</strong> One 16:9 clip, decomposed like a watch movement into the four parallel streams a multimodal model reads simultaneously: Image, Voice, Video, and Text.</figcaption>
</figure>`;
}

function buildPlate3ClusterGrid(): string {
  const lookup = new Map<string, string>();
  lookup.set("5,5", "hero");
  for (const cl of PLATE3_CLUSTERS) {
    for (const [r, c] of cl.cells) {
      lookup.set(`${r},${c}`, cl.id);
    }
  }
  const cells: string[] = [];
  for (let r = 0; r < 11; r++) {
    for (let c = 0; c < 11; c++) {
      const kind = lookup.get(`${r},${c}`) || "text";
      cells.push(`<span class="p3-cell" data-cluster="${kind}"></span>`);
    }
  }
  return cells.join("");
}

export function renderPlateIII(): string {
  const tabs = [
    `<button type="button" class="fw-tab p3-cl-btn" data-p3-cluster="all" aria-pressed="true">All</button>`,
    ...PLATE3_CLUSTERS.map(
      (c) =>
        `<button type="button" class="fw-tab p3-cl-btn" data-p3-cluster="${c.id}" aria-pressed="false">${esc(c.layerName)}</button>`,
    ),
  ].join("");

  return `<figure class="fw-plate fw-plate-iii" data-fw-plate="affinity" data-active-cluster="all">
  <div class="p3-runway" data-p3-runway>
    <div class="p3-sticky-card">
      <div class="plate-bar fw-js-only">
        <div class="plate-tabs" role="group" aria-label="Jump to creator modality">${tabs}</div>
        <span class="plate-sub" data-p3-sub>Scroll to step through 4 layers</span>
      </div>
      <div class="p3-mosaic-box">
        <div class="p3-viewport" data-p3-viewport>
          <div class="p3-frame">
            <div class="p3-canvas" data-p3-canvas>
              <img class="p3-wall-img" src="/plates/thumbs/p3-creator-wall-800.webp" srcset="/plates/thumbs/p3-creator-wall-800.webp 800w, /plates/p3-creator-wall-121.webp 1600w" sizes="(max-width: 780px) 100vw, 740px" width="1600" height="900" alt="Grid of 121 distinct YouTube creators speaking to camera with headphones and phones, with the single creator from Plate II centered inside the mosaic." loading="lazy" decoding="async">
              <div class="p3-cluster-grid" aria-hidden="true">${buildPlate3ClusterGrid()}</div>
              <span class="p3-reticle" aria-hidden="true"></span>
            </div>
          </div>
          <div class="p3-overlay" data-p3-overlay aria-live="polite">
            <div class="p3-ov-meta">
              <span class="p3-ov-tag" data-p3-ov-tag>121 voices</span>
              <span class="p3-ov-dots" aria-hidden="true">
                <span class="p3-dot" data-p3-dot="image"></span>
                <span class="p3-dot" data-p3-dot="voice"></span>
                <span class="p3-dot" data-p3-dot="video"></span>
                <span class="p3-dot" data-p3-dot="text"></span>
              </span>
            </div>
            <strong class="p3-ov-head" data-p3-ov-head>Models do not take your word for it.</strong>
            <p class="p3-ov-line" data-p3-ov-line>Scroll through the four layers creators signal before a recommendation.</p>
          </div>
        </div>
        <div class="p3-scroll-track fw-js-only" aria-hidden="true"><span class="p3-scroll-fill" data-p3-fill></span></div>
      </div>
      <noscript>
        <div class="fw-noscript">
          <p><strong>Four multimodal creator signals:</strong> Image (brief the setting, not just the logo), Voice (listen for hesitation and sincerity), Video (fund proof in motion, not extra gloss), and Text (structure verdicts models can lift).</p>
        </div>
      </noscript>
      <figcaption class="fw-cap"><strong>Scroll through the mosaic.</strong> One voice expands into 121 creators, stepping through the four multimodal layers models weigh before recommending your brand.</figcaption>
    </div>
  </div>
</figure>`;
}

function renderPinnedPhrase(id: number, text: string): string {
  const sp = text.indexOf(" ");
  if (sp === -1) return `<span class="p4-pin-lead"><span class="p4-pin">${id}</span>${esc(text)}</span>`;
  return `<span class="p4-pin-lead"><span class="p4-pin">${id}</span>${esc(text.slice(0, sp))}</span>${esc(text.slice(sp))}`;
}

function renderPlate4Sentence(
  item: Plate4Refraction,
  mode: "original" | "membrane" | "expressed",
): string {
  if (mode === "original") {
    return item.originalSegments
      .map((seg) => {
        if (typeof seg === "string") return esc(seg);
        const pair = item.pairs.find((p) => p.id === seg.pair)!;
        return `<span class="p4-term p4-term-orig" data-p4-term="${pair.id}">${renderPinnedPhrase(pair.id, pair.original)}</span>`;
      })
      .join("");
  }
  if (mode === "membrane") {
    return item.membraneSegments
      .map((seg) => {
        if (typeof seg === "string") return esc(seg);
        const pair = item.pairs.find((p) => p.id === seg.pair)!;
        return `<span class="p4-term p4-term-mem" data-p4-term="${pair.id}">${renderPinnedPhrase(pair.id, seg.text)}</span>`;
      })
      .join("");
  }
  return item.expressedSegments
    .map((seg) => {
      if (typeof seg === "string") return esc(seg);
      const pair = item.pairs.find((p) => p.id === seg.pair)!;
      return `<span class="p4-term p4-term-exp" data-p4-term="${pair.id}">${renderPinnedPhrase(pair.id, pair.expressed)}</span>`;
    })
    .join("");
}

export function renderPlateIV(): string {
  const first = PLATE4_REFRACTIONS[0];
  const tabs = PLATE4_REFRACTIONS.map(
    (c, idx) =>
      `<button type="button" class="fw-tab p4-cat-btn" data-p4-cat="${c.id}" aria-pressed="${idx === 0 ? "true" : "false"}">${esc(c.category)}</button>`,
  ).join("");

  const legendRows = first.pairs
    .map(
      (p) => `<li class="p4-map-row" data-p4-row="${p.id}">
        <span class="p4-map-left"><span class="p4-pin">${p.id}</span><span class="p4-orig-txt">“${esc(p.original)}”</span></span>
        <span class="p4-map-mid"><span class="p4-map-mod">${esc(p.modality)}</span><span aria-hidden="true">→</span></span>
        <span class="p4-map-right">“${esc(p.expressed)}”</span>
      </li>`,
    )
    .join("");

  return `<figure class="fw-plate fw-plate-iv" data-fw-plate="expression" data-cat="${first.id}" data-stage="0" data-focus="0">
  <div class="p4-runway" data-p4-runway>
    <div class="p4-sticky-card">
      <div class="plate-bar">
        <div class="plate-tabs" role="group" aria-label="Select anonymised category example">${tabs}</div>
        <span class="plate-sub" data-p4-prov>${esc(first.archetype)}</span>
      </div>

      <div class="p4-stage" data-p4-stage>
        <div class="p4-ind" aria-hidden="true">
          <span class="p4-ind-step is-on" data-p4-ind="0">${stageIcon("compression", "p4-ind-icon")}<span>Brand claim</span></span>
          <span class="p4-ind-sep">→</span>
          <span class="p4-ind-step" data-p4-ind="1">${stageIcon("parallels", "p4-ind-icon")}<span>Modalities</span></span>
          <span class="p4-ind-sep">→</span>
          <span class="p4-ind-step" data-p4-ind="2">${stageIcon("expression", "p4-ind-icon")}<span>Refracted</span></span>
        </div>

        <p class="p4-live-copy" data-p4-live>${renderPlate4Sentence(first, "original")}</p>

        <ol class="p4-map" data-p4-map aria-label="How each brand claim shifts through multimodal perception">${legendRows}</ol>
      </div>

      <div class="fw-controls fw-js-only">
        <div class="fw-range-head">
          <span>Brand claim</span>
          <output class="fw-counter" data-p4-meter for="expression-scrubber">01 Brand claim</output>
          <span>Refracted expression</span>
        </div>
        <div class="fw-range-row">
          <input id="expression-scrubber" class="fw-range" type="range" min="0" max="100" step="1" value="0" aria-label="Slide from original brand claim through multimodal signals to refracted expression" aria-valuetext="01 Brand claim">
        </div>
      </div>
      <noscript>
        <div class="fw-noscript">
          <p><strong>Brand claim to refracted expression (Headphones):</strong> “acoustic sanctuary” refracts into “sleek daily uniform” (Image), “adaptive ambient architecture” into “one touch silence dial” (Video), and “precision spatial engineering” into “noisy commutes into quiet focus” (Voice).</p>
        </div>
      </noscript>
      <figcaption class="fw-cap"><strong>Scroll or drag to watch meaning refract.</strong> Plate I showed what models pare away. Here, a brand claim passes through Image, Voice, and Video to emerge as something new.</figcaption>
    </div>
  </div>
</figure>`;
}
