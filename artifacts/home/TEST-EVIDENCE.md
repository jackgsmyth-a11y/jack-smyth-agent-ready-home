# Agent & Dual-Audience Verification Evidence — 2026-12-07

## Current architecture & live deployment

- **Production origin:** `https://jacksmyth.fyi`
- **Hosting:** Google Cloud Run (`gen-lang-client-0199117851`, service `jack-smyth-agent-ready-home`) across three regions (`australia-southeast1`, `europe-west1`, `us-central1`) with Google Cloud Firestore (`FIRESTORE_ENABLED=true`).
- **Canonical healthcheck:** `GET /api/healthz` (Cloud Run's Google Frontend reserves `/healthz`, so `/api/healthz` is the canonical production probe).
- **Local full-suite command:** `pnpm --filter @workspace/home run verify` (runs `typecheck`, `build`, and all 10 verification scripts against an isolated `NODE_ENV=production` local server).

## Verification suite coverage

| Suite | Scope | What it proves |
|---|---|---|
| `typecheck` | `tsc -p tsconfig.json --noEmit` | Full TypeScript codebase compiles with zero errors |
| `build` | `node ./build.mjs` | Bundles `dist/index.mjs` cleanly for production |
| `mcp-test.mjs` | Official MCP SDK over Streamable HTTP | 7 read-only tools, 3 resources, `SOURCED` vs `GENERATED SYNTHESIS` labels, invalid input handling |
| `protocol-test.mjs` | HTTP, discovery & A2A 1.0 | `/knowledge.json`, `/llms.txt`, `/llms-full.txt`, `/work/:id.md`, `/.well-known/{poppy,mcp,field-lab-mcp,agent-card}.json`, OpenAPI 3.1, Markdown negotiation, A2A JSON-RPC |
| `feedback-test.mjs` | Agent Feedback surface | `/feedback/mcp` + `POST /api/feedback` validation, privacy boundary, aggregate pulse |
| `experiments-test.mjs` | Facts with Flair & Leaderbored | 8 retailer snapshots, `leaderbored-native.ts` (`createNativeCheckout` 503 when Stripe unset, `verifyNativeCredits`, `listNativeHistory`), Facts with Flair non-JSON 404 `upstream_unavailable` handling, Leaderbored MCP (8 tools) |
| `wet-lab-test.mjs` | Agentic Field Lab | `/experiments/field-lab`, legacy 301s, `/api/experiments/field-lab/{cycle,live,health,verdicts}`, 5-tool Field Lab MCP, auth guards |
| `self-opt-test.mjs` | Telemetry & Self-Opt | `/telemetry.js`, `POST /api/telemetry`, crawler tracking, `/reflections`, `/reflections.md`, `/api/self-opt/{summary,fitness}` |
| `browser-test.mjs` | Chromium CDP + WebMCP | 1280px, 393px, 320px zero overflow, human search, native `document.modelContext` imperative & declarative WebMCP |
| `experiments-browser-test.mjs` | Browser + axe-core WCAG A/AA | 1280px & 390px overflow, fonts, zero WCAG A/AA violations, Glass-Box tabs, fixture-intercepted Facts with Flair & Leaderbored state machines |
| `editorial-lint.mjs` | EIC gate (`jacksmyth-eic`) | HTML/`.md` parity, exhibit hygiene, prose rules, Field Lab verdict provenance across 1280px/393px/Agent lens |
| `design-lint.mjs` | Design gate (`jacksmyth-design`) | All key routes (`/`, `/content-or-creator`, `/ai-smoothing`, `/back-2-brand`, `/experiments/field-lab`, `/experiments/leaderbored`, `/reflections`) across 1280px, 768px, 393px in Human & Agent lenses |

## External blocker transparency (R3)

Automated local tests prove internal code, contracts, and failure handling; the following capabilities remain strictly gated on external credentials, human-recorded assets, or third-party upstreams outside repo control:

1. **Leaderbored live Stripe Checkout:** `STRIPE_SECRET_KEY` is not provisioned in GCP Secret Manager / Cloud Run env (`POST /api/experiments/leaderbored/checkout` truthfully returns HTTP 503 `stripe_not_configured`).
2. **Automated Field Lab Google Ads API sync:** `GOOGLE_ADS_DEVELOPER_TOKEN`, `GOOGLE_ADS_CLIENT_ID`, `GOOGLE_ADS_CLIENT_SECRET`, and `GOOGLE_ADS_REFRESH_TOKEN` are absent from GCP Secret Manager (`/api/experiments/field-lab/sync-google-ads` returns HTTP 503).
3. **Facts with Flair live URL extraction:** External upstream `https://pencil-product-copy.replit.app` currently returns HTTP 404 (non-JSON); `experiments.ts` surfaces HTTP 503 `upstream_unavailable` cleanly while the 8 local retailer snapshots remain active.
4. **Field Lab Cycle 02 (`cycle-2026-12`) Variant A creative:** Requires Jack's real human screen-recording + webcam PiP, YouTube upload, and A$100 AUD budget approval before live Google Ads launch in `435-353-5484`.
5. **Weekly Hillclimb LLM reflection:** Requires `SELF_OPT_CRON_SECRET` in GitHub Actions Secrets to invoke `POST /api/self-opt/reflect`.
6. **HBR provenance:** Both HBR articles remain `owner-reported` because the public HBR bylines omit Jack Smyth.
