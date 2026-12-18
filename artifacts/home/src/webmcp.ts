// Served as an external deferred script. Never emulate the native API or report a mock as
// browser support. Tool metadata and execution come from the real read-only MCP handlers,
// plus a page-native side switcher between Ways of Seeing (/) and Ways of Making (/making).
export const webmcpScript = `
(async () => {
  const api = document.modelContext || navigator.modelContext;
  document.documentElement.dataset.webmcp = api ? 'registering' : 'unavailable';
  if (!api || typeof api.registerTool !== 'function') return;
  try {
    const response = await fetch('/api/tools');
    if (!response.ok) throw new Error('Tool discovery failed');
    const { tools } = await response.json();
    for (const tool of tools) {
      await api.registerTool({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
        annotations: { readOnlyHint: true, consequentialHint: false, untrustedContentHint: true },
        execute: async (args, signal) => {
          const abortSignal = signal instanceof AbortSignal ? signal
            : signal && signal.signal instanceof AbortSignal ? signal.signal : undefined;
          const result = await fetch('/api/tools/call', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: tool.name, arguments: args || {} }),
            ...(abortSignal ? { signal: abortSignal } : {}),
          });
          return result.json();
        },
      });
    }
    await api.registerTool({
      name: 'switch_site_side',
      description: 'Navigate between the two sides of jacksmyth.fyi: "seeing" (Ways of Seeing editorial essay) and "making" (Ways of Making standalone tool guide).',
      inputSchema: {
        type: 'object',
        properties: { side: { type: 'string', enum: ['seeing', 'making'] } },
        required: ['side'],
      },
      annotations: { readOnlyHint: true, consequentialHint: false },
      execute: async ({ side }) => {
        const dest = side === 'making' ? '/making' : '/';
        if (location.pathname !== dest) location.assign(dest);
        return { navigated: dest, side };
      },
    });
    document.documentElement.dataset.webmcp = 'ready';
  } catch {
    document.documentElement.dataset.webmcp = 'error';
  }
})();
`;
