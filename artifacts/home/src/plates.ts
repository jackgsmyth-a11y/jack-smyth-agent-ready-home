// SSR renderers for Ways of Seeing (/):
//   - Unified SVG iconography shared across Lifecycle Framework, Wayfinder, Chapters, and Plate IV
//   - CMO Lifecycle Loop Framework (replaces old 4-thumbnail proof strip)
//   - Sticky Wayfinder Rail (persistent desktop & mobile orientation)
//   - Plate I   · Compression: 3-stage side-by-side commercial copy scrubber (B2B SaaS / Beauty / Finserv)
//   - Plate II  · Parallels:   16:9 YouTuber Swiss-watch scroll-parallax modality teardown (Image / Voice / Video / Text)
//   - Plate III · Affinity:    Zero-void responsive 121-creator mosaic clustered by 4 Layer-Cake-linked citation drivers
//   - Plate IV  · Expression:  Intuitive slider-driven multimodal refraction plate with paired Original -> Modality -> Expressed links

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

export function stageIcon(id: LifecycleStage["id"], cls = "fw-icon"): string {
  if (id === "compression") {
    return `<svg class="${cls}" viewBox="0 0 44 28" fill="none" aria-hidden="true">
      <rect x="2" y="4" width="4" height="20" fill="currentColor"/>
      <rect x="8" y="9" width="4" height="15" fill="var(--vermilion-plate)"/>
      <rect x="14" y="13" width="4" height="11" fill="currentColor" opacity="0.55"/>
      <path d="M21 6L29 12.5M21 22L29 15.5" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 2" opacity="0.55"/>
      <rect x="31" y="12.5" width="11" height="3" fill="var(--mut)"/>
    </svg>`;
  }
  if (id === "parallels") {
    return `<svg class="${cls}" viewBox="0 0 44 28" fill="none" aria-hidden="true">
      <polygon points="10,6 34,2 38,6 14,10" fill="var(--surface)" stroke="var(--vermilion-plate)" stroke-width="1.4"/>
      <polygon points="10,11.5 34,7.5 38,11.5 14,15.5" fill="var(--surface)" stroke="var(--cobalt)" stroke-width="1.3"/>
      <polygon points="10,17 34,13 38,17 14,21" fill="var(--surface)" stroke="currentColor" stroke-width="1.3"/>
      <polygon points="10,22.5 34,18.5 38,22.5 14,26.5" fill="var(--plate)" stroke="currentColor" stroke-width="1.2" opacity="0.72"/>
    </svg>`;
  }
  if (id === "affinity") {
    return `<svg class="${cls}" viewBox="0 0 44 28" fill="none" aria-hidden="true">
      <rect x="7" y="2" width="8" height="6.5" fill="currentColor" opacity="0.22"/>
      <rect x="18" y="2" width="8" height="6.5" fill="var(--cobalt)" opacity="0.32"/>
      <rect x="29" y="2" width="8" height="6.5" fill="var(--cobalt)" opacity="0.45"/>
      <rect x="7" y="10.75" width="8" height="6.5" fill="currentColor" opacity="0.36"/>
      <rect x="18" y="10.75" width="8" height="6.5" fill="var(--vermilion-plate)"/>
      <rect x="29" y="10.75" width="8" height="6.5" fill="var(--cobalt)" opacity="0.28"/>
      <rect x="7" y="19.5" width="8" height="6.5" fill="currentColor" opacity="0.48"/>
      <rect x="18" y="19.5" width="8" height="6.5" fill="currentColor" opacity="0.25"/>
      <rect x="29" y="19.5" width="8" height="6.5" fill="currentColor" opacity="0.18"/>
    </svg>`;
  }
  return `<svg class="${cls}" viewBox="0 0 44 28" fill="none" aria-hidden="true">
    <line x1="2" y1="14" x2="18" y2="14" stroke="currentColor" stroke-width="1.8"/>
    <line x1="21" y1="2" x2="21" y2="26" stroke="var(--vermilion-plate)" stroke-width="2"/>
    <line x1="23" y1="14" x2="41" y2="5" stroke="var(--vermilion-plate)" stroke-width="1.6"/>
    <line x1="23" y1="14" x2="41" y2="14" stroke="var(--cobalt)" stroke-width="1.5"/>
    <line x1="23" y1="14" x2="41" y2="23" stroke="currentColor" stroke-width="1.5" opacity="0.65"/>
    <circle cx="41" cy="5" r="2" fill="var(--vermilion-plate)"/>
    <circle cx="41" cy="14" r="2" fill="var(--cobalt)"/>
    <circle cx="41" cy="23" r="2" fill="currentColor" opacity="0.65"/>
  </svg>`;
}

export function modalityGlyph(mod: "Image" | "Voice" | "Video" | "Text"): string {
  if (mod === "Image") {
    return `<svg class="mod-glyph" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2" y="3" width="12" height="10" stroke="currentColor" stroke-width="1.4"/><circle cx="6" cy="6.8" r="1.3" fill="currentColor"/><path d="M3 12L7 8.5L10 11L12 9.2L14 11.5" stroke="currentColor" stroke-width="1.2"/></svg>`;
  }
  if (mod === "Voice") {
    return `<svg class="mod-glyph" viewBox="0 0 16 16" fill="none" aria-hidden="true"><line x1="3" y1="6" x2="3" y2="10" stroke="currentColor" stroke-width="1.6"/><line x1="6.5" y1="3.5" x2="6.5" y2="12.5" stroke="currentColor" stroke-width="1.6"/><line x1="10" y1="5" x2="10" y2="11" stroke="currentColor" stroke-width="1.6"/><line x1="13.5" y1="6.5" x2="13.5" y2="9.5" stroke="currentColor" stroke-width="1.6"/></svg>`;
  }
  if (mod === "Video") {
    return `<svg class="mod-glyph" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2" y="3" width="12" height="10" stroke="currentColor" stroke-width="1.4"/><polygon points="6.5,5.5 11.2,8 6.5,10.5" fill="currentColor"/></svg>`;
  }
  return `<svg class="mod-glyph" viewBox="0 0 16 16" fill="none" aria-hidden="true"><line x1="2.5" y1="4.5" x2="13.5" y2="4.5" stroke="currentColor" stroke-width="1.5"/><line x1="2.5" y1="8" x2="11.5" y2="8" stroke="currentColor" stroke-width="1.5"/><line x1="2.5" y1="11.5" x2="8.5" y2="11.5" stroke="currentColor" stroke-width="1.5"/></svg>`;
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

  return `<nav class="lc-framework" id="lifecycle" aria-label="The four-stage multimodal brand lifecycle">
  <div class="lc-head">
    <span class="lc-title">The multimodal brand lifecycle</span>
  </div>
  <div class="lc-grid">${cards}</div>
  <div class="lc-return">
    <svg class="lc-return-svg" viewBox="0 0 28 16" fill="none" aria-hidden="true">
      <path d="M25 2V7C25 10.5 22.5 12.5 19 12.5H4" stroke="var(--vermilion-plate)" stroke-width="1.6"/>
      <path d="M8 9L3.5 12.5L8 15.5" stroke="var(--vermilion-plate)" stroke-width="1.6"/>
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
    <a class="wf-top" href="#lifecycle" aria-label="Return to the full lifecycle overview" title="Full lifecycle overview"><span aria-hidden="true">↺</span><span class="wf-top-lbl">Overview</span></a>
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
      `<button type="button" class="fw-chip p1-cat-btn" data-p1-cat="${c.id}" aria-pressed="${idx === 0 ? "true" : "false"}">${esc(c.label)}</button>`,
  ).join("");

  return `<figure class="fw-plate fw-plate-i" data-fw-plate="compression" data-cat="${first.id}" data-stage="0">
  <div class="p1-head">
    <div class="p1-cats" role="group" aria-label="Select anonymised brand category">${tabs}</div>
    <span class="p1-arch" data-p1-arch>${esc(first.archetype)}</span>
  </div>
  <div class="p1-grid" data-p1-grid>
    <div class="p1-col p1-col-brand is-active" data-p1-col="0">
      <div class="p1-col-head">
        <span class="p1-col-num">01</span>
        <strong>Brand</strong>
        <span class="p1-badge">Distinctive copy</span>
      </div>
      <p class="p1-copy" data-p1-text="brand">${renderTokens(first.brandTokens)}</p>
      <div class="p1-col-foot" data-p1-note="brand">${esc(first.metrics.brand.note)}</div>
    </div>
    <div class="p1-col p1-col-latent" data-p1-col="1">
      <div class="p1-col-head">
        <span class="p1-col-num">02</span>
        <strong>Latent space</strong>
        <span class="p1-badge">Vector-smoothed</span>
      </div>
      <p class="p1-copy" data-p1-text="latent">${renderTokens(first.latentTokens)}</p>
      <div class="p1-col-foot" data-p1-note="latent">${esc(first.metrics.latent.note)}</div>
    </div>
    <div class="p1-col p1-col-answer" data-p1-col="2">
      <div class="p1-col-head">
        <span class="p1-col-num">03</span>
        <strong>AI answer</strong>
        <span class="p1-badge">Category convention</span>
      </div>
      <p class="p1-copy" data-p1-text="answer">${renderTokens(first.answerTokens)}</p>
      <div class="p1-col-foot" data-p1-note="answer">${esc(first.metrics.answer.note)}</div>
    </div>
  </div>
  <div class="fw-controls fw-js-only">
    <div class="fw-range-head">
      <div class="p1-stops" role="group" aria-label="Jump to compression stage">
        <button type="button" class="p1-stop-btn" data-p1-jump="0" aria-pressed="true">01 Brand</button>
        <button type="button" class="p1-stop-btn" data-p1-jump="50" aria-pressed="false">02 Latent space</button>
        <button type="button" class="p1-stop-btn" data-p1-jump="100" aria-pressed="false">03 AI answer</button>
      </div>
      <output class="fw-counter" data-p1-meter for="smoothing-scrubber">100% distinctive · Brand stage</output>
    </div>
    <div class="fw-range-row">
      <input id="smoothing-scrubber" class="fw-range" type="range" min="0" max="100" step="1" value="0" aria-label="Slide from brand copy through latent space to AI answer" aria-valuetext="Brand stage, 100 percent distinctive">
    </div>
  </div>
  <noscript>
    <div class="fw-noscript">
      <p><strong>Brand → AI answer (B2B SaaS):</strong> Distinctive terms (“keyboard-first builders who despise status meetings”) are smoothed in latent space (“workflow clarity”) and flattened in AI answers (“modern project management platform”).</p>
    </div>
  </noscript>
  <figcaption class="fw-cap"><strong>Three stages of compression.</strong> Slide across to watch commercial distinctiveness cross out, soften into embeddings, and collapse into category convention. Anonymised by category.</figcaption>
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
              <p class="p2-tg-line">“Look — the noise cancelling is unreal, <mark>[0.4s pause]</mark> but if you chuck these in a backpack every day…”</p>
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
          <img src="/plates/p2-layer-video.webp" width="1200" height="675" alt="Optical-flow and temporal motion-vector plate tracking head tilt, eye gaze, and hand gestures across 1 FPS frames." loading="lazy" decoding="async">
          <span class="p2-caliper"><span class="p2-c-num">03</span><strong>Video</strong><small>1 fps motion · gaze · gestures</small></span>
        </div>
        <div class="p2-layer p2-l-voice" data-p2-layer="voice">
          <img src="/plates/p2-layer-voice.webp" width="1200" height="675" alt="Acoustic prosody engraving radiating from the speaker's mouth into the condenser microphone, capturing cadence and hesitation." loading="lazy" decoding="async">
          <span class="p2-caliper"><span class="p2-c-num">02</span><strong>Voice</strong><small>32 tok/s · pitch · hesitation</small></span>
        </div>
        <div class="p2-layer p2-l-image" data-p2-layer="image">
          <img src="/plates/p2-layer-image.webp" width="1200" height="675" alt="Technical horology extraction isolating the over-ear headphones, matte black smartphone, condenser mic, and facial expression." loading="lazy" decoding="async">
          <span class="p2-caliper"><span class="p2-c-num">01</span><strong>Image</strong><small>70 tok/frame · objects · framing</small></span>
        </div>
        <div class="p2-layer p2-l-hero" data-p2-layer="hero">
          <img src="/plates/thumbs/p2-hero-800.webp" srcset="/plates/thumbs/p2-hero-800.webp 800w, /plates/p2-hero-1200.webp 1200w" sizes="(max-width: 780px) 100vw, 740px" width="800" height="450" alt="16:9 still of a YouTube creator speaking directly to camera with matte charcoal headphones around their neck, holding an unbranded smartphone beside a studio microphone." loading="lazy" decoding="async">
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
      <p><strong>Four parallel modalities extracted from one 16:9 creator clip:</strong> Image (headphones, smartphone, facial expression) · Voice (prosody, hesitation, sarcasm) · Video (1 FPS motion &amp; gaze vectors) · Text (transcript &amp; chapters).</p>
    </div>
  </noscript>
  <figcaption class="fw-cap"><strong>Scroll to pull the frame apart.</strong> One 16:9 clip, decomposed like a watch movement into the four parallel streams a multimodal model reads simultaneously: Image, Voice, Video, and Text.</figcaption>
</figure>`;
}

function buildPlate3ClusterGrid(): string {
  // Build deterministic 11x11 (121-cell) grid mapping each cell to its Layer-Cake-linked citation driver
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
  const clusterButtons = [
    `<button type="button" class="fw-chip p3-cl-btn p3-cl-all" data-p3-cluster="all" aria-pressed="true">All 121 voices</button>`,
    ...PLATE3_CLUSTERS.map(
      (c) =>
        `<button type="button" class="fw-chip p3-cl-btn" data-p3-cluster="${c.id}" aria-pressed="false">${modalityGlyph(c.layerName)}<span class="p3-cl-txt"><strong>${esc(c.layerName)}</strong><small>${esc(c.title)}</small></span></button>`,
    ),
  ].join("");

  return `<figure class="fw-plate fw-plate-iii" data-fw-plate="affinity" data-zoom="0" data-active-cluster="all">
  <div class="p3-runway" data-p3-runway>
    <div class="p3-sticky">
      <div class="p3-viewport" data-p3-viewport>
        <div class="p3-canvas" data-p3-canvas>
          <img class="p3-wall-img" src="/plates/thumbs/p3-creator-wall-800.webp" srcset="/plates/thumbs/p3-creator-wall-800.webp 800w, /plates/p3-creator-wall-121.webp 1600w" sizes="(max-width: 780px) 100vw, 740px" width="1600" height="900" alt="Grid of 121 distinct YouTube creators speaking to camera with headphones and phones, with the single creator from Plate II centered inside the mosaic." loading="lazy" decoding="async">
          <div class="p3-cluster-grid" aria-hidden="true">${buildPlate3ClusterGrid()}</div>
          <span class="p3-reticle" aria-hidden="true"></span>
        </div>
        <div class="p3-hud" aria-hidden="true">
          <span class="p3-hud-badge" data-p3-badge>1 creator in frame</span>
        </div>
      </div>
    </div>
  </div>
  <div class="p3-clusters-bar fw-js-only">
    <div class="p3-cl-head">
      <span class="p3-cl-label">Filter by Plate II modality</span>
      <span class="p3-cl-sub">How different creators earn AI citations across our 2,409-video study</span>
    </div>
    <div class="p3-cl-pills" role="group" aria-label="Highlight creators by multimodal citation driver">${clusterButtons}</div>
    <div class="p3-cl-card" data-p3-cl-card aria-live="polite">
      <div class="p3-cl-card-top">
        <strong data-p3-cl-title>121 independent voices · Four multimodal citation drivers</strong>
        <span class="p3-cl-stat" data-p3-cl-stat>2,409 AI-cited Australian videos</span>
      </div>
      <p data-p3-cl-tactic>Select any Plate II modality above — Text, Voice, Video, or Image — to isolate how different groups of creators earn AI citations through distinct on-camera tactics.</p>
      <span class="p3-cl-link" data-p3-cl-link>Center tile in vermilion combines all four parallel layers from Plate II.</span>
    </div>
  </div>
  <div class="fw-controls fw-js-only">
    <div class="fw-range-head">
      <span>1 voice (same 16:9 frame)</span>
      <output class="fw-counter" data-p3-readout for="p3-scrub">Scroll or slide to zoom into 121 voices</output>
      <span>121 voices in the room</span>
    </div>
    <div class="fw-range-row">
      <input id="p3-scrub" class="fw-range" type="range" min="0" max="100" step="1" value="0" aria-label="Zoom out from one YouTube creator to a grid of 121 creators">
    </div>
  </div>
  <noscript>
    <div class="fw-noscript">
      <p><strong>Four multimodal citation clusters across 121 independent voices:</strong> Answer architecture (Text · 82% head-to-head citation wins), Spoken trade-offs (Voice · 2.3× spoken comparison cues), Physical-world proof (Video · 64% wins vs. flat studio gloss), and Specialist legitimacy (Image · 2.3× multi-platform citation odds).</p>
    </div>
  </noscript>
  <figcaption class="fw-cap"><strong>Not all voices carry equal weight.</strong> The mosaic zooms out from Plate II’s single frame to 121 voices, mapped illustratively across the four multimodal citation drivers observed in <a href="/content-or-creator">our 2,409-video Australian study</a>.</figcaption>
</figure>`;
}

function renderPlate4Sentence(
  item: Plate4Refraction,
  mode: "original" | "membrane" | "expressed",
  activePairId: number,
): string {
  if (mode === "original") {
    return item.originalSegments
      .map((seg) => {
        if (typeof seg === "string") return esc(seg);
        const pair = item.pairs.find((p) => p.id === seg.pair)!;
        const active = pair.id === activePairId ? " is-focus" : "";
        return `<button type="button" class="p4-term p4-term-orig${active}" data-p4-pair="${pair.id}"><span class="p4-pin">${pair.id}</span>${esc(pair.original)}</button>`;
      })
      .join("");
  }
  if (mode === "membrane") {
    return item.membraneSegments
      .map((seg) => {
        if (typeof seg === "string") return esc(seg);
        const pair = item.pairs.find((p) => p.id === seg.pair)!;
        const active = pair.id === activePairId ? " is-focus" : "";
        return `<button type="button" class="p4-term p4-term-mem${active}" data-p4-pair="${pair.id}"><span class="p4-pin">${pair.id}</span>${esc(seg.text)}</button>`;
      })
      .join("");
  }
  return item.expressedSegments
    .map((seg) => {
      if (typeof seg === "string") return esc(seg);
      const pair = item.pairs.find((p) => p.id === seg.pair)!;
      const active = pair.id === activePairId ? " is-focus" : "";
      return `<button type="button" class="p4-term p4-term-exp${active}" data-p4-pair="${pair.id}"><span class="p4-pin">${pair.id}</span>${esc(pair.expressed)}</button>`;
    })
    .join("");
}

export function renderPlateIV(): string {
  const first = PLATE4_REFRACTIONS[0];
  const cats = PLATE4_REFRACTIONS.map(
    (c, idx) =>
      `<button type="button" class="fw-chip p4-cat-btn" data-p4-cat="${c.id}" aria-pressed="${idx === 0 ? "true" : "false"}">${esc(c.category)}</button>`,
  ).join("");

  const pairRows = first.pairs
    .map(
      (p, idx) => `<button type="button" class="p4-pair-row" data-p4-pair="${p.id}" aria-pressed="${idx === 0 ? "true" : "false"}">
        <span class="p4-pair-left"><span class="p4-pin">${p.id}</span><span class="p4-orig-txt">“${esc(p.original)}”</span></span>
        <span class="p4-pair-bridge">${modalityGlyph(p.modality)}<span>${esc(p.modality)}</span><span class="p4-bridge-arr" aria-hidden="true">→</span></span>
        <span class="p4-pair-right">“${esc(p.expressed)}”</span>
      </button>`,
    )
    .join("");

  return `<figure class="fw-plate fw-plate-iv" data-fw-plate="expression" data-cat="${first.id}" data-stage="2" data-pair="1">
  <div class="p4-head">
    <div class="p4-cats" role="group" aria-label="Select anonymised category example">${cats}</div>
    <span class="p4-provenance" data-p4-prov>${esc(first.archetype)} · Multimodal analysis</span>
  </div>

  <div class="p4-pipeline" role="group" aria-label="Select expression stage">
    <button type="button" class="p4-pipe-node" data-p4-jump="0" aria-pressed="false">${stageIcon("compression", "p4-pipe-icon")}<span>01 Brand claim</span></button>
    <span class="p4-pipe-line" aria-hidden="true"></span>
    <button type="button" class="p4-pipe-node" data-p4-jump="50" aria-pressed="false">${stageIcon("parallels", "p4-pipe-icon")}<span>02 Through modalities</span></button>
    <span class="p4-pipe-line" aria-hidden="true"></span>
    <button type="button" class="p4-pipe-node" data-p4-jump="100" aria-pressed="true">${stageIcon("expression", "p4-pipe-icon")}<span>03 Refracted expression</span></button>
  </div>

  <div class="p4-body">
    <div class="p4-stage-card" data-p4-stage-card>
      <div class="p4-stage-meta">
        <span class="p4-stage-tag" data-p4-stage-tag>03 · What emerges through the membrane</span>
        <span class="p4-stage-hint">Slide left to compare the original brand claim</span>
      </div>
      <p class="p4-live-copy" data-p4-live>${renderPlate4Sentence(first, "expressed", 1)}</p>
    </div>

    <div class="fw-controls fw-js-only p4-scrubber-bar">
      <div class="fw-range-head">
        <span>01 Brand claim</span>
        <output class="fw-counter" data-p4-meter for="expression-scrubber">Stage 3 of 3 · ${first.emergentPct}% newly refracted</output>
        <span>03 Refracted</span>
      </div>
      <div class="fw-range-row">
        <input id="expression-scrubber" class="fw-range" type="range" min="0" max="100" step="1" value="100" aria-label="Slide from original brand claim through multimodal signals to refracted AI expression" aria-valuetext="Refracted expression, ${first.emergentPct} percent newly refracted">
      </div>
    </div>

    <div class="p4-links-wrap">
      <div class="p4-links-head">
        <span>How each brand claim gets reinterpreted</span>
        <span class="p4-bar-nums" data-p4-nums>${first.retentionPct}% kept · ${first.smoothedPct}% smoothed · <strong>${first.emergentPct}% newly refracted</strong></span>
      </div>
      <div class="p4-bar" role="img" aria-label="Proportion of brand language kept, smoothed, and newly refracted">
        <span class="p4-seg p4-seg-keep" data-p4-seg="keep"></span>
        <span class="p4-seg p4-seg-smooth" data-p4-seg="smooth"></span>
        <span class="p4-seg p4-seg-new" data-p4-seg="new"></span>
      </div>
      <div class="p4-pairs" data-p4-pairs role="group" aria-label="Inspect linked brand-to-expression term shifts">${pairRows}</div>
      <div class="p4-inspect" data-p4-inspect aria-live="polite">
        <div class="p4-insp-head">
          <strong data-p4-insp-title>1 · “${esc(first.pairs[0].original)}” → “${esc(first.pairs[0].expressed)}”</strong>
          <span class="p4-insp-mod" data-p4-insp-mod>Layer ${first.pairs[0].modalityNum} · ${esc(first.pairs[0].modality)}</span>
        </div>
        <p data-p4-insp-why>${esc(first.pairs[0].shiftNote)}</p>
      </div>
    </div>
  </div>
  <figcaption class="fw-cap"><strong>Closing the loop on Plate I.</strong> Plate I showed what models pare away. Slide through this live multimodal analysis of real product reviews (anonymised by category) to watch what models <em>invent</em> in its place — and which modality drove each shift.</figcaption>
</figure>`;
}
