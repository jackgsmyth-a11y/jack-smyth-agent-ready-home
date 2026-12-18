import type { Express } from "express";
import { randomUUID } from "node:crypto";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { buildServer } from "./mcp.js";
import { DEFAULT_DEMO_BRAND, DEFAULT_DEMO_CATEGORY } from "./demo-config.js";
import { STANDALONE_TOOLS } from "./standalone-tools.js";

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
  { protocol: "MCP", scope: "Stateless Streamable HTTP; 10 read-only tools (identity, empirical studies, see_your_brand, and federated tool directory)", endpoint: "/mcp", status: "implemented" },
  { protocol: "WebMCP", scope: "Feature-detected imperative browser tools (document.modelContext.registerTool) on / and /making including switch_site_side", endpoint: "/", status: "experimental-browser-dependent" },
  { protocol: "Poppy 1.0", scope: "Signed-out discovery federating jacksmyth.fyi/mcp with all five standalone experiment MCP servers", endpoint: "/.well-known/poppy.json", status: "implemented" },
  { protocol: "OpenAPI 3.1 / HTTP", scope: "List and call the same read-only MCP tools over HTTP JSON", endpoint: "/openapi.json", status: "implemented" },
  { protocol: "A2A 1.0", scope: "JSON-RPC message-only adapter for research retrieval and synthesis", endpoint: "/.well-known/agent-card.json", status: "implemented-limited-scope" },
  { protocol: "HTML / Markdown / JSON-LD", scope: "Two-sided HTML (/ and /making), Accept: text/markdown negotiation, llms.txt, llms-full.txt, canonical JSON, Schema.org @graph", endpoint: "/llms.txt", status: "implemented" },
];

const PUBLIC_CACHE = "public, max-age=300, stale-while-revalidate=86400";

export function registerProtocols(app: Express, origin: (req: any) => string) {
  app.get("/protocols.json", (_req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE);
    res.json({ protocols: PROTOCOL_MATRIX });
  });
  app.get("/api/tools", async (_req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE);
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
    const args: Record<string, unknown> = { brand };
    for (const k of ["category", "challenge", "context", "brief"] as const) {
      if (typeof req.query[k] === "string" && req.query[k]) args[k] = req.query[k];
    }
    const result = await withTools((c) => c.callTool({ name: "see_your_brand", arguments: args }));
    res.status(result.isError ? 400 : 200).json(result);
  });
  app.get("/api/tools/call", (req, res) => {
    const base = origin(req);
    res.status(405).set("Allow", "POST").json({
      error: "Method not allowed. Use POST /api/tools/call with { name, arguments }, or use a GET mirror.",
      post_endpoint: `${base}/api/tools/call`,
      openapi: `${base}/openapi.json`,
      tool_manifest: `${base}/api/tools`,
      get_mirrors: {
        search: `${base}/api/tools/search?q=multimodal`,
        apply_strategy: `${base}/api/tools/apply_strategy?brief=How+should+a+brand+prepare+for+AI+agents`,
        see_your_brand: `${base}/api/tools/see_your_brand?brand=${encodeURIComponent(DEFAULT_DEMO_BRAND)}&category=${encodeURIComponent(DEFAULT_DEMO_CATEGORY)}`,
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
      info: {
        title: "Jack Smyth — Ways of Seeing & Ways of Making (Public Knowledge & Multimodal Branding MCP)",
        version: "2.0.0",
        description: "Read-only research authority, empirical studies, and federated directory to five standalone working tools.",
      },
      servers: [{ url: origin(req) }],
      paths: {
        "/api/tools": { get: { operationId: "listTools", summary: "Discover callable tools", responses: { "200": { description: "Tool manifest" } } } },
        "/api/tools/search": {
          get: {
            operationId: "searchGet",
            summary: "GET mirror of read-only search tool",
            parameters: [
              { name: "q", in: "query", required: true, schema: { type: "string", minLength: 2, maxLength: 200 } },
              { name: "limit", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 20 } },
            ],
            responses: { "200": { description: "Sourced search matches" }, "400": { description: "Invalid query" } },
          },
        },
        "/api/tools/call": {
          post: {
            operationId: "callTool",
            summary: "Run any read-only MCP tool",
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    oneOf: tools.map((t) => ({
                      type: "object",
                      properties: { name: { const: t.name }, arguments: t.inputSchema },
                      required: ["name", "arguments"],
                      additionalProperties: false,
                    })),
                  },
                },
              },
            },
            responses: { "200": { description: "MCP-compatible content envelope" }, "400": { description: "Invalid input" } },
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
        { type: "mcp", url: `${base}/mcp`, description: "Read-only multimodal branding research, empirical evidence ladder, full studies, and federated tool directory." },
        { type: "openapi", url: `${base}/openapi.json`, description: "HTTP OpenAPI 3.1 mirror of all read-only tools." },
        ...STANDALONE_TOOLS.map((t) => ({
          type: "mcp",
          url: t.mcpUrl,
          description: `${t.name} (${t.lensLabel}): ${t.tagline} [auth: ${t.mcpAuth}]`,
        })),
      ],
      web: { seeing: `${base}/`, making: `${base}/making` },
    });
  });
  app.get("/.well-known/agent-card.json", (req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE);
    const base = origin(req);
    res.json({
      name: "Jack Smyth — Multimodal Branding & Ways of Seeing",
      description: "Read-only research authority and federated tool directory (not Jack himself). Query empirical brand-and-AI studies, four Ways of Seeing, or route to standalone working tools.",
      supportedInterfaces: [{ url: `${base}/a2a`, protocolBinding: "JSONRPC", protocolVersion: "1.0" }],
      version: "2.0.0",
      documentationUrl: `${base}/llms.txt`,
      authentication: { schemes: ["none"] },
      capabilities: { streaming: false, pushNotifications: false, extendedAgentCard: false },
      defaultInputModes: ["text/plain", "application/json"],
      defaultOutputModes: ["application/json"],
      skills: [
        {
          id: "multimodal-branding-research",
          name: "Retrieve empirical multimodal branding research & tool directory",
          description: "Query Compression, Parallels, Affinity, and Expression evidence, full empirical studies, see_your_brand synthesis, or standalone tool endpoints.",
          tags: ["multimodal-branding", "GEM", "ways-of-seeing", "ai-smoothing", "share-of-model", "agent-audit"],
          examples: ["What survives when AI summarises brand websites?", "Which standalone tool tests Australian AI customer service agents?"],
        },
      ],
    });
  });
  app.post("/a2a", async (req, res) => {
    res.set("A2A-Version", "1.0");
    const { id = null, method, params } = req.body || {};
    const error = (code: number, message: string) => res.json({ jsonrpc: "2.0", id, error: { code, message } });
    if (req.body?.jsonrpc !== "2.0" || (typeof id !== "string" && typeof id !== "number") || typeof method !== "string") {
      error(-32600, "Invalid JSON-RPC request."); return;
    }
    if (method !== "SendMessage") { error(-32601, "Method not found."); return; }
    const message = params?.message;
    if (message?.role !== "ROLE_USER" || typeof message.messageId !== "string" || !Array.isArray(message.parts) || !message.parts.length) {
      error(-32602, "Expected messageId, ROLE_USER and nonempty parts."); return;
    }
    const structured = message.parts.find((p: any) => p.data)?.data;
    const text = message.parts.map((p: any) => p.text || "").join("\n").trim();
    const tool = structured?.tool || "apply_strategy";
    const args = structured?.arguments || { brief: text };
    try {
      const result = await withTools((c) => c.callTool({ name: tool, arguments: args }));
      res.json({
        jsonrpc: "2.0", id, result: {
          message: {
            messageId: randomUUID(),
            role: "ROLE_AGENT",
            parts: [{ data: result, mediaType: "application/json" }],
            metadata: { generatedSynthesis: tool === "apply_strategy", notJackSpeaking: true, memory: false },
          },
        },
      });
    } catch { error(-32602, "Unknown tool or invalid arguments. Read /api/tools."); }
  });
}
