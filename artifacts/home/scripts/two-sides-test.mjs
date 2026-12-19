import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const base = process.argv[2] || "http://127.0.0.1:5173";
let passed = 0;

function ok(label, cond, detail = "") {
  assert.ok(cond, detail ? `${label} — ${detail}` : label);
  passed += 1;
  console.log(`PASS  ${label}`);
}

// 1. Two-sided HTML + Markdown negotiation + unlisted empirical citation studies
for (const [path, needle, mdNeedle] of [
  ["/", "How models see brands.", "# Jack Smyth"],
  ["/making", "Ways of making.", "# Ways of Making"],
  ["/ai-smoothing", "The AI Smoothing Test", "# The AI Smoothing Test"],
  ["/content-or-creator", "Content or creator", "# Content or creator"],
  ["/back-2-brand", "Back 2 Brand", "# B2A is really Back 2 Brand"],
]) {
  const htmlRes = await fetch(`${base}${path}`);
  const html = await htmlRes.text();
  ok(`GET ${path} returns 200 HTML`, htmlRes.status === 200 && html.includes(needle));
  ok(`GET ${path} has zero render-blocking /brand.css`, !html.includes('href="/brand.css"'));
  ok(`GET ${path} has zero /telemetry.js`, !html.includes("/telemetry.js"));
  if (path === "/") {
    ok("GET / includes CMO lifecycle loop framework & sticky wayfinder", html.includes('id="lifecycle"') && html.includes("data-fw-rail"));
    ok("GET / includes Plate III scroll-driven mosaic overlay without slider", html.includes("data-p3-overlay") && !html.includes('id="p3-scrub"'));
    ok("GET / includes Plate IV scroll-driven refraction runway & slider", html.includes("data-p4-runway") && html.includes('id="expression-scrubber"'));
    ok("GET / has zero em dashes in visible HTML body", !html.split("<main")[1].includes("—"));
    ok("GET / has zero inline style= HTML attributes (strict nonce CSP)", !/\sstyle="/.test(html));
  }

  const negRes = await fetch(`${base}${path}`, { headers: { Accept: "text/markdown" } });
  const md = await negRes.text();
  ok(`Accept: text/markdown on ${path}`, negRes.status === 200 && (negRes.headers.get("content-type") || "").includes("text/markdown") && md.includes(mdNeedle));
}

// 2. Machine discovery & GEO surfaces
for (const [path, checkFn] of [
  ["/llms.txt", (t) => t.includes("Ways of Making") && t.includes("agentaudit.com.au")],
  ["/llms-full.txt", (t) => t.length > 40000 && t.includes("The AI Smoothing Test")],
  ["/research.md", (t) => t.includes("Evidence Index") && t.includes("ev-smoothing-vocab")],
  ["/knowledge.json", (t) => JSON.parse(t).standalone_tools?.length === 5],
  ["/.well-known/mcp.json", (t) => JSON.parse(t).tools?.includes("list_standalone_tools")],
  ["/.well-known/poppy.json", (t) => JSON.parse(t).apis?.length === 7],
  ["/.well-known/agent-card.json", (t) => JSON.parse(t).supportedInterfaces?.[0]?.protocolVersion === "1.0"],
  ["/openapi.json", (t) => JSON.parse(t).openapi === "3.1.0"],
  ["/robots.txt", (t) => t.includes("Content-Signal: search=yes, ai-input=yes, ai-train=yes")],
  ["/sitemap.xml", (t) => t.includes("/making") && t.includes("/ai-smoothing") && t.includes("/content-or-creator") && t.includes("/back-2-brand")],
  ["/webmcp.js", (t) => t.includes("switch_site_side") && t.includes("registerTool")],
  ["/api/healthz", (t) => JSON.parse(t).ok === true],
]) {
  const r = await fetch(`${base}${path}`);
  const txt = await r.text();
  ok(`GET ${path}`, r.status === 200 && checkFn(txt));
}

// 3. Clean 301 redirects for retired Living Lab & legacy routes
for (const [oldPath, target] of [
  ["/experiments/field-lab", "/making"],
  ["/experiments/leaderbored", "/making"],
  ["/experiments/facts-with-flair", "/making"],
  ["/reflections", "/making"],
  ["/research", "/research.md"],
  ["/compression", "/#compression"],
]) {
  const r = await fetch(`${base}${oldPath}`, { redirect: "manual" });
  ok(`301 ${oldPath} -> ${target}`, r.status === 301 && r.headers.get("location") === target, `got ${r.status} ${r.headers.get("location")}`);
}

// 4. Official MCP SDK client check (10 tools + 4 resources)
const client = new Client({ name: "two-sides-verifier", version: "1.0.0" });
const transport = new StreamableHTTPClientTransport(new URL(`${base}/mcp`));
await client.connect(transport);
try {
  const { tools } = await client.listTools();
  const names = tools.map((t) => t.name);
  ok("MCP exposes all 10 read-only tools", names.length === 10 && names.includes("list_standalone_tools") && names.includes("get_research_study"), names.join(", "));

  const { resources } = await client.listResources();
  ok("MCP exposes 4 resources including jack://tools/directory", resources.some((r) => r.uri === "jack://tools/directory"));

  const toolsRes = await client.callTool({ name: "list_standalone_tools", arguments: {} });
  const toolsJson = JSON.parse(toolsRes.content[0].text);
  ok("MCP list_standalone_tools returns 5 standalone experiments", toolsJson.tools?.length === 5);

  const studyRes = await client.callTool({ name: "get_research_study", arguments: { slug: "ai-smoothing" } });
  const studyJson = JSON.parse(studyRes.content[0].text);
  ok("MCP get_research_study returns full Markdown study", studyJson.markdown?.includes("72%"));

  const brandRes = await client.callTool({ name: "see_your_brand", arguments: { brand: "Good Molecules", category: "skincare" } });
  ok("MCP see_your_brand succeeds", !brandRes.isError && brandRes.content[0].text.includes("Good Molecules"));
} finally {
  await client.close();
}

// 5. A2A JSON-RPC smoke test
const a2aRes = await fetch(`${base}/a2a`, {
  method: "POST",
  headers: { "Content-Type": "application/json", "A2A-Version": "1.0" },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "SendMessage",
    params: { message: { messageId: "m-1", role: "ROLE_USER", parts: [{ data: { tool: "list_standalone_tools", arguments: {} } }] } },
  }),
});
const a2aJson = await a2aRes.json();
ok("A2A 1.0 SendMessage proxies MCP cleanly", a2aRes.status === 200 && a2aJson.result?.message?.role === "ROLE_AGENT");

console.log(`\nAll ${passed} two-sided verification checks passed.`);
