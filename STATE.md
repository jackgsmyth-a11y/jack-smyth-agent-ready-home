# STATE.md — jacksmyth.fyi (`jack-smyth-agent-ready-home`)

**Last updated:** 10 December 2026  
**Repo:** `git@github.com:jackgsmyth-a11y/jack-smyth-agent-ready-home.git` (`main`)  
**Live:** `https://jacksmyth.fyi` (Cloud Run `jack-smyth-agent-ready-home` across `australia-southeast1`, `europe-west1`, `us-central1` in GCP project `gen-lang-client-0199117851`)

## What Changed (10 December 2026 — Ways of Seeing Canon Redesign & Unified `see_your_brand` MCP)
- **Unified 4-Chapter *Ways of Seeing* Monograph:** Rebuilt the homepage around John Berger's *Ways of Seeing* (1972 → 2026) as one unified reality (`How machines see brands.`), removing the outdated Human/Agent header toggle, streamlining navigation (`Four Ways`, `Research`, `Field Lab`, `See Your Brand`), paring back copy for marketing directors with a clear "So what" per chapter, and tucking the full archive into a collapsible zero-JS drawer.
- **Public Design Contract & Canonical Plates:** Published `/design.md` and `/brand.css` (WCAG AA+ `#F5F0E6` archival paper, `#161513` ink, `#B82C15`/`#C9351C` Signal Vermilion, `#1D3A7A` Acetate Cobalt, `#2C6B4F` Approved Sage) plus five white-balanced, textless 1972 halftone plates (`/plates/the-stack*.jpg`, `/plates/the-mask.jpg`, `/plates/the-strip.jpg`, `/plates/the-fan.jpg`) integrated via `mix-blend-mode: multiply` with `ImageObject` JSON-LD and explicit dimensions/alt text.
- **Four Tactile Human Instruments:** Shipped `.js-scrubber` (with 4fps stop-motion flicker), `.js-ruler` (28-day Field Lab slide-rule + AUD odometer), `.js-screening` (BRXND LA 30-second proof pins), and `.js-gate` (Leaderbored A$0.10 human-approval gate), plus dev/preview-only Agentation (`src/agentation-dev.tsx`).
- **Unified `see_your_brand` MCP Tool:** Added the 8th read-only identity MCP tool (`see_your_brand` + `GET /api/tools/see_your_brand` mirror) so any LLM can run a brand through all four Ways of Seeing lenses with latest December 2026 empirical benchmarks and unified links to Facts with Flair, Agentic Field Lab, and Leaderbored.
- **Additive Stop-Motion Plates (Zero Bloat):** Added pixel-locked Nano Banana stop-motion animated WebP loops for Plate II (*The Strip*, `2 fps`, 226 KB) and Plate III (*The Mask*, `1.5 fps`, 57 KB) with `IntersectionObserver` viewport-gated playback, quiet `Pause motion` controls, and automatic static fallback under `prefers-reduced-motion: reduce` (leaving Plate I interactive via `.js-scrubber` and Plate IV static).

## Live vs. Blocked (R3 External Blockers)
- **Live & Native:** Dual-audience site, essays (`/content-or-creator`, `/ai-smoothing`, `/back-2-brand`), `/mcp` (read-only identity), `/experiments/field-lab/mcp` (5 tools), `/experiments/leaderbored/mcp` (8 tools), `/feedback/mcp`, Cycle 01 verdict (`bhs_VLUqDkc`), and Cycle 02 active cycle (`cycle-2026-12`).
- **External Blockers (outside repo control):**
  1. **Field Lab Cycle 02 Variant A:** Requires Jack's real human screen-recording + webcam PiP, YouTube upload, and A$100 AUD budget approval for Google Ads `435-353-5484`.
  2. **Automated Google Ads API Sync:** `GOOGLE_ADS_DEVELOPER_TOKEN`, `GOOGLE_ADS_CLIENT_ID`, `GOOGLE_ADS_CLIENT_SECRET`, and `GOOGLE_ADS_REFRESH_TOKEN` are not provisioned in GCP Secret Manager (`/sync-google-ads` returns HTTP 503).
  3. **Leaderbored Paid Checkout:** `STRIPE_SECRET_KEY` is not provisioned in GCP Secret Manager / Cloud Run (`POST /api/experiments/leaderbored/checkout` returns HTTP 503 `stripe_not_configured`).
  4. **Facts with Flair Live URL Extraction:** External `https://pencil-product-copy.replit.app` returns HTTP 404 (8 local retailer comparisons remain active; live URL extraction returns structured 503 `upstream_unavailable`).
  5. **Weekly Hillclimb LLM Reflection:** `SELF_OPT_CRON_SECRET` is required in GitHub Actions Secrets for authenticated `/api/self-opt/reflect`.

## Key Decisions
- Dual-audience contract locked in `AGENTS.md`: 100% human visual rhythm, 100% agent semantics/schema/MCP, strict `SOURCED` vs `GENERATED SYNTHESIS` epistemic hygiene.
- Mandatory `jacksmyth-eic` and `jacksmyth-design` gates before publishing essays or layout/nav changes.
- `/api/healthz` is the canonical Cloud Run production healthcheck (`/healthz` is reserved by Cloud Run GFE).
