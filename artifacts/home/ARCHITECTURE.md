# Engineering and trust boundaries

## Production runtime & canonical content

`https://jacksmyth.fyi` runs as a single Node/Express service (`artifacts/home/`) deployed across three Cloud Run regions (`australia-southeast1`, `europe-west1`, `us-central1`) in GCP project `gen-lang-client-0199117851` (service `jack-smyth-agent-ready-home`), backed by Google Cloud Firestore and Gemini models.

- **Canonical healthcheck:** `/api/healthz` is the canonical production healthcheck across all three Cloud Run regions (note: Cloud Run's Google Frontend reserves `/healthz`, so `/api/healthz` is the reliable production probe while local Express responds on both `/healthz` and `/api/healthz`).
- **Single source of truth:** `src/knowledge.ts` and `src/experiment-catalog.ts` own identity, work, positions, and evidence labels. Server-rendered HTML, Markdown (`/llms.txt`, `/index.md`, `/llms-full.txt`, `/work/:id.md`), JSON-LD, `/knowledge.json`, MCP tools/resources (`/mcp`), OpenAPI (`/openapi.json`), A2A (`/a2a`), Poppy (`/.well-known/poppy.json`), and WebMCP read those shared definitions.
- **Shared essay layout:** Empirical essays (`/content-or-creator`, `/ai-smoothing`, `/back-2-brand`) register through `src/essay.ts` (`registerEssay()`) with `.md` siblings, `Accept: text/markdown` negotiation, and `Link` headers.
- **Protocol fidelity:** The A2A message-only adapter invokes the real identity MCP handlers over the official SDK's in-memory transport, and OpenAPI input schemas are generated directly from the real tool definitions.

## Read versus act

- **Identity MCP (`/mcp`):** Seven explicitly read-only, non-destructive, idempotent tools and three read-only JSON resources. Never contacts a payment API or runs a transactional experiment action. `apply_strategy` selects documented principles deterministically.
- **Agentic Field Lab MCP (`/experiments/field-lab/mcp`, card `/.well-known/field-lab-mcp.json`):** Five tools (`field_lab_get_cycle`, `field_lab_get_guardrails`, `field_lab_get_verdicts`, `field_lab_cast_vote`, `field_lab_submit_question`) reading/writing Field Lab cycle state (`cycle-2026-12` active, Cycle 01 `bhs_VLUqDkc` archived verdict) in Firestore `wet_lab/*` with hard-coded A$100 AUD monthly media-grant guardrails.
- **Leaderbored MCP (`/experiments/leaderbored/mcp`):** Eight tools running natively in `src/leaderbored-native.ts` on Cloud Run + Firestore + Stripe + Gemini (`gemini-2.5-flash`). Category discovery, trends, and pricing are free and read-only; checkout and idea claims require explicit `approved: true` caller attestation plus verified Stripe payment.
- **Agent Feedback (`/api/feedback`, `/feedback/mcp`, card `/.well-known/feedback-mcp.json`):** Optional private intake surface storing structured friction reports in Firestore (`self_opt/agent-feedback-log`) for aggregate self-optimisation fitness scoring.

## Native vs. external experiment systems

- **Agentic Field Lab (`src/wet-lab.ts`, `src/wet-lab-swarm.ts`, `src/wet-lab-store.ts`):** Runs natively on Cloud Run + Firestore + Gemini (`gemini-4-hydrogen` Scout/Swarm, `gemini-decision-1` Judge, `gemini-nano-banana-2.1` / `gemini-omni-1.2-flash` creative). First-party server UTM landings and `>50%` scroll-depth milestones use atomic Firestore increments (`wet_lab/campaign-counters`). Automated Google Ads API sync (`/api/experiments/field-lab/sync-google-ads`) requires `GOOGLE_ADS_DEVELOPER_TOKEN`, `GOOGLE_ADS_CLIENT_ID`, `GOOGLE_ADS_CLIENT_SECRET`, and `GOOGLE_ADS_REFRESH_TOKEN` in GCP Secret Manager (returns HTTP 503 when absent).
- **Leaderbored (`src/leaderbored-native.ts`):** Runs natively on Cloud Run + Firestore (`leaderbored_ledgers`) + Gemini (`gemini-2.5-flash`) + Stripe Checkout. No external Replit proxy is used. Live checkout creation requires `STRIPE_SECRET_KEY` in GCP Secret Manager (returns HTTP 503 `stripe_not_configured` when absent). Receipts and pending request IDs remain in browser memory only and are never exposed in URLs or logs.
- **Facts with Flair (`src/experiments.ts`):** Eight dated Australian retailer comparisons are served natively from `src/data/flair.json`. Live URL extraction/draft/review forwards allowlisted operations to the external Flint/Replit service (`https://pencil-product-copy.replit.app`). Non-JSON or HTTP 404/5xx upstream responses return a structured HTTP 503 `upstream_unavailable` diagnostic rather than failing `JSON.parse` or fabricating results.

## Bounded failure handling & telemetry

- JSON requests are capped at 300 KiB. Operation schemas strip unknown fields. Each forwarded Facts with Flair operation has a 115-second timeout and a per-instance concurrency cap of 8.
- Zero-PII human telemetry (`/telemetry.js`, `POST /api/telemetry`) and AI crawler telemetry write to Firestore (`self_opt/*`) and feed `/reflections`, `/reflections.md`, `/api/self-opt/summary`, and `/api/self-opt/fitness`.

## Browser and transport protection

- Per-response CSP nonces; no `unsafe-inline`/`unsafe-eval`, no third-party font/script dependency, restricted connect/form/base/object policies (`frame-ancestors 'self'`, `frame-src 'self' https://www.youtube-nocookie.com https://www.youtube.com`).
- `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security: max-age=31536000` over HTTPS, and safe JSON error responses.
- Per-request correlation IDs (`X-Request-ID`); error logs record method, route template, status, duration, and ID—never raw URLs, queries, bodies, receipts, or provider output.
- Public read-only pages and discovery endpoints use `public, max-age=300, stale-while-revalidate=3600`; transactional/experiment/POST/MCP routes enforce `Cache-Control: no-store`.
- Forwarded host headers cannot rewrite canonical or discovery URLs.

## Verification is scoped

- MCP uses the official SDK client. WebMCP was exercised in real Chromium with experimental features enabled, including imperative calls and a declarative form result; it is not mocked as native support.
- Browser state-machine tests (`experiments-browser-test.mjs`) use explicit network fixtures for checkout, credit claims, and provider failure cases so automated suites never charge cards or spend credits.
- A2A is a tested 1.0 message-only subset; UCP, ACP, AP2, and NLWeb are not implemented. Automated axe-core checks cover WCAG A/AA rules at desktop/mobile viewports; they are not a manual accessibility certification.

See `TEST-EVIDENCE.md` for actual runs and `CONNECT.md` for repeatable commands.
