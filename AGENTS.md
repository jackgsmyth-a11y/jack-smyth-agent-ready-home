# jacksmyth.fyi — Dual-Audience Engineering & Design Contract

This repository powers **jacksmyth.fyi** (`artifacts/home/`), Jack Smyth's dual-audience home for humans and AI agents.

## The Dual-Audience Rule of Thumb

Never treat human design and agent design as a zero-sum trade-off on the visual layer:

1. **Layout & visual rhythm — 100% human (single visual audience).**
   - Marketing has one human audience, increasingly mediated by machines—not separate visual websites for humans and bots. Do not add a public Agent Lens / Agent X-Ray visual toggle, floating overlay button, or dark-mode split.
   - Agents read the DOM, semantic HTML, JSON-LD, Markdown (`/llms.txt`, `/research.md`, `/<slug>.md`), `/knowledge.json`, and MCP (`/mcp`)—not CSS whitespace.
   - Keep visual rhythm balanced across the full `1180px` container: avoid lopsided side-by-side columns where one side runs out early.
   - Keep the warm archival editorial palette cohesive using CSS custom properties (`--paper`, `--plate`, `--surface`, `--fg`, `--vermilion`, `--cobalt`) rather than hardcoded `#fffefa`.

2. **Semantics, schema & MCP — 100% machine-readable parity.**
   - `artifacts/home/src/knowledge.ts`, `artifacts/home/src/evidence.ts`, and `artifacts/home/src/experiment-catalog.ts` are the single source of truth for HTML, Markdown (`/llms.txt`, `/index.md`, `/research.md`), JSON-LD, `/knowledge.json`, MCP (`/mcp`), OpenAPI (`/openapi.json`), A2A (`/.well-known/agent-card.json`), Poppy (`/.well-known/poppy.json`), and WebMCP.
   - Keep the identity MCP (`/mcp`) strictly read-only, non-destructive, and idempotent. Never invoke transactional experiment actions (`/experiments/leaderbored/mcp`, `/experiments/field-lab/mcp`) from identity tools.
   - Keep `Cache-Control: no-store` on transactional/experiment/POST/MCP routes; allow short public caching (`public, max-age=300, stale-while-revalidate=3600`) on public read-only pages and discovery endpoints.
   - Never expose internal `s-owner` (`about:owner-brief`) URLs in public JSON, MCP, or HTML outputs.

3. **Copy & provenance — where human clarity and machine verification meet.**
   - Preserve strict epistemic hygiene (`SOURCED` vs `GENERATED SYNTHESIS`, accurate published bylines, `owner-reported` provenance).
   - Separate crisp human editorial copy (`Work.humanSummary`) from forensic provenance metadata (`Work.summary`, `Work.relationship`, `Work.provenanceNote`, `Work.access`) so the human UI reads naturally while agent endpoints retain full explicit provenance.
   - Keep voice consistent: natural first-person in the human CTA/framing, strict third-person + `notJackSpeaking: true` at the MCP/A2A boundary.

## Editorial & Exhibit Style (Locked)

All essays and thought-leadership pieces published on **jacksmyth.fyi** (and companion LinkedIn articles) must follow:
- **House Stylebook:** [`EDITORIAL.md`](./EDITORIAL.md) — Jack's voice, prose rhythm, GEM > GEO commercial framing, instant-reject anti-patterns, and living Learned Corrections Log.
- **Shared Essay Template:** `artifacts/home/src/essay.ts` — use `registerEssay(...)` for every essay route rather than duplicating inline CSS or Express boilerplate.
- **Exhibit Spec:** `artifacts/home/scripts/exhibits/style.json` — warm archival paper (`#f6f4ee`), ink (`#171714`), lemon (`#f2f64a`), sage (`#3f6156`), olive (`#626800`). Never ship raw HBR crimson/white charts from `research-2027` onto `jacksmyth.fyi`.
- **Mandatory EIC Gate:** Before presenting any new essay or major copy update to Jack, run the **`jacksmyth-eic`** skill (fresh-eyes Editor-in-Chief subagent inspecting prose, source stats, and rendered desktop/tablet/mobile screenshots) alongside `pnpm --filter @workspace/home run verify`.
- **Mandatory Head of Design Gate:** Before deploying any navigation, layout, CSS, or new-page change, run the **`jacksmyth-design`** skill (deterministic `design-lint.mjs` across `1280px` / `768px` / `430px` / `393px` / `375px` / `320px` with zero fixed overlays and zero public Agent Lens controls, plus fresh-eyes visual QA).

## Field Lab Video Style (Locked)

Post-flight verdict videos and Field Lab explainers follow the locked specification in `artifacts/home/scripts/field-lab-video/style.json` (`1920x1080 @ 30fps`, warm archival paper/charcoal/lemon/sage palette, Ramp/Stripe 5-beat pacing with zero logo intro, cultured Australian narrator `voice_tein4x91i20l` with mandatory `"Smythe"` long-`eye` pronunciation QA + `"Jack's site"` fallback, subtle minimalist electronic-only synth music bed at `0.075` gain with zero harp/strings, mobile-safe burned-in captions at `bottom: 82px`, phone-legible stacked headline diffs, and solid-vs-dashed visual hierarchy for primary verdicts vs. directional signals). Run `node artifacts/home/scripts/field-lab-video/generate-verdict-video.mjs [cycleId]` whenever a cycle closes and publishes its verdict.

## Verification

Always run before committing or deploying:

```sh
pnpm --filter @workspace/home run verify
```

See `artifacts/home/ARCHITECTURE.md` for full trust boundaries and `artifacts/home/TEST-EVIDENCE.md` for verification scope.
