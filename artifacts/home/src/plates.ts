// SSR interactive plate renderers for Ways of Seeing (/).
// Plate I   · Compression: 3-stage side-by-side commercial copy scrubber (B2B SaaS / Beauty / Finserv)
// Plate II  · Parallels:   16:9 YouTuber Swiss-watch scroll-parallax modality teardown (Video / Image / Voice / Text)
// Plate III · Affinity:    Scroll-parallax zoom-out from the exact 16:9 frame into 121 YouTube creators
// Plate IV  · Expression:  Real Gemini 4 YouTube multimodal membrane / refraction explorer (closes the loop on Plate I)

import { PLATE1_CATEGORIES, PLATE4_REFRACTIONS, type StageToken } from "./plate-data.js";

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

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
      <p><strong>Four parallel modalities extracted from one 16:9 creator clip:</strong> Text (transcript &amp; chapters) · Image (headphones, smartphone, facial expression) · Voice (prosody, hesitation, sarcasm) · Video (1 FPS motion &amp; gaze vectors).</p>
    </div>
  </noscript>
  <figcaption class="fw-cap"><strong>Scroll to pull the frame apart.</strong> One 16:9 creator clip, decomposed like a watch movement into the four parallel streams a multimodal model reads simultaneously: Text, Image, Voice, and Video.</figcaption>
</figure>`;
}

export function renderPlateIII(): string {
  return `<figure class="fw-plate fw-plate-iii" data-fw-plate="affinity" data-zoom="0">
  <div class="p3-runway" data-p3-runway>
    <div class="p3-sticky">
      <div class="p3-viewport" data-p3-viewport>
        <div class="p3-canvas" data-p3-canvas>
          <img class="p3-wall-img" src="/plates/thumbs/p3-creator-wall-800.webp" srcset="/plates/thumbs/p3-creator-wall-800.webp 800w, /plates/p3-creator-wall-121.webp 1600w" sizes="(max-width: 780px) 100vw, 740px" width="1600" height="900" alt="Grid of 121 distinct YouTube creators speaking to camera with headphones and phones, with the single creator from Plate II centered inside the mosaic." loading="lazy" decoding="async">
          <span class="p3-reticle" aria-hidden="true"></span>
        </div>
        <div class="p3-hud" aria-hidden="true">
          <span class="p3-hud-badge" data-p3-badge>1 creator in frame</span>
        </div>
      </div>
    </div>
  </div>
  <div class="fw-controls fw-js-only">
    <div class="fw-range-head">
      <span>1 voice (same 16:9 frame)</span>
      <output class="fw-counter" data-p3-readout for="p3-scrub">Scroll to zoom out into 121 voices</output>
      <span>121 voices in the room</span>
    </div>
    <div class="fw-range-row">
      <input id="p3-scrub" class="fw-range" type="range" min="0" max="100" step="1" value="0" aria-label="Zoom out from one YouTube creator to a grid of 121 creators">
    </div>
  </div>
  <noscript>
    <div class="fw-noscript">
      <p><strong>Zooming out:</strong> The exact 16:9 creator from Section II shrinks to one tile in an 11×11 grid of 121 independent YouTube creators shaping how AI models perceive the category.</p>
    </div>
  </noscript>
  <figcaption class="fw-cap"><strong>Scroll to zoom out.</strong> The exact creator from Plate II is centered in vermilion — one voice inside a wall of 121 independent videos a model weighs before recommending your brand.</figcaption>
</figure>`;
}

export function renderPlateIV(): string {
  const first = PLATE4_REFRACTIONS[0];
  const cats = PLATE4_REFRACTIONS.map(
    (c, idx) =>
      `<button type="button" class="fw-chip p4-cat-btn" data-p4-cat="${c.id}" aria-pressed="${idx === 0 ? "true" : "false"}">${esc(c.category)}</button>`,
  ).join("");

  const chips = first.emergentPhrases
    .map(
      (p, idx) =>
        `<button type="button" class="p4-signal" data-p4-sig="${idx}" aria-pressed="${idx === 0 ? "true" : "false"}"><span class="p4-sig-phrase">“${esc(p.phrase)}”</span><span class="p4-sig-mod">${esc(p.sourceModality)}</span></button>`,
    )
    .join("");

  return `<figure class="fw-plate fw-plate-iv" data-fw-plate="expression" data-cat="${first.id}">
  <div class="p4-head">
    <div class="p4-cats" role="group" aria-label="Select anonymised category refraction">${cats}</div>
    <span class="p4-provenance" data-p4-prov>Gemini 4 · ${first.videoCount} YouTube videos · ${first.videoTokens.toLocaleString("en-US")} video tokens</span>
  </div>
  <div class="p4-body">
    <div class="p4-compare">
      <div class="p4-side p4-side-in">
        <span class="p4-side-lbl">01 · What the brand wrote</span>
        <p class="p4-quote" data-p4-in>“${esc(first.brandCopy)}”</p>
      </div>
      <div class="p4-side p4-side-out">
        <span class="p4-side-lbl p4-side-lbl-accent">02 · What emerged through the membrane</span>
        <p class="p4-refract" data-p4-out>${esc(first.refractionParagraph)}</p>
      </div>
    </div>

    <div class="p4-membrane">
      <div class="p4-bar-head">
        <span>Language balance across the membrane</span>
        <output class="p4-bar-nums" data-p4-nums>${first.retentionPct}% kept · ${first.smoothedPct}% smoothed · <strong>${first.emergentPct}% newly refracted</strong></output>
      </div>
      <div class="p4-bar" role="img" aria-label="Proportion of brand language kept, smoothed, and newly refracted">
        <span class="p4-seg p4-seg-keep" data-p4-seg="keep"></span>
        <span class="p4-seg p4-seg-smooth" data-p4-seg="smooth"></span>
        <span class="p4-seg p4-seg-new" data-p4-seg="new"></span>
      </div>
    </div>

    <div class="p4-signals-wrap">
      <span class="p4-side-lbl">New, candid, or strange phrases the brand never wrote — click to inspect</span>
      <div class="p4-signals" data-p4-signals role="group" aria-label="Inspect newly emerged model phrases">${chips}</div>
      <div class="p4-inspect" data-p4-inspect aria-live="polite">
        <strong data-p4-insp-title>“${esc(first.emergentPhrases[0].phrase)}”</strong>
        <span class="p4-insp-mod" data-p4-insp-mod>${esc(first.emergentPhrases[0].sourceModality)}</span>
        <p data-p4-insp-why>${esc(first.emergentPhrases[0].whyStrange)}</p>
      </div>
    </div>
  </div>
  <figcaption class="fw-cap"><strong>Closing the loop on Plate I.</strong> Plate I showed what models pare away. This live Gemini 4 pipeline over 8 real YouTube reviews (362k video tokens, anonymised by category) shows what models <em>invent</em> in its place.</figcaption>
</figure>`;
}
