# STATE.md — jacksmyth.fyi (`jack-smyth-agent-ready-home`)

**Last updated:** 18 December 2026  
**Repo:** `git@github.com:jackgsmyth-a11y/jack-smyth-agent-ready-home.git` (`main`)  
**Archive Tag:** `archive/pre-two-sides-2026-12` (`c173240`) · Local archive at `/Users/jack.smyth/Documents/jacksmyth-fyi-archive-2026-12/`  
**Live:** `https://jacksmyth.fyi` (Cloud Run `jack-smyth-agent-ready-home` across `australia-southeast1`, `europe-west1`, `us-central1` in GCP project `gen-lang-client-0199117851`)

## Current Architecture (Two-Sided Streamline)
- **Side A (`/` — Ways of Seeing):** Warm archival paper editorial front door with 4 interactive plates, 15 KB frontispiece thumbnails, inline critical CSS (zero render-blocking requests), and zero analytics/telemetry scripts.
- **Side B (`/making` — Ways of Making):** Darkroom obsidian inverse guide to four standalone live tools (`The Brand Smoothing Test`, `Myna`, `Invisibility Audit`, `Australian Agent Audit`), with native interactive specimen previews and federated MCP discovery.
- **Unlisted Empirical Studies:** `/ai-smoothing`, `/content-or-creator`, and `/back-2-brand` remain live as zero-JS HTML + Markdown citation pages for Google Search & AI Overviews, while all full studies and 16 empirical records are also exposed via `/mcp` (`get_research_study`) and `/llms-full.txt`.
- **Retired & Decoupled:** Living Lab (`wet-lab*`), Leaderbored, Facts with Flair, Firestore telemetry, Weekly Hillclimber (`monthly-self-opt.yml`), EIC oversight (`eic-audit.yml`, `editorial-lint.mjs`, `jacksmyth-eic` skill), and the two `us-central1` Field Lab Cloud Scheduler jobs. All retired routes return clean HTTP `301` redirects.
