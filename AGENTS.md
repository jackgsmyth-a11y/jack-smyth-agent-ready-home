# jacksmyth.fyi — Two-Sided Architecture Contract

This repository powers **jacksmyth.fyi** (`artifacts/home/`), structured as two inverse sides for humans paired with a unified read-only machine-readable authority layer for AI agents.

## Two-Sided Structure

1. **Side A — Ways of Seeing (`/`):**
   - Warm archival paper (`#F5F0E6`), ink (`#161513`), signal vermilion (`#B82C15`), and acetate cobalt (`#1D3A7A`).
   - Linear visual **CMO Multimodal Brand Lifecycle** loop + persistent sticky **Wayfinder Rail** across four interactive Berger-inspired plates (**Compression**, **Parallels**, **Affinity**, **Expression**) with unified inline SVG iconography, zero render-blocking CSS, and responsive WebP plates.
2. **Side B — Ways of Making (`/making`):**
   - Inverse darkroom obsidian palette (`#11100E`, `#1A1815`, `#F5F0E6`, `#FF6B52`).
   - Curated guide to five live standalone experiments (`The Brand Smoothing Test`, `Layer Cake`, `Myna`, `Invisibility Audit`, `Australian Agent Audit`), each rendered as a native zero-dependency interactive specimen preview (avoiding broken cross-origin iframes and cold-start latency) with explainer, launch link, and copyable MCP URL.
3. **Unlisted Empirical Citation Pages (`/ai-smoothing`, `/content-or-creator`, `/back-2-brand`):**
   - Kept live as zero-JS, zero-nav static HTML + Markdown citation targets for Google Search, Google AI Overviews, and inbound LinkedIn links.
4. **Unified Agent & GEO Authority Layer:**
   - Read-only Streamable HTTP MCP (`/mcp`, 10 tools including `list_standalone_tools` and `get_research_study`, 4 resources including `jack://tools/directory`).
   - Native WebMCP (`document.modelContext.registerTool`, including `switch_site_side`).
   - `/llms.txt`, `/llms-full.txt`, `/research.md`, `/making.md`, `/knowledge.json`, `Accept: text/markdown` negotiation, Poppy 1.0 (`/.well-known/poppy.json`), A2A 1.0 (`/.well-known/agent-card.json`), OpenAPI 3.1 (`/openapi.json`), and `Content-Signal` in `robots.txt`.

## Verification

Always run before committing or deploying:

```sh
node artifacts/home/scripts/verify.mjs
```
