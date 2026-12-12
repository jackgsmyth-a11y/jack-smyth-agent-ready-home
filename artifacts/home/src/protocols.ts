import type { Express } from "express";
import { randomUUID } from "node:crypto";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { buildServer } from "./mcp.js";
import { FEEDBACK_CATEGORIES, FEEDBACK_SEVERITIES } from "./feedback.js";
import { DEFAULT_DEMO_BRAND, DEFAULT_DEMO_CATEGORY } from "./demo-config.js";

// All adapters invoke the real MCP handlers through the SDK. There is one set of
// schemas, one validation path and one evidence-label policy, not parallel tools.
export async function withTools<T>(fn: (client: Client) => Promise<T>): Promise<T> {
  const server = buildServer();
  const client = new Client({ name: "public-read-only-adapter", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    return await fn(client);
  } finally {
    await client.close();
    await server.close();
  }
}

export const PROTOCOL_MATRIX = [
  { protocol: "MCP", scope: "Stateless Streamable HTTP; eight read-only tools including see_your_brand", endpoint: "/mcp", status: "implemented" },
  { protocol: "Living Lab MCP", scope: "Separate experiment MCP for reading pre-registered frontier protocols (including the proposed Transcript Blindfold Test, not yet run), bounded A$100 paid tests, published Bayesian readouts (directional at small post-click sample), inspecting hard-coded spend guardrails, submitting CMO research questions, and casting explicitly approved votes.", endpoint: "/experiments/field-lab/mcp", status: "implemented" },
  { protocol: "Leaderbored experiment MCP", scope: "Separate transactional relay to the existing service. Human permission required for payment and credit use. Never invoked by identity tools.", endpoint: "/experiments/leaderbored/mcp", status: "implemented" },
  { protocol: "Agent Feedback (HTTP & MCP)", scope: "Separate, optional write surface for reporting missing facts, schema gaps, ambiguity, broken references, or experience friction. Stored privately for site-owner review; never rendered raw into public HTML or automated prompts.", endpoint: "/feedback/mcp", status: "implemented" },
  { protocol: "Poppy 1.0", scope: "Signed-out discovery of public MCP, OpenAPI and website. No account access, session identity or commerce.", endpoint: "/.well-known/poppy.json", status: "implemented-limited-scope" },
  { protocol: "OpenAPI 3.1 / HTTP", scope: "List tools and call the same handlers with their input schemas", endpoint: "/openapi.json", status: "implemented" },
  { protocol: "A2A 1.0", scope: "JSON-RPC message-only adapter. No stored tasks, streaming, notifications or impersonation.", endpoint: "/.well-known/agent-card.json", status: "implemented-limited-scope" },
  { protocol: "WebMCP", scope: "Feature-detected imperative browser tools and a declarative search form. Native API requires a supporting browser.", endpoint: "/", status: "experimental-browser-dependent" },
  { protocol: "HTML / Markdown / JSON-LD", scope: "Server-rendered content, markdown negotiation, llms.txt, canonical JSON, robots and sitemap", endpoint: "/llms.txt", status: "implemented" },
  { protocol: "UCP / ACP / AP2", scope: "Not implemented. The identity MCP is read-only; the nested Leaderbored experiment uses its existing Stripe and transactional MCP service, not UCP/ACP/AP2.", status: "not-implemented" },
  { protocol: "NLWeb", scope: "Reviewed as a separate natural-language query stack; not advertised or implemented here. Search is available through MCP, HTTP and WebMCP.", status: "not-implemented" },
];

const PUBLIC_CACHE = "public, max-age=300, stale-while-revalidate=3600";

export function registerProtocols(app: Express, origin: (req: any) => string) {
  app.get("/protocols.json", (_req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE);
    res.json({
      protocols: PROTOCOL_MATRIX,
      disclaimer: "Implementation scope, not certification or proof of a third-party agent connection. See CONNECT.md and TEST-EVIDENCE.md in the project for actual runs.",
    });
  });
  app.get("/api/tools", async (_req, res) => {
    const result = await withTools((c) => c.listTools());
    res.json(result);
  });
  app.get("/search", async (req, res) => {
    const query = String(req.query.q || "");
    if (query.length < 2 || query.length > 200) { res.status(400).json({ error: "Use 2–200 characters." }); return; }
    const result = await withTools((c) => c.callTool({ name: "search", arguments: { query } }));
    res.json(result);
  });
  app.get("/api/tools/search", async (req, res) => {
    res.set("X-Robots-Tag", "noindex");
    res.set("Cache-Control", PUBLIC_CACHE);
    const query = String(req.query.q || "");
    const rawLimit = req.query.limit !== undefined ? Number(req.query.limit) : undefined;
    const args: Record<string, unknown> = { query };
    if (rawLimit !== undefined && Number.isFinite(rawLimit)) args.limit = rawLimit;
    const result = await withTools((c) => c.callTool({ name: "search", arguments: args }));
    res.status(result.isError ? 400 : 200).json(result);
  });
  app.get("/api/tools/apply_strategy", async (req, res) => {
    res.set("X-Robots-Tag", "noindex");
    res.set("Cache-Control", "no-store");
    const brief = String(req.query.brief || "");
    const audience = typeof req.query.audience === "string" && req.query.audience ? req.query.audience : undefined;
    const args: Record<string, unknown> = { brief };
    if (audience) args.audience = audience;
    const result = await withTools((c) => c.callTool({ name: "apply_strategy", arguments: args }));
    res.status(result.isError ? 400 : 200).json(result);
  });
  app.get("/api/tools/see_your_brand", async (req, res) => {
    res.set("X-Robots-Tag", "noindex");
    res.set("Cache-Control", "no-store");
    const brand = String(req.query.brand || "");
    const category = typeof req.query.category === "string" && req.query.category ? req.query.category : undefined;
    const challenge = typeof req.query.challenge === "string" && req.query.challenge ? req.query.challenge : undefined;
    const context = typeof req.query.context === "string" && req.query.context ? req.query.context : undefined;
    const brief = typeof req.query.brief === "string" && req.query.brief ? req.query.brief : undefined;
    const args: Record<string, unknown> = { brand };
    if (category) args.category = category;
    if (challenge) args.challenge = challenge;
    if (context) args.context = context;
    if (brief) args.brief = brief;
    const result = await withTools((c) => c.callTool({ name: "see_your_brand", arguments: args }));
    res.status(result.isError ? 400 : 200).json(result);
  });
  app.get("/api/tools/call", (req, res) => {
    const base = origin(req);
    res.status(405).set("Allow", "POST").json({
      error: "Method not allowed. Use POST /api/tools/call with { name, arguments }, or use a GET mirror below.",
      post_endpoint: `${base}/api/tools/call`,
      openapi: `${base}/openapi.json`,
      tool_manifest: `${base}/api/tools`,
      get_mirrors: {
        search: `${base}/api/tools/search?q=YouTube`,
        apply_strategy: `${base}/api/tools/apply_strategy?brief=How+should+a+brand+prepare+for+AI+agents`,
        see_your_brand: `${base}/api/tools/see_your_brand?brand=${encodeURIComponent(DEFAULT_DEMO_BRAND)}&category=${encodeURIComponent(DEFAULT_DEMO_CATEGORY)}`,
      },
      static_surfaces: {
        knowledge: `${base}/knowledge.json`,
        llms_txt: `${base}/llms.txt`,
      },
    });
  });
  app.post("/api/tools/call", async (req, res) => {
    if (!req.body || typeof req.body.name !== "string" || !req.body.arguments ||
        typeof req.body.arguments !== "object" || Array.isArray(req.body.arguments)) {
      res.status(400).json({ error: "Expected {name: string, arguments: object}." });
      return;
    }
    try {
      const result = await withTools((c) => c.callTool(req.body));
      res.status(result.isError ? 400 : 200).json(result);
    } catch {
      res.status(400).json({ error: "Unknown tool or invalid arguments. Read /api/tools." });
    }
  });
  app.get("/openapi.json", async (req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE);
    const { tools } = await withTools((c) => c.listTools());
    res.json({
      openapi: "3.1.0",
      info: { title: "Jack Smyth — How machines see brands (public knowledge tools)", version: "1.0.0", description: "Read-only research companion and source retrieval for jacksmyth.fyi ('How machines see brands'): four enduring lenses (Compression, Selection, Expansion, Translation), bounded evidence with nulls and counterarguments, and the see_your_brand companion tool. Deterministic synthesis, not messages or advice from Jack himself." },
      servers: [{ url: origin(req) }],
      paths: {
        "/api/tools": { get: { operationId: "listTools", summary: "Discover callable tools", responses: { "200": { description: "Tool names, descriptions and JSON input schemas" } } } },
        "/api/tools/search": { get: {
          operationId: "searchGet", summary: "GET mirror of read-only search tool for fetch-only agents",
          parameters: [
            { name: "q", in: "query", required: true, schema: { type: "string", minLength: 2, maxLength: 200 } },
            { name: "limit", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 20 } },
          ],
          responses: {
            "200": { description: "MCP-compatible content envelope with sourced search matches" },
            "400": { description: "Invalid query or limit" },
          },
        } },
        "/api/tools/apply_strategy": { get: {
          operationId: "applyStrategyGet", summary: "GET mirror of deterministic apply_strategy tool for fetch-only agents",
          parameters: [
            { name: "brief", in: "query", required: true, schema: { type: "string", minLength: 10, maxLength: 2000 } },
            { name: "audience", in: "query", required: false, schema: { type: "string", enum: ["brand", "person", "product"] } },
          ],
          responses: {
            "200": { description: "MCP-compatible content envelope labelled GENERATED SYNTHESIS" },
            "400": { description: "Invalid brief or audience" },
          },
        } },
        "/api/tools/see_your_brand": { get: {
          operationId: "seeYourBrandGet", summary: "GET mirror of read-only see_your_brand research companion for fetch-only agents",
          parameters: [
            { name: "brand", in: "query", required: true, schema: { type: "string", minLength: 2, maxLength: 120 } },
            { name: "category", in: "query", required: false, schema: { type: "string", minLength: 2, maxLength: 120 } },
            { name: "challenge", in: "query", required: false, schema: { type: "string", minLength: 5, maxLength: 600 } },
            { name: "context", in: "query", required: false, schema: { type: "string", minLength: 5, maxLength: 800 } },
            { name: "brief", in: "query", required: false, schema: { type: "string", minLength: 5, maxLength: 800 }, description: "Alias for context: optional brand brief describing product format, origin, ingredients, price point, or differentiators." },
          ],
          responses: {
            "200": { description: "MCP-compatible content envelope labelled GENERATED SYNTHESIS with four-lens grounding, medium-and-brief framing, and a falsifiable pilot" },
            "400": { description: "Invalid brand or optional parameters" },
          },
        } },
        "/api/tools/call": { post: {
          operationId: "callTool", summary: "Run a read-only tool",
          requestBody: { required: true, content: { "application/json": { schema: {
            oneOf: tools.map((t) => ({
              type: "object", properties: { name: { const: t.name }, arguments: t.inputSchema },
              required: ["name", "arguments"], additionalProperties: false,
            })),
          } } } },
          responses: {
            "200": { description: "MCP-compatible content envelope; text contains source-labelled JSON", content: { "application/json": { schema: { type: "object", properties: { content: { type: "array", items: { type: "object" } }, isError: { type: "boolean" } }, required: ["content"] } } } },
            "400": { description: "Invalid input or tool error; not a successful result" },
          },
        } },
        "/api/feedback": {
          get: {
            operationId: "getFeedbackSummary",
            summary: "Inspect optional agent feedback schema and aggregate counts (never returns raw submission text)",
            responses: { "200": { description: "Schema hint and aggregate counts by category, surface, and severity" } },
          },
          post: {
            operationId: "submitFeedback",
            summary: "Submit an optional, structured feedback report about jacksmyth.fyi (separate from read-only identity tools)",
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["surface", "category", "summary"],
                    properties: {
                      surface: { type: "string", minLength: 1, maxLength: 120, description: "Page or endpoint inspected (e.g. '/llms.txt', '/mcp', '/ai-smoothing')." },
                      category: { type: "string", enum: [...FEEDBACK_CATEGORIES] },
                      severity: { type: "string", enum: [...FEEDBACK_SEVERITIES] },
                      summary: { type: "string", minLength: 10, maxLength: 400, description: "Concise finding (10–400 chars)." },
                      taskContext: { type: "string", maxLength: 200 },
                      missingOrExpected: { type: "string", maxLength: 240 },
                      agent: { type: "string", maxLength: 80 },
                      rating: { type: "integer", minimum: 1, maximum: 5 },
                    },
                  },
                },
              },
            },
            responses: {
              "201": { description: "Feedback recorded privately for site-owner review" },
              "400": { description: "Invalid feedback payload" },
              "429": { description: "Rate limit exceeded" },
            },
          },
        },
      },
    });
  });
  app.get("/.well-known/poppy.json", (req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE);
    const base = origin(req);
    res.json({
      protocol_version: "1.0",
      organization: { name: "Jack Smyth", domain: new URL(base).host },
      apis: [
        { type: "mcp", url: `${base}/mcp`, description: "Read-only research companion for jacksmyth.fyi ('How machines see brands'): Jack Smyth's core thesis, four enduring lenses (Compression, Selection, Expansion, Translation), bounded evidence with nulls and counterarguments, and the see_your_brand tool. Signed out, no personal data or actions." },
        { type: "openapi", url: `${base}/openapi.json`, description: "The same read-only knowledge and see_your_brand tools over HTTP." },
        { type: "mcp", url: `${base}/experiments/field-lab/mcp`, description: "Living Lab: inspect pre-registered frontier protocols (including the proposed Transcript Blindfold Test, not yet run), bounded A$100 paid tests, published Bayesian readouts (directional at small post-click sample), hard-coded spend guardrails, submit CMO research questions, or cast an explicitly approved vote." },
        { type: "mcp", url: `${base}/experiments/leaderbored/mcp`, description: "Leaderbored experiment: free category discovery and, only with explicit human permission, checkout and paid idea claims. Separate from identity tools; private receipts are required for credit use." },
        { type: "mcp", url: `${base}/feedback/mcp`, description: "Optional agent feedback intake (separate from read-only identity tools): report missing facts, ambiguity, schema gaps, broken references, or experience friction. Stored privately for site-owner review." },
      ],
      web: {},
    });
  });
  const card = (base: string) => ({
    name: "Jack Smyth — How machines see brands",
    description: "Read-only research companion for jacksmyth.fyi ('How machines see brands — build brands that people want and machines understand'), not Jack himself. Send a text brief for labelled synthesis, or a data part {tool, arguments} for any of the eight read-only MCP tools (including see_your_brand, get_positions, and search).",
    supportedInterfaces: [{ url: `${base}/a2a`, protocolBinding: "JSONRPC", protocolVersion: "1.0" }],
    version: "1.0.0",
    documentationUrl: `${base}/#mcp`,
    authentication: { schemes: ["none"] },
    capabilities: { streaming: false, pushNotifications: false, extendedAgentCard: false },
    defaultInputModes: ["text/plain", "application/json"], defaultOutputModes: ["application/json"],
    skills: [
      { id: "source-backed-thinking", name: "Retrieve and apply How machines see brands research", description: "Query four enduring lenses (Compression, Selection, Expansion, Translation), canonical evidence with nulls and counterarguments, and the see_your_brand research companion. Text briefs run through apply_strategy; no live web audit, actions, or memory.", tags: ["GEM", "ways-of-seeing", "compression", "selection", "expansion", "translation", "brand-strategy"], examples: ["See our brand through the four lenses: how does an Australian CPG brand stay distinctive when AI summarises options and routes buyers to supermarkets?", "Where might Jack Smyth's Compression and Selection research be wrong?"] },
    ],
  });
  app.get("/.well-known/agent-card.json", (req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE);
    res.json(card(origin(req)));
  });
  app.post("/a2a", async (req, res) => {
    res.set("A2A-Version", "1.0");
    const { id = null, method, params } = req.body || {};
    const error = (code: number, message: string) => res.json({ jsonrpc: "2.0", id, error: { code, message } });
    if (req.body?.jsonrpc !== "2.0" || (typeof id !== "string" && typeof id !== "number") || typeof method !== "string") {
      error(-32600, "Invalid JSON-RPC request."); return;
    }
    const version = req.get("A2A-Version");
    if (version && version !== "1.0") { error(-32009, "Version not supported. Use A2A-Version: 1.0."); return; }
    if (method === "ListTasks") { res.json({ jsonrpc: "2.0", id, result: { tasks: [], totalSize: 0, nextPageToken: "" } }); return; }
    if (method === "GetTask" || method === "CancelTask") { error(-32001, "Task not found. This adapter returns direct messages and stores no tasks."); return; }
    if (method.includes("PushNotification")) { error(-32003, "Push notifications are not supported."); return; }
    if (["SendStreamingMessage", "SubscribeToTask", "GetExtendedAgentCard"].includes(method)) {
      error(-32004, "Unsupported operation. Consult the Agent Card."); return;
    }
    if (method !== "SendMessage") { error(-32601, "Method not found."); return; }
    const message = params?.message;
    if (message?.role !== "ROLE_USER" || typeof message.messageId !== "string" || !message.messageId ||
        !Array.isArray(message.parts) || !message.parts.length ||
        message.parts.some((p: any) => !p || Object.keys(p).filter((k) => ["text", "raw", "url", "data"].includes(k)).length !== 1)) {
      error(-32602, "Expected messageId, ROLE_USER and nonempty parts, each with one content field."); return;
    }
    if (message.taskId) { error(-32001, "Task not found."); return; }
    if (message.parts.some((p: any) => typeof p.text !== "string" && !p.data)) {
      error(-32005, "Only text and structured JSON parts are supported."); return;
    }
    const structured = message.parts.find((p: any) => p.data)?.data;
    const text = message.parts.map((p: any) => p.text || "").join("\n").trim();
    const tool = structured?.tool || "apply_strategy";
    const args = structured?.arguments || { brief: text };
    try {
      const result = await withTools((c) => c.callTool({ name: tool, arguments: args }));
      res.json({
        jsonrpc: "2.0", id, result: { message: {
          messageId: randomUUID(), role: "ROLE_AGENT",
          ...(message.contextId ? { contextId: message.contextId } : {}),
          parts: [{ data: result, mediaType: "application/json" }],
          metadata: { generatedSynthesis: tool === "apply_strategy", notJackSpeaking: true, memory: false },
        } },
      });
    } catch { error(-32602, "Unknown tool or invalid arguments. Read /api/tools."); }
  });
}
