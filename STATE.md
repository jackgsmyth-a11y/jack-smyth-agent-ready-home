# STATE.md — jacksmyth.fyi (`jack-smyth-agent-ready-home`)

**Last updated:** 7 December 2026  
**Repo:** `git@github.com:jackgsmyth-a11y/jack-smyth-agent-ready-home.git` (`main`)  
**Live:** `https://jacksmyth.fyi` (Cloud Run `gen-lang-client-0199117851`, `australia-southeast1`, `europe-west1`, `us-central1`)

## What Changed (Last 7 Days)
- Published `/content-or-creator` — AU creator graph & Gemini Decision study (`8f429c8`).
- Linked `/ai-smoothing` to `agentaudit.com.au` and synced Agent Audit metadata (`5fc37ab`).
- Actioned P0–P2 MCP feedback: security hardening, exact Beta(1,1) math, citations, result-first Field Lab, and homepage polish (`c9392b0`).
- Added optional agent feedback surface (HTTP + `/feedback/mcp`), wired aggregate feedback pulse into the self-opt scorecard & weekly hillclimber, and lifted rate limit + merged Firestore writes across instances (`29d9a54`, `1523c2c`, `1468dfb`).
- Aligned Cycle 01 `VideoObject` metadata with YouTube citability rules (`ff07dec`) and added the Head of Design lint gate (`3a34dc0`).

## Live vs. Half-Finished
- **Live:** Full dual-audience site, `/llms.txt`, `/mcp` (read-only identity), `/feedback/mcp`, `/content-or-creator`, `/ai-smoothing`, and Field Lab Cycle 01.
- **Unfinished / Loose end:** `artifacts/home/public/lab/back-2-brand/header_back_2_brand.png` is an unreferenced local PNG sitting untracked (not yet wired into `/back-2-brand`).

## Key Decisions
- Dual-audience contract locked in `AGENTS.md`: 100% human visual rhythm, 100% agent semantics/schema/MCP, strict `SOURCED` vs `GENERATED SYNTHESIS` epistemic hygiene.
- Identity `/mcp` stays strictly read-only; transactional experiments live on separate endpoints.
- Mandatory `jacksmyth-eic` and `jacksmyth-design` gates before publishing essays or layout/nav changes.

## Next 3 Priorities
1. Decide whether to wire `header_back_2_brand.png` into `/back-2-brand` or remove it.
2. Review weekly hillclimber telemetry & agent feedback pulse after the Firestore merge and rate-limit lift.
3. Run the next Field Lab cycle and publish the post-flight verdict video via `generate-verdict-video.mjs`.
