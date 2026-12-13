// Shared SSR plate renderers for Home (/) and the four permanent inquiry pages
// (/compression, /selection, /expansion, /translation).
// Zero inline style="..." attributes (strict nonce CSP).
// Layered WebP artwork registered on a single pixel grid (artifacts/home/public/plates/fw-*.webp).

import sistersContours from "./data/sisters-contours.json";

export type PlateMode = "home" | "inquiry";

export const WINE_STEPS: readonly string[] = [
  "Three sisters in Marananga hand-picked this Barossa Grenache. Eighteen days on skins. Wild fennel on the nose.",
  "Our winemakers hand-picked this Barossa Grenache. Eighteen days on skins. Wild fennel on the nose.",
  "Our winemakers made this Barossa Grenache. Eighteen days on skins. Wild fennel on the nose.",
  "Our winemakers made this red wine. Eighteen days on skins. Wild fennel on the nose.",
  "Our winemakers made this red wine. Carefully crafted. Wild fennel on the nose.",
  "Our winemakers made this red wine. Carefully crafted. A smooth, balanced finish.",
];

export const WINE_MARKS = [
  { step: 1, key: "sisters", file: "/plates/fw-wine-mark-1-sisters.webp", label: "Three etched sisters" },
  { step: 2, key: "thumbprint", file: "/plates/fw-wine-mark-2-thumbprint.webp", label: "Vermilion thumbprint" },
  { step: 3, key: "hillside", file: "/plates/fw-wine-mark-3-hillside.webp", label: "Hillside contour" },
  { step: 4, key: "tally", file: "/plates/fw-wine-mark-4-tally.webp", label: "Fermentation tally" },
  { step: 5, key: "fennel", file: "/plates/fw-wine-mark-5-fennel.webp", label: "Wild fennel sprig" },
] as const;

export function renderPlateI(mode: PlateMode): string {
  const eager = mode === "inquiry" || mode === "home";
  const loadAttr = eager ? `loading="eager" fetchpriority="high"` : `loading="lazy" decoding="async"`;
  const depthToggle =
    mode === "inquiry"
      ? `<button type="button" class="fw-chip" data-fw-keep-words aria-pressed="false">Keep the words</button>`
      : "";

  return `<figure class="fw-plate fw-plate-i" data-fw-plate="compression" data-fw-mode="${mode}" data-step="0" data-keep-words="0">
  <div class="fw-stage fw-stage-wine" aria-live="polite">
    <div class="fw-wine-detail">
    <img class="fw-layer fw-layer-base" src="/plates/fw-wine-clean.webp" width="1200" height="900" alt="Unbranded dark glass wine bottle carrying a textured cotton letterpress label." ${loadAttr} data-fw-fallback="/plates/fw-wine-full.webp">
    ${WINE_MARKS.map(
      (m) =>
        `<img class="fw-layer fw-layer-mark fw-mark-${m.step}" data-fw-mark="${m.step}" src="${m.file}" width="1200" height="900" alt="" aria-hidden="true" ${loadAttr}>`,
    ).join("\n    ")}
    </div>
    <div class="fw-wine-copy-box">
      <span aria-hidden="true" class="fw-wine-space">${WINE_STEPS[0]}</span>
      <p class="fw-wine-copy" data-fw-wine-text>${WINE_STEPS[0]}</p>
    </div>
  </div>
  <div class="fw-controls fw-js-only" data-fw-controls>
    <div class="fw-range-head">
      <span class="fw-end-label">Original</span>
      <output class="fw-counter" data-fw-wine-count for="smoothing-scrubber">0 of 5 details replaced</output>
      <span class="fw-end-label">Category wallpaper</span>
    </div>
    <div class="fw-range-row">
      <button type="button" class="fw-step-btn" data-fw-step-dir="-1" aria-label="Restore one detail">−</button>
      <input id="smoothing-scrubber" class="fw-range" type="range" min="0" max="5" step="1" value="0" aria-label="Replace details on the wine label" aria-valuetext="0 of 5 details replaced">
      <button type="button" class="fw-step-btn" data-fw-step-dir="1" aria-label="Remove one detail">+</button>
    </div>
    ${depthToggle ? `<div class="fw-action-row">${depthToggle}</div>` : ""}
  </div>
  <noscript>
    <div class="fw-noscript">
      <p><strong>Original (0 of 5):</strong> ${WINE_STEPS[0]}</p>
      <p><strong>Category wallpaper (5 of 5):</strong> ${WINE_STEPS[5]}</p>
    </div>
  </noscript>
  <figcaption class="fw-cap"><strong>How to lose a vineyard.</strong> Fictional label. Drag to rewrite it.</figcaption>
</figure>`;
}

export function renderPlateII(mode: PlateMode): string {
  const loadAttr = mode === "inquiry" ? `loading="eager" fetchpriority="high"` : `loading="lazy" decoding="async"`;
  const questionBar =
    mode === "inquiry"
      ? `<div class="fw-question-bar fw-js-only">
      <span class="fw-q-active" data-fw-q-text>Can I open it in gloves?</span>
      <button type="button" class="fw-chip" data-fw-q-toggle aria-pressed="false">Change the question</button>
    </div>`
      : "";

  return `<figure class="fw-plate fw-plate-ii" data-fw-plate="selection" data-fw-mode="${mode}" data-open="0" data-question="gloves">
  <div class="fw-stage fw-stage-bag" data-fw-bag-stage>
    <img class="fw-layer fw-layer-base" src="/plates/fw-bag-closed.webp" width="1200" height="900" alt="Vermilion canvas overnight bag with a large brass ring zip." ${loadAttr}>
    <div class="fw-mask-reveal" data-fw-mask-reveal>
      <img class="fw-layer fw-layer-reveal" src="/plates/fw-bag-open-glove.webp" width="1200" height="900" alt="A bulky charcoal ski glove gripping the brass ring zip and pulling the vermilion bag open." ${loadAttr}>
    </div>
    <span class="fw-swing-tag" aria-hidden="true">Easy to use</span>
    <svg class="fw-zip-rail fw-js-only" viewBox="0 0 1000 750" aria-label="Bag zipper track">
      <line class="fw-rail-track" x1="256" y1="294" x2="640" y2="294"></line>
      <line class="fw-rail-fill" data-fw-rail-fill x1="256" y1="294" x2="256" y2="294"></line>
      <g class="fw-ring-handle" data-fw-ring role="slider" tabindex="0" aria-label="Pull the zip" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="Closed">
        <circle class="fw-ring-hit" cx="256" cy="294" r="46"></circle>
        <circle class="fw-ring-outer" cx="256" cy="294" r="18"></circle>
        <circle class="fw-ring-inner" cx="256" cy="294" r="10"></circle>
      </g>
    </svg>
  </div>
  ${questionBar}
  <div class="fw-controls fw-js-only">
    <div class="fw-action-row">
      <button type="button" class="fw-btn" data-fw-zip-btn aria-pressed="false">Pull the zip</button>
      <p class="fw-reveal-line" data-fw-bag-line aria-live="polite"></p>
    </div>
  </div>
  <noscript>
    <div class="fw-noscript">
      <p><strong>Claim:</strong> Swing tag reads “Easy to use.”</p>
      <p><strong>Pulled open (gloves):</strong> The tag makes a claim. The glove gives you something to check.</p>
      ${mode === "inquiry" ? `<p><strong>Alternate question (“Will it keep my gear dry?”):</strong> There’s no evidence of that here.</p>` : ""}
    </div>
  </noscript>
  <figcaption class="fw-cap">Illustration · fictional product.</figcaption>
</figure>`;
}

export function renderPlateIII(mode: PlateMode): string {
  const loadAttr = mode === "inquiry" ? `loading="eager" fetchpriority="high"` : `loading="lazy" decoding="async"`;
  const depthQuestion =
    mode === "inquiry"
      ? `<p class="fw-depth-q">Could the soundtrack change a model’s reading too?</p>`
      : "";

  return `<figure class="fw-plate fw-plate-iii" data-fw-plate="expansion" data-fw-mode="${mode}" data-track="idle" data-playing="0">
  <div class="fw-stage fw-stage-door" data-fw-door-stage>
    <picture>
      <source media="(max-width: 640px)" srcset="/plates/fw-door-landing-mobile.webp" width="800" height="600">
      <img class="fw-layer fw-layer-base" src="/plates/fw-door-landing.webp" width="1280" height="720" alt="The same vermilion canvas bag resting on a pre-dawn apartment landing beside a closed door with a strip of warm light beneath it." ${loadAttr}>
    </picture>
    <div class="fw-door-threshold" aria-hidden="true">
      <div class="fw-door-shadow" data-fw-door-shadow></div>
    </div>
    <div class="fw-door-latch" data-fw-door-latch aria-hidden="true"></div>
    <div class="fw-strip-progress" aria-hidden="true"><span class="fw-strip-bar" data-fw-strip-bar></span></div>
  </div>
  <div class="fw-controls fw-js-only">
    <div class="fw-action-row">
      <button type="button" class="fw-btn" data-fw-audio="A" aria-pressed="false">Listen A</button>
      <button type="button" class="fw-btn" data-fw-audio="B" aria-pressed="false">Listen B</button>
      <button type="button" class="fw-chip" data-fw-audio="silent" aria-pressed="false">Silent</button>
      <button type="button" class="fw-chip" data-fw-audio="stop">Stop</button>
      <span class="fw-status-note" data-fw-strip-status aria-live="polite">Still · 6 s loop</span>
    </div>
    <p class="fw-sound-desc">A · warm rising chord / B · unresolved close notes</p>
  </div>
  <noscript>
    <div class="fw-noscript">
      <p><strong>Six-second sequence (identical pixels):</strong> 0 s landing still → 2.5 s shadow crosses light → 4.8 s latch turns.</p>
      <p><strong>Soundtracks:</strong> A · warm rising chord / B · unresolved close notes.</p>
    </div>
  </noscript>
  <figcaption class="fw-cap"><strong>Is someone coming home?</strong> Same six seconds. Two soundtracks.</figcaption>
  ${depthQuestion}
</figure>`;
}

export function renderPlateIV(mode: PlateMode): string {
  const loadAttr = mode === "inquiry" ? `loading="eager" fetchpriority="high"` : `loading="lazy" decoding="async"`;
  const captionText =
    mode === "inquiry"
      ? "A thought experiment · Three notes and a tick composed for this page."
      : "A thought experiment.";
  const compareBtn =
    mode === "inquiry"
      ? `<button type="button" class="fw-chip" data-fw-fan-compare aria-pressed="false">Compare with the original</button>`
      : "";

  return `<figure class="fw-plate fw-plate-iv" data-fw-plate="translation" data-fw-mode="${mode}" data-t2="180" data-played="0">
  <div class="fw-stage fw-stage-fan">
    <img class="fw-layer fw-layer-base" src="/plates/fw-fan-leaves.webp" width="1200" height="900" alt="Three cut-paper embossed fan leaves with restrained vermilion edges radiating from one hinge." ${loadAttr}>
    <svg class="fw-tick-svg" viewBox="0 0 400 300" role="img" aria-label="Restrained two-stroke confirmation tick animated on three beats">
      <path class="fw-tick-ghost" d="M 132 162 L 176 204 L 268 106"></path>
      <path class="fw-tick-stroke fw-tick-down" data-fw-tick-1 d="M 132 162 L 176 204"></path>
      <path class="fw-tick-stroke fw-tick-up" data-fw-tick-2 d="M 176 204 L 268 106"></path>
      <circle class="fw-tick-settle" data-fw-tick-3 cx="268" cy="106" r="6"></circle>
    </svg>
  </div>
  <div class="fw-controls fw-js-only">
    <div class="fw-beat-head">
      <span class="fw-beat-label">Move the middle note.</span>
      <output class="fw-counter" data-fw-beat-readout>0 · 180 · 660 ms</output>
    </div>
    <div class="fw-beat-rail" data-fw-beat-rail>
      <span class="fw-beat-track" aria-hidden="true"></span>
      <span class="fw-beat-dot fw-beat-fixed fw-beat-start" aria-hidden="true"></span>
      <button type="button" class="fw-beat-dot fw-beat-mid" data-fw-beat-mid role="slider" aria-label="Middle beat timing in milliseconds" aria-valuemin="100" aria-valuemax="560" aria-valuenow="180" aria-valuetext="180 milliseconds"></button>
      <span class="fw-beat-dot fw-beat-fixed fw-beat-end" aria-hidden="true"></span>
    </div>
    <div class="fw-action-row">
      <button type="button" class="fw-btn" data-fw-fan-watch>Watch again</button>
      <button type="button" class="fw-chip" data-fw-fan-hear>Hear it</button>
      <button type="button" class="fw-chip" data-fw-fan-reset>Reset</button>
      ${compareBtn}
    </div>
  </div>
  <noscript>
    <div class="fw-noscript">
      <p><strong>Default rhythm:</strong> 0 ms (392 Hz downstroke) · 180 ms (494 Hz upstroke) · 660 ms (587 Hz settle).</p>
    </div>
  </noscript>
  <figcaption class="fw-cap">${captionText}</figcaption>
</figure>`;
}

export function renderLabelReturn(mode: PlateMode): string {
  const contoursJson = JSON.stringify(sistersContours).replaceAll("<", "\\u003c");
  return `<div class="fw-return" data-fw-return data-fw-mode="${mode}" data-state="idle">
  <div class="fw-return-head fw-js-only">
    <button type="button" class="fw-btn" data-fw-return-play>Play it back on the label</button>
  </div>
  <div class="fw-return-crop" data-fw-return-crop hidden>
    <div class="fw-stage fw-stage-sisters">
      <img class="fw-layer fw-layer-base" src="/plates/fw-sisters-crop-clean.webp" width="600" height="303" alt="Close crop of the letterpress wine label where the three etched sisters sit." loading="lazy" decoding="async">
      <img class="fw-layer fw-sister-ink fw-sister-1" data-fw-sister="1" src="/plates/fw-sister-1.webp" width="600" height="303" alt="" aria-hidden="true" loading="lazy" decoding="async">
      <img class="fw-layer fw-sister-ink fw-sister-2" data-fw-sister="2" src="/plates/fw-sister-2.webp" width="600" height="303" alt="" aria-hidden="true" loading="lazy" decoding="async">
      <img class="fw-layer fw-sister-ink fw-sister-3" data-fw-sister="3" src="/plates/fw-sister-3.webp" width="600" height="303" alt="" aria-hidden="true" loading="lazy" decoding="async">
      <img class="fw-layer fw-sister-emboss fw-emboss-1" data-fw-emboss="1" src="/plates/fw-sister-1-emboss.webp" width="600" height="303" alt="" aria-hidden="true" loading="lazy" decoding="async">
      <img class="fw-layer fw-sister-emboss fw-emboss-2" data-fw-emboss="2" src="/plates/fw-sister-2-emboss.webp" width="600" height="303" alt="" aria-hidden="true" loading="lazy" decoding="async">
      <img class="fw-layer fw-sister-emboss fw-emboss-3" data-fw-emboss="3" src="/plates/fw-sister-3-emboss.webp" width="600" height="303" alt="" aria-hidden="true" loading="lazy" decoding="async">
      <div class="fw-beat-markers" aria-hidden="true">
        <span class="fw-return-pulse" data-fw-pulse="1"></span>
        <span class="fw-return-pulse" data-fw-pulse="2"></span>
        <span class="fw-return-pulse" data-fw-pulse="3"></span>
      </div>
    </div>
    <div class="fw-return-foot">
      <p class="fw-return-line" data-fw-return-line aria-live="polite"></p>
      <div class="fw-return-actions">
        <button type="button" class="fw-chip" data-fw-return-restore hidden>Bring them back</button>
        <a class="fw-link-quiet" data-fw-keep-mark download="three-sisters-mark.svg" href="#fw-keep-mark" hidden>Keep the mark</a>
      </div>
    </div>
  </div>
  <noscript>
    <div class="fw-noscript">
      <p><strong>Return to the label:</strong> Played on the three etched sisters from Plate I — “Your table is booked.” If the figures were removed earlier, the three beats pass over blank paper first.</p>
    </div>
  </noscript>
  <script type="application/json" id="fw-sisters-data">${contoursJson}</script>
</div>`;
}
