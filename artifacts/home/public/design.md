# jacksmyth.fyi — Ways of Seeing Canon (`design.md`)

> **Thesis:** How machines see brands — build brands that people want and machines understand.  
> **Creative North Star:** John Berger & Richard Hollis's *Ways of Seeing* (1972 Penguin paperback) evolved into a living medium for making invisible 2020s AI spaces visible to human eyes.  
> **Stylesheet Contract:** `/brand.css`  
> **Agent Index:** `/llms.txt` · `/agents.md` · `/mcp`

---

## 1. Ethos & Zero Audience Bleed

- **Not retro nostalgia:** Evolve 1970s analogue print and broadcast materiality (coarse offset halftones, uncoated warm newsprint, 16mm optical film strips, wax-pencil brackets, translucent cobalt-acetate registration marks) into a physical lens for invisible AI geometry.
- **Playful, personal, un-smoothable:** Zero polite SaaS minimalism, zero corporate gradients, zero "AI lab" self-seriousness, zero sci-fi neon glow.
- **One Visual Audience, Multiple Representations:** The visual surface is 100% unapologetically human—warm archival paper with zero uppercase lab-coat eyebrows, zero floating overlays, and no public Agent Lens visual toggle. All structured claim graphs, `SOURCED` vs `GENERATED SYNTHESIS` provenance, locked JSON schemas, and callable JSON-RPC tools live in machine-readable representations of the exact same inquiry (`/mcp`, `/llms.txt`, `/research.md`, `/knowledge.json`, JSON-LD, and `Accept: text/markdown`).

---

## 2. The Four Canonical Plates (Four Ways an AI Sees)

Every visual expression across web, video, image, and GIF derives from four physical metaphors pulled off the same 1972 press. All web plates are strictly textless and rendered on `#F5F0E6` with `mix-blend-mode: multiply` so paper margins dissolve seamlessly into the canvas.

| Plate | AI Concept | Asset Path | Visual Metaphor |
|---|---|---|---|
| **The Stack** | Embedding Space & AI Smoothing | `/plates/the-stack.jpg` & `/plates/the-stack-unstacked.jpg` | Translucent halftone layers stacked until rivals blur into one muddy grey centroid, while one razor-cut Signal-Vermilion silhouette refuses to register. *Differentiation is misregistration.* |
| **The Strip** | Multimodal Attention | `/plates/the-strip.jpg` | Halftone eye, 16mm optical audio waveform, vermilion bar chart, and mouth mid-sentence cut to identical height and spliced edge-to-edge under one cobalt attention bracket. *Sight, sound, data, and speech are one flat currency.* |
| **The Mask** | Context Window & Shortlist Brutality | `/plates/the-mask.jpg` | Heavy charcoal-black taped crop mask over a crowded halftone contact sheet, with one razor-cut vermilion aperture revealing only 2–3 sharp fragments while everything outside ceases to exist. |
| **The Fan** | Next-Token Probability & Divergent Agency | `/plates/the-fan.jpg` | Riveted printer's swatch-fan of heavy grey cliché strips clustered tightly together, with one crisp Signal-Vermilion slip pulled upward in cobalt brackets. |

### Layout Invariant: Zero Text-Over-Image Clipping
Never overlay live HTML text on fixed-aspect-ratio images. Place typography and collage plates in true responsive CSS Grids with fluid `clamp()` display type so nothing clips at `360px` mobile or `200%` browser zoom (WCAG 1.4.4 / 1.4.10).

---

## 3. Accessible Palette & Typography Tokens (`brand.css`)

### Human Surface (`:root`)
| Token | Value | Role & Contrast |
|---|---|---|
| `--paper` / `--bg` | `#F5F0E6` | Warm archival uncoated paper with subtle SVG fractalNoise grain |
| `--plate` / `--surface-alt` | `#EBE4D5` | Recessed instrument plate |
| `--surface` | `#FDFBF7` | Elevated archival sheet |
| `--card` | `#FBF8F1` | Light editorial panel |
| `--ink` / `--fg` | `#161513` | Primary ink (~16:1 on paper) |
| `--body-ink` | `#4B4740` | Body ink (~8.1:1 on paper) |
| `--mut` | `#59544C` | Captions & secondary metadata (~6.8:1 on paper) |
| `--vermilion` | `#B82C15` | Text-safe signature vermilion (~5.5:1 on paper) |
| `--vermilion-plate` | `#C9351C` | Decorative rules, slider shuttle, plate ink |
| `--cobalt` | `#1D3A7A` | Acetate cobalt focus rings, registration brackets, multimodal accent |
| `--sage` | `#2C6B4F` | Approved sage for verified states & human-approved gates |
| `--line` | `#D4CCBD` | Archival hairline border |

### Agent Surface (`:root[data-lens="agent"]`)
| Token | Value | Role |
|---|---|---|
| `--bg` | `#0B0E14` | Calibration slate |
| `--surface` / `--card` | `#10151F` | Calibration panel |
| `--surface-alt` | `#151C28` | Recessed readout surface |
| `--line` | `#1E2634` | Calibration hairline |
| `--fg` | `#EDF1F7` | Primary readout ink |
| `--mut` | `#98A4B8` | Secondary tabular metadata (`>= 12px`) |
| `--cobalt` / `--acc` | `#5B8BFF` | Assay Cobalt |
| `--sage` | `#4ADE80` | Sourced Green |
| `--amber` | `#E5A93C` | Amber Gate / synthesis marker |
| `--vermilion` | `#FF6B52` | High-contrast signal vermilion |

### Typography
- **Display:** `Space Grotesk` (self-hosted WOFF2)
- **Body:** `DM Sans` (self-hosted WOFF2, tabular numerals enabled)
- **Telemetry / Mono:** `DM Mono` (self-hosted WOFF2, `>= 12px` floor)

---

## 4. Four Tactile Human Instruments (`brand.css` Primitives)

1. **`.js-scrubber`** — Continuous vermilion-pin slider (zero browser-default blue chrome) crossfading pixel-locked plates (*Unstacked → The Stack*) while dissolving copy word-by-word from distinct brand language into AI-smoothed commodity prose.
2. **`.js-ruler`** — 28-day physical tick-mark slide-rule with draggable vermilion shuttle, live AUD spend odometer (`A$0.00 → A$100.38`), and clickable phase notches (replacing box-and-arrow flowcharts).
3. **`.js-screening`** — Warm-framed dark cinema room (`#161513`) with annotated timeline pins showing the exact 2–3 moments worth 30 seconds (replacing cold iframes).
4. **`.js-gate`** — Cliché vs. divergent brief above a hairline stop-bar stating exact cost (`A$0.10`) and pre-publish verification checklist before explicit human approval.

---

## 5. Accessibility = Agent Clarity

- Semantic HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<article>`, `<figure>`, `<footer>`)
- Skip-to-content link (`.sk`)
- High-contrast `:focus-visible` acetate cobalt ring (`2px solid var(--cobalt); outline-offset: 3px`)
- `aria-live="polite"` on every interactive readout and odometer
- `@media (prefers-reduced-motion: reduce)` guards on all transitions and loops

---

## 6. Named Anti-Patterns (Strictly Banned)

1. **Lab-Coat Eyebrows** — No uppercase `BET 01 · DIFFERENTIATION · SOURCED EMPIRICAL STUDY` tags on the human surface.
2. **Visual Smoothing / AI Slop** — No purple-on-dark gradients, graph-paper background grids, glowing borders, or biscuit pills with pulsing dots.
3. **Retro Pastiche / Sci-Fi Glow** — No hollow 1970s kitsch or cyberpunk green phosphor glow.
4. **Dashboard-ification** — No 3-column SaaS card grids, icon-stuffed bentos, or over-nested card cages.
5. **Cold Embeds & Box-and-Arrow Flowcharts** — No unchaptered YouTube iframes or static Mermaid/box-and-arrow flowcharts.
6. **Unweighted Action Buttons** — Never use generic "Submit" or "Learn More" buttons for spend or agent execution.
7. **Cramped Evidence Tables** — Evidence tables must span the full available container width.

---

## 7. Pre-Publish Taste Loop

1. Verify every change against `pnpm --filter @workspace/home run verify` (typecheck, build, MCP, protocols, experiments, accessibility via `axe-core`, editorial lint, and `design-lint.mjs` at `1280px` / `768px` / `393px` in Human + Agent lenses).
2. Mount **Agentation** strictly in dev/preview (`NODE_ENV !== "production"` or `ENABLE_AGENTATION=1`) for Jack's single pre-publish taste pass.
3. Any taste-pass note repeated twice is promoted directly into `/design.md` or `/brand.css`.
