// Real HTTP & MCP client checks for the optional Agent Feedback surface.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const base = (process.argv[2] || "http://127.0.0.1:5173").replace(/\/$/, "");
let count = 0;
function check(name, condition) {
  assert.ok(condition, name);
  count++;
  console.log(`PASS  ${name}`);
}

// 1. Server card & discovery
const cardRes = await fetch(`${base}/.well-known/feedback-mcp.json`);
const card = await cardRes.json();
check("Feedback MCP server card publishes both tools", cardRes.status === 200 && card.tools.includes("submit_feedback") && card.tools.includes("get_feedback_summary"));

const llms = await (await fetch(`${base}/llms.txt`)).text();
check("llms.txt advertises optional feedback surface", llms.includes("/api/feedback") && llms.includes("/feedback/mcp"));

const agentsMd = await (await fetch(`${base}/agents.md`)).text();
check("agents.md documents optional feedback boundary", agentsMd.includes("/api/feedback") && agentsMd.includes("/.well-known/feedback-mcp.json"));

const openapi = await (await fetch(`${base}/openapi.json`)).json();
check("OpenAPI documents GET and POST /api/feedback", Boolean(openapi.paths["/api/feedback"]?.get && openapi.paths["/api/feedback"]?.post));

const poppy = await (await fetch(`${base}/.well-known/poppy.json`)).json();
check("Poppy 1.0 includes feedback MCP", poppy.apis.some((a) => a.type === "mcp" && a.url === `${base}/feedback/mcp`));

// 2. HTTP validation & submission
const badRes = await fetch(`${base}/api/feedback`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ surface: "/llms.txt", category: "missing_fact", summary: "too short" }),
});
check("POST /api/feedback rejects short/invalid payloads (400)", badRes.status === 400);

const sentinel = "SENTINEL_PRIVATE_FEEDBACK_TEXT_DO_NOT_LEAK";
const goodRes = await fetch(`${base}/api/feedback`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    surface: "/ai-smoothing",
    category: "provenance_question",
    severity: "medium",
    summary: `Testing feedback intake privacy (${sentinel}).`,
    taskContext: "Automated verification run",
    agent: "verify-script",
    rating: 5,
  }),
});
const goodBody = await goodRes.json();
check(
  "POST /api/feedback records valid structured report with no-store & noindex",
  goodRes.status === 201 &&
    goodBody.ok === true &&
    typeof goodBody.id === "string" &&
    goodRes.headers.get("cache-control") === "no-store" &&
    goodRes.headers.get("x-robots-tag") === "noindex",
);

// 3. Public summary never leaks raw text
const summaryRes = await fetch(`${base}/api/feedback`);
const summaryText = await summaryRes.text();
const summaryJson = JSON.parse(summaryText);
check(
  "GET /api/feedback returns aggregate counts, no-store/noindex, and never leaks raw feedback text",
  summaryRes.status === 200 &&
    summaryRes.headers.get("cache-control") === "no-store" &&
    summaryRes.headers.get("x-robots-tag") === "noindex" &&
    summaryJson.summary.totalSubmissions >= 1 &&
    summaryJson.summary.byCategory.provenance_question >= 1 &&
    !summaryText.includes(sentinel),
);

// 4. Private operator inbox requires auth
const inboxUnauth = await fetch(`${base}/api/feedback/inbox`);
check("GET /api/feedback/inbox refuses unauthenticated requests (401 or 503)", inboxUnauth.status === 401 || inboxUnauth.status === 503);

// 5. Dedicated /feedback/mcp endpoint via official MCP SDK client
const getMcp = await fetch(`${base}/feedback/mcp`);
check("GET /feedback/mcp returns 405 with discovery hints", getMcp.status === 405 && (await getMcp.json()).error.data.post_endpoint === `${base}/feedback/mcp`);

const client = new Client({ name: "feedback-verify-client", version: "1.0.0" });
const transport = new StreamableHTTPClientTransport(new URL(`${base}/feedback/mcp`));
try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  check("MCP /feedback/mcp lists submit_feedback and get_feedback_summary", tools.length === 2 && tools.some((t) => t.name === "submit_feedback"));

  const mcpSentinel = "MCP_PRIVATE_SENTINEL_NEVER_PUBLIC";
  const submitOut = await client.callTool({
    name: "submit_feedback",
    arguments: {
      surface: "/mcp",
      category: "schema_gap",
      summary: `MCP feedback intake test (${mcpSentinel}).`,
      agent: "verify-mcp-client",
    },
  });
  const submitPayload = JSON.parse(submitOut.content[0].text);
  check("MCP submit_feedback records submission cleanly", !submitOut.isError && submitPayload.ok === true && typeof submitPayload.id === "string");

  const summaryOut = await client.callTool({ name: "get_feedback_summary", arguments: {} });
  const mcpSummaryText = summaryOut.content[0].text;
  const mcpSummary = JSON.parse(mcpSummaryText);
  check(
    "MCP get_feedback_summary increments count without leaking raw text",
    !summaryOut.isError && mcpSummary.totalSubmissions >= 2 && !mcpSummaryText.includes(mcpSentinel),
  );
} finally {
  await client.close();
}

// 6. Isolated local server check for authenticated /api/feedback/inbox (401 vs 200 JSON & Markdown)
const distEntry = fileURLToPath(new URL("../dist/index.mjs", import.meta.url));
if (existsSync(distEntry)) {
  const probe = createServer();
  await new Promise((r) => probe.listen(0, "127.0.0.1", r));
  const isoPort = probe.address().port;
  await new Promise((r) => probe.close(r));

  const secret = "test-feedback-secret-123456";
  const isoEnv = { ...process.env, NODE_ENV: "production", PORT: String(isoPort), FEEDBACK_ADMIN_SECRET: secret };
  delete isoEnv.FIRESTORE_ENABLED;
  const isoServer = spawn(process.execPath, [distEntry], { env: isoEnv, stdio: "ignore" });
  const isoBase = `http://127.0.0.1:${isoPort}`;
  try {
    let ready = false;
    for (let i = 0; i < 60; i++) {
      try {
        const r = await fetch(`${isoBase}/api/healthz`);
        if (r.ok) { ready = true; break; }
      } catch {}
      await new Promise((r) => setTimeout(r, 100));
    }
    check("Isolated feedback server started cleanly", ready);

    const wrongInbox = await fetch(`${isoBase}/api/feedback/inbox`, {
      headers: { Authorization: "Bearer wrong-secret" },
    });
    check("GET /api/feedback/inbox rejects invalid Bearer token (401)", wrongInbox.status === 401);

    const postIso = await fetch(`${isoBase}/api/feedback`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        surface: "/reflections",
        category: "content_note",
        severity: "low",
        summary: "Isolated inbox verification entry.",
      }),
    });
    check("Isolated POST /api/feedback succeeds (201)", postIso.status === 201);

    const authInbox = await fetch(`${isoBase}/api/feedback/inbox`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    const authJson = await authInbox.json();
    check(
      "GET /api/feedback/inbox returns private entries when authorized",
      authInbox.status === 200 && authJson.total >= 1 && authJson.entries[0]?.summary === "Isolated inbox verification entry.",
    );

    const mdInbox = await fetch(`${isoBase}/api/feedback/inbox?format=md`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    const mdText = await mdInbox.text();
    check(
      "GET /api/feedback/inbox?format=md renders Markdown inbox",
      mdInbox.status === 200 && mdText.includes("# jacksmyth.fyi — Agent Feedback Inbox") && mdText.includes("Isolated inbox verification entry."),
    );
  } finally {
    isoServer.kill();
  }
}

console.log(`\n${count}/${count} feedback checks passed against ${base}.`);
