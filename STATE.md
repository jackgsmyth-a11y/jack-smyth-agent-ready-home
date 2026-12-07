# STATE.md — jacksmyth.fyi (`jack-smyth-agent-ready-home`)

**Last updated:** 7 December 2026  
**Repo:** `git@github.com:jackgsmyth-a11y/jack-smyth-agent-ready-home.git` (`main`)  
**Live:** `https://jacksmyth.fyi` (Cloud Run `jack-smyth-agent-ready-home` across `australia-southeast1`, `europe-west1`, `us-central1` in GCP project `gen-lang-client-0199117851`)

## What Changed (7 December 2026 Audit & Cycle 02 Alignment)
- **Homepage & Knowledge Alignment:** Updated `#signal-circuit`, `#multimodality` spotlight, `VIDEO_BRIEFS` label, `cmd-palette`, and JSON-LD `dateModified` (`2026-12-07`) to surface Field Lab Cycle 02 (`cycle-2026-12` · Team Multimodality `87/100`) alongside Cycle 01's published verdict film (`bhs_VLUqDkc`). Corrected `renderHomeLeaderboredSpotlight()` attribution to **Gemini (`gemini-2.5-flash`) + Stripe on Google Cloud** (removing stale Flint attribution).
- **Discovery & Experiment Cleanup:** Added `field_lab_get_verdicts` (all 5 tools) to `/.well-known/field-lab-mcp.json`, wired `recordServerCampaignLanding(req)` on `/`, added `/experiments/field-lab/verdicts/cycle-2026-11.md` to `sitemap.xml`, removed unused dead `getCategories()` in `experiments.ts`, and added explicit non-JSON/404 `upstream_unavailable` (HTTP 503) handling for `pencil-product-copy.replit.app`.
- **`header_back_2_brand.png` Resolution:** Inspected the untracked `header_back_2_brand.png` diagram—it matches the locked `exhibits/style.json` archival palette (`#f6f4ee`, `#171714`, `#f2f64a`, `#3f6156`). Resized/optimised from 2.0 MB (`1920x1080`) to 589 KB (`1260x709`) and wired it into `/back-2-brand` as `Exhibit 1` below the opening premise (preserving `h1Top <= 220px` and renumbering the three animated exhibits to `Exhibit 2–4`).
- **Config & Docs:** Updated `cloudbuild.yaml` (`_SERVICE: jack-smyth-agent-ready-home`), expanded `design-lint.mjs` to audit `/content-or-creator` and `/reflections`, and updated `ARCHITECTURE.md`, `CONNECT.md`, `TEST-EVIDENCE.md`, and `.env.example` to reflect native 3-region Cloud Run + `/api/healthz` + exact R3 external blockers.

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
