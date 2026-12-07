// Client-side zero-PII interaction & Core Web Vitals telemetry.
// Implements the modern-web-guidance `full-session-analytics` and `batch-analytics-events`
// patterns using `fetchLater()` with `activateAfter` batching and the recommended
// `visibilitychange` + `keepalive`/`sendBeacon` polyfill fallback.

export const telemetryScript = `(() => {
  // Minimal fetchLater() polyfill for browsers without native support (Firefox/Safari).
  globalThis.fetchLater ??= function fetchLater(url, init = {}) {
    let timeoutHandle;
    let activated = false;
    function sendNow() {
      if (!(init.signal && init.signal.aborted)) {
        if ('keepalive' in Request.prototype || init.method !== 'POST' || init.headers) {
          fetch(url, Object.assign({}, init, { keepalive: true })).catch(() => {});
          activated = true;
        } else {
          activated = navigator.sendBeacon(url, init.body);
        }
      }
      destroy();
    }
    function destroy() {
      document.removeEventListener('visibilitychange', sendNow);
      window.removeEventListener('pagehide', sendNow);
      clearTimeout(timeoutHandle);
    }
    if (document.visibilityState === 'hidden') {
      queueMicrotask(sendNow);
    } else {
      document.addEventListener('visibilitychange', sendNow);
      window.addEventListener('pagehide', sendNow);
      if (typeof init.activateAfter === 'number' && init.activateAfter >= 0) {
        timeoutHandle = setTimeout(sendNow, init.activateAfter);
      }
    }
    if (init.signal) init.signal.addEventListener('abort', destroy);
    return { get activated() { return activated; } };
  };

  const ENDPOINT = '/api/telemetry';
  const BATCH_WINDOW_MS = 5000;
  const MAX_QUEUE_SIZE = 40;
  const queue = [];
  let pendingResult = null;
  let pendingController = null;

  function sendImmediate(event) {
    try {
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ events: [event] }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Ignore network errors gracefully.
    }
  }

  function enqueue(type, detail) {
    if (pendingResult?.activated || queue.length >= MAX_QUEUE_SIZE) {
      pendingController = null;
      pendingResult = null;
      queue.length = 0;
    }
    queue.push({
      type,
      path: location.pathname,
      ts: Date.now(),
      ...(detail ? { detail } : {}),
    });
    if (pendingController) pendingController.abort();
    pendingController = new AbortController();
    try {
      pendingResult = globalThis.fetchLater(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ events: queue }),
        signal: pendingController.signal,
        activateAfter: BATCH_WINDOW_MS,
      });
    } catch {
      // Ignore quota errors gracefully.
    }
  }

  // 1. Page view + zero-PII UTM campaign/variant tag (no gclid, no cookies)
  const cleanTag = (v) => (v || '').toLowerCase().replace(/-/g, '_').replace(/[^a-z0-9_]/g, '').slice(0, 40);
  let variantKey = '';
  try {
    const params = new URLSearchParams(location.search);
    const camp = cleanTag(params.get('utm_campaign'));
    const content = cleanTag(params.get('utm_content'));
    variantKey = camp && content ? camp + ':' + content : (camp || content);
  } catch {}
  let refHost = '';
  try { if (document.referrer) refHost = new URL(document.referrer).hostname; } catch {}
  const pvDetail = {};
  if (refHost) pvDetail.refHost = refHost;
  if (variantKey) pvDetail.variant = variantKey;
  // Send page_view immediately on load so fast mobile in-app WebView bounces
  // (e.g. YouTube Mobile Demand Gen) are never lost inside a delayed batch window.
  sendImmediate({
    type: 'page_view',
    path: location.pathname,
    ts: Date.now(),
    ...(Object.keys(pvDetail).length ? { detail: pvDetail } : {}),
  });

  // 2. Lens switch (Human | Agent X-Ray)
  document.querySelectorAll('[data-lens-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      enqueue('lens_switch', { mode: btn.getAttribute('data-lens-btn') || 'human' });
    });
  });

  // 3. Key link & CTA clicks (experiments, outbound, MCP copy)
  document.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target.closest('a, button') : null;
    if (!target) return;
    if (target.hasAttribute('data-copy')) {
      enqueue('mcp_copy', { label: target.getAttribute('data-copy') || 'mcp' });
      return;
    }
    if (target.tagName === 'A') {
      const href = target.getAttribute('href') || '';
      if (href.startsWith('/experiments/')) {
        enqueue('experiment_click', { to: href.split('?')[0] });
      } else if (href.startsWith('https://')) {
        try { enqueue('outbound_click', { host: new URL(href).hostname }); } catch {}
      }
    }
  }, { passive: true });

  // 4. Scroll depth milestones (25 / 50 / 75 / 100%)
  const seenDepths = new Set();
  let scrollTick = false;
  window.addEventListener('scroll', () => {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(() => {
      scrollTick = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const pct = Math.min(100, Math.round((window.scrollY / max) * 100));
      for (const m of [25, 50, 75, 100]) {
        if (pct >= m && !seenDepths.has(m)) {
          seenDepths.add(m);
          if (variantKey) {
            // Send UTM scroll milestones immediately so mobile in-app WebView dismissals never drop them.
            sendImmediate({
              type: 'scroll_depth',
              path: location.pathname,
              ts: Date.now(),
              detail: { pct: m, variant: variantKey },
            });
          } else {
            enqueue('scroll_depth', { pct: m });
          }
        }
      }
    });
  }, { passive: true });

  // 5. Core Web Vitals (LCP, session-window CLS, interactionId-grouped INP, TTFB) finalized on page hide
  if ('PerformanceObserver' in window) {
    try {
      let lcp = 0;
      const lcpObs = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) lcp = Math.round(last.startTime);
      });
      lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });

      // Session-window CLS (max 5s window, 1s gap between shifts)
      let cls = 0;
      let sessionValue = 0;
      let sessionFirstTs = 0;
      let sessionPrevTs = 0;
      const clsObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.hadRecentInput) continue;
          const ts = entry.startTime;
          if (sessionValue > 0 && ts - sessionPrevTs < 1000 && ts - sessionFirstTs < 5000) {
            sessionValue += entry.value;
          } else {
            sessionValue = entry.value;
            sessionFirstTs = ts;
          }
          sessionPrevTs = ts;
          if (sessionValue > cls) cls = sessionValue;
        }
      });
      clsObs.observe({ type: 'layout-shift', buffered: true });

      // Interaction-grouped INP (group by interactionId, take p98 / worst interaction)
      const inpById = new Map();
      const inpObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const id = entry.interactionId;
          if (!id) continue;
          const prev = inpById.get(id) || 0;
          if (entry.duration > prev) inpById.set(id, Math.round(entry.duration));
        }
      });
      inpObs.observe({ type: 'event', durationThreshold: 40, buffered: true });

      let cwvSent = false;
      const finalizeCwv = () => {
        if (cwvSent) return;
        cwvSent = true;
        try { lcpObs.takeRecords(); lcpObs.disconnect(); } catch {}
        try { clsObs.takeRecords(); clsObs.disconnect(); } catch {}
        try { inpObs.takeRecords(); inpObs.disconnect(); } catch {}
        const nav = performance.getEntriesByType('navigation')[0];
        const ttfb = nav ? Math.round(nav.responseStart) : 0;
        const durations = Array.from(inpById.values()).sort((a, b) => a - b);
        const inp = durations.length
          ? durations[Math.min(durations.length - 1, Math.floor(durations.length * 0.98))]
          : 0;
        sendImmediate({
          type: 'cwv',
          path: location.pathname,
          ts: Date.now(),
          detail: {
            lcpMs: lcp,
            cls: Number(cls.toFixed(4)),
            inpMs: inp,
            ttfbMs: ttfb,
          },
        });
      };

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') finalizeCwv();
      });
      window.addEventListener('pagehide', finalizeCwv, { once: true });
    } catch {
      // Unsupported entry types in older browsers.
    }
  }
})();
`;
