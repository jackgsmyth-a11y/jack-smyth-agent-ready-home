# jacksmyth.fyi — Two-Sided Architecture & Craft Contract

This repository powers **jacksmyth.fyi** (`artifacts/home/`), structured as two inverse sides for humans paired with a unified read-only machine-readable authority layer for AI agents.

## Two-Sided Structure

1. **Side A — Ways of Seeing (`/`):**
   - Warm archival paper (`#F5F0E6`), ink (`#161513`), signal vermilion (`#B82C15`), and acetate cobalt (`#1D3A7A`).
   - Linear **CMO Multimodal Brand Lifecycle** loop + persistent sticky **Wayfinder Rail** across four interactive Berger-inspired plates (**Compression**, **Parallels**, **Affinity**, **Expression**) with unified monochrome SVG iconography, zero render-blocking CSS, and responsive WebP plates.
2. **Side B — Ways of Making (`/making`):**
   - Inverse darkroom obsidian palette (`#11100E`, `#1A1815`, `#F5F0E6`, `#FF6B52`).
   - Curated guide to five live standalone experiments (`The Brand Smoothing Test`, `Layer Cake`, `Myna`, `Invisibility Audit`, `Australian Agent Audit`), each rendered as a native zero-dependency interactive specimen preview (never cross-origin iframes) with explainer, launch link, and copyable MCP URL.
3. **Unlisted Empirical Citation Pages (`/ai-smoothing`, `/content-or-creator`, `/back-2-brand`):**
   - Zero-JS static HTML + Markdown citation targets for Google Search, Google AI Overviews, and inbound links.
4. **Unified Agent & GEO Authority Layer:**
   - Read-only Streamable HTTP MCP (`/mcp`, 10 tools, 4 resources), native WebMCP (`document.modelContext.registerTool`), `/llms.txt`, `/llms-full.txt`, `/research.md`, `/making.md`, `/knowledge.json`, `Accept: text/markdown` negotiation, Poppy 1.0 (`/.well-known/poppy.json`), A2A 1.0 (`/.well-known/agent-card.json`), OpenAPI 3.1 (`/openapi.json`), and `Content-Signal` in `robots.txt`.

## Non-Negotiable Craft & Editorial Invariants

- **Plate II simplicity benchmark:** Every Side A plate has **one primary interaction** (scroll choreography or one slider), quiet hairline tabs only where essential, and **one plain-English takeaway**. Ban button walls, secondary inspector boxes, and unintroduced study statistics (`n = ...`, `82%`, `2.6x`) inside Side A plates. Keep exact model/token telemetry and study denominators in `/knowledge.json`, MCP, and the unlisted studies.
- **Pure monochrome iconography:** Framework, wayfinder, chapter, and plate indicator SVGs use pure `currentColor` linework (`1.2–2.2px` strokes). Reserve signal vermilion strictly for hover/active states; never introduce multi-colour shaded icons.
- **Zero em dashes & balanced examples:** Never use em dashes (`—`) or gratuitous stacked hyphens in visible Side A HTML copy (enforced by `two-sides-test.mjs`). Keep all plate brand examples anonymised by category, and frame multimodal expression neutrally/constructively (how meaning evolves, not uniformly negative complaints).
- **Zero-void scroll & mobile ergonomics:**
  - Never use `vh` heights on sticky scroll runways; use fixed `px` heights on transparent backgrounds wrapping a `.sticky-card` so mobile address-bar collapse never resizes plates or exposes dead black space.
  - Keep `header.top` locked at `60px` flush above `.fw-rail` (`top: 60px`); keep sticky plates at `top: 108px` desktop / `106px` mobile (`scroll-padding-top: 114px`) so nothing clips beneath the wayfinder.
  - On mobile (`<= 640px`), dock mosaic callouts cleanly below the `16:9` frame (keeping `overflow: hidden` on the zoom canvas wrapper) so 100% of faces stay unobstructed, and wrap inline numbered pins with `.p4-pin-lead { white-space: nowrap }` so pins never orphan across line breaks.
  - Always provide `prefers-reduced-motion: reduce` static fallbacks with full tab/slider interactivity.
- **Strict CSP & sticky CSS:** Never emit inline `style="..."` HTML attributes (blocked by `style-src 'self' 'nonce-...'`); never add `content-visibility: auto` to `.fw-ch` (breaks `position: sticky`).
- **Protected standalone boundary:** Never modify or interrupt standalone services (`agentaudit.com.au`, `layer-cake`, `myna`, `agent-audit-smoothing`, `invisibility-insurance`) or `australia-southeast1 / agentic-australia-monthly-refresh` when editing `jacksmyth.fyi`.

## Verification & Deploy

Always run before committing or pushing to `main` (which auto-deploys via Cloud Build across `australia-southeast1`, `europe-west1`, and `us-central1`):

```sh
node artifacts/home/scripts/verify.mjs
```
