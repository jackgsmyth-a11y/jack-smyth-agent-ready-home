# Connect your agent to Jack Smyth's MCP

Endpoint (Streamable HTTP, stateless, read-only, no auth): `https://jacksmyth.fyi/mcp`
Server card: `/.well-known/mcp.json` · Also: `/llms.txt`, `/index.md`, `/llms-full.txt`, `/knowledge.json`

Client config:
```json
{ "mcpServers": { "jack-smyth": { "type": "http", "url": "https://jacksmyth.fyi/mcp" } } }
```
Test: `pnpm --filter @workspace/home run test:mcp https://jacksmyth.fyi/mcp`

Tools: `get_profile`, `get_positions`, `list_work`, `get_work`, `get_style_guide`, `search`, `apply_strategy`.
Rules: every item is labelled `SOURCED` or `GENERATED SYNTHESIS`. Synthesis is never Jack's words.
Content lives in `src/knowledge.ts`; the site, `llms.txt`, JSON-LD, and MCP all read it.

## Protocol coverage (December 7, 2026)

All identity channels use the **same MCP handlers** and validation. `apply_strategy` is deterministic, keyword-based selection of documented principles, not an LLM or a conversation with Jack.

| Interface | Entry point | Scope |
|---|---|---|
| Identity MCP | `/mcp` | Seven stateless read-only tools, three resources, explicit annotations and server instructions; official SDK client tested |
| Field Lab MCP | `/experiments/field-lab/mcp` (`/.well-known/field-lab-mcp.json`) | Five tools (`field_lab_get_cycle`, `field_lab_get_guardrails`, `field_lab_get_verdicts`, `field_lab_cast_vote`, `field_lab_submit_question`) for the A$100/mo Field Lab |
| Leaderbored MCP | `/experiments/leaderbored/mcp` | Eight native Cloud Run + Firestore + Stripe + Gemini (`gemini-2.5-flash`) tools. Free catalog/trends/pricing; checkout and claims require `approved: true` |
| Feedback MCP | `/feedback/mcp` (`/.well-known/feedback-mcp.json`) | Private agent feedback intake stored in Firestore for aggregate self-optimisation |
| Personal Agent Protocol (Poppy 1.0) | `/.well-known/poppy.json` | Signed-out discovery of identity MCP/OpenAPI, Field Lab MCP, Leaderbored MCP, and website. No OAuth/session identity |
| OpenAPI 3.1 | `/openapi.json` | Lists `/api/tools` and validated `/api/tools/call` with schemas generated from the real tools |
| A2A 1.0 JSON-RPC | `/.well-known/agent-card.json` → `/a2a` | `SendMessage` returns a direct message (`notJackSpeaking: true`). No stored tasks, streaming, or push |
| WebMCP | Native `document.modelContext` (legacy `navigator.modelContext`) | Seven imperative read-only tools plus declarative search form in supporting Chromium browsers |
| HTML/Markdown/JSON-LD | `/`, `/llms.txt`, `/index.md`, `/llms-full.txt`, `/agents.md`, `/knowledge.json` | Server-rendered, crawlable; essays and experiment pages also negotiate `Accept: text/markdown` and publish `.md` siblings |

UCP, ACP, AP2 and NLWeb are **not implemented or advertised**.

## Production health & native experiments

- **Production origin:** `https://jacksmyth.fyi` (Cloud Run `jack-smyth-agent-ready-home` across `australia-southeast1`, `europe-west1`, `us-central1`).
- **Canonical healthcheck:** `GET /api/healthz` (`{"ok":true}`). Note: Cloud Run's Google Frontend reserves `/healthz`; always probe `/api/healthz` in production.
- **Agentic Field Lab (`/experiments/field-lab`):** Active Cycle 02 (`cycle-2026-12`, Team Multimodality `87/100`) and archived Cycle 01 verdict (`cycle-2026-11`, YouTube film `bhs_VLUqDkc`, `/experiments/field-lab/verdicts/cycle-2026-11.md`).
- **Facts with Flair (`/experiments/facts-with-flair`):** Eight dated Australian retailer comparisons served locally; live URL workflow calls external `https://pencil-product-copy.replit.app` (returns structured HTTP 503 `upstream_unavailable` if external service returns 404/offline).
- **Leaderbored (`/experiments/leaderbored`):** Native Cloud Run + Firestore + Stripe + Gemini (`gemini-2.5-flash`). Checkout returns HTTP 503 `stripe_not_configured` unless `STRIPE_SECRET_KEY` is configured in Cloud Run. Receipts stay in browser memory only; never log them or place them in URLs.

### A2A example

POST `/a2a`, `Content-Type: application/json`, `A2A-Version: 1.0`:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "SendMessage",
  "params": {
    "message": {
      "role": "ROLE_USER",
      "messageId": "your-unique-message-id",
      "parts": [{"data": {"tool": "get_profile", "arguments": {}}}]
    }
  }
}
```

### Re-run locally and against production

Full verification suite (starts and cleans up an isolated local server):
```sh
pnpm --filter @workspace/home run verify
```
Individual checks against a running server (replace `http://127.0.0.1:5181` with `https://jacksmyth.fyi` for live production read-only checks):
```sh
pnpm --filter @workspace/home run typecheck
pnpm --filter @workspace/home run build
node artifacts/home/scripts/mcp-test.mjs http://127.0.0.1:5181/mcp
node artifacts/home/scripts/protocol-test.mjs http://127.0.0.1:5181
node artifacts/home/scripts/feedback-test.mjs http://127.0.0.1:5181
node artifacts/home/scripts/experiments-test.mjs http://127.0.0.1:5181
node artifacts/home/scripts/wet-lab-test.mjs http://127.0.0.1:5181
node artifacts/home/scripts/self-opt-test.mjs http://127.0.0.1:5181
node artifacts/home/scripts/browser-test.mjs http://127.0.0.1:5181
node artifacts/home/scripts/experiments-browser-test.mjs http://127.0.0.1:5181
node artifacts/home/scripts/editorial-lint.mjs http://127.0.0.1:5181
node artifacts/home/scripts/design-lint.mjs http://127.0.0.1:5181
```
