import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
const CHROME_CANDIDATES = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
];
export function resolveChromeBin() {
  if (process.env.CHROME) return process.env.CHROME;
  for (const candidate of CHROME_CANDIDATES) {
    if (existsSync(candidate)) return candidate;
  }
  return "chromium";
}
const CHROME_BIN = resolveChromeBin();
export const wait = ms => new Promise(r => setTimeout(r, ms));

async function getFreePort() {
  const srv = createServer();
  await new Promise((resolve, reject) => {
    srv.once("error", reject);
    srv.listen(0, "127.0.0.1", resolve);
  });
  const { port } = srv.address();
  await new Promise(resolve => srv.close(resolve));
  return port;
}

export async function launchChromeCdp({ extraArgs = [], label = "browser", timeoutMs = 25000 } = {}) {
  const port = await getFreePort();
  const profile = await mkdtemp(join(tmpdir(), `jack-${label}-`));
  const args = [
    "--headless=new",
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--disable-background-networking",
    "--disable-sync",
    "--metrics-recording-only",
    "--mute-audio",
    "--remote-debugging-address=127.0.0.1",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    ...extraArgs,
    "about:blank",
  ];
  const chrome = spawn(CHROME_BIN, args, { stdio: ["ignore", "ignore", "pipe"] });
  let stderr = "";
  chrome.stderr?.on("data", chunk => {
    stderr = (stderr + chunk.toString()).slice(-4000);
  });
  let exited = false;
  let exitInfo = "";
  chrome.once("exit", (code, signal) => {
    exited = true;
    exitInfo = `code=${code} signal=${signal}`;
  });
  chrome.once("error", err => {
    exited = true;
    exitInfo = `spawn-error=${err.message}`;
  });

  const cleanup = async () => {
    if (!exited) {
      chrome.kill("SIGTERM");
      const deadline = Date.now() + 1000;
      while (!exited && Date.now() < deadline) await wait(50);
      if (!exited) chrome.kill("SIGKILL");
    }
    await rm(profile, { recursive: true, force: true }).catch(() => {});
  };

  try {
    let tabs;
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline && !exited) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(1000) });
        if (res.ok) {
          const list = await res.json();
          if (Array.isArray(list) && list.some(t => t.type === "page" && t.webSocketDebuggerUrl)) {
            tabs = list;
            break;
          }
        }
      } catch {}
      await wait(150);
    }
    const tab = tabs?.find(t => t.type === "page" && t.url === "about:blank") || tabs?.find(t => t.type === "page");
    if (!tab) {
      const tail = stderr.trim().slice(-1500);
      throw new Error(
        `Chromium CDP not ready (bin=${CHROME_BIN}, port=${port}, exited=${exited}${exitInfo ? ` ${exitInfo}` : ""})` +
          (tail ? `\nChrome stderr:\n${tail}` : ""),
      );
    }
    return { chrome, profile, port, tabs, tab, cleanup };
  } catch (err) {
    await cleanup();
    throw err;
  }
}

export async function browser() {
  const { tab, cleanup } = await launchChromeCdp({
    label: "experiment-browser",
    extraArgs: ["--enable-experimental-web-platform-features", "--enable-features=WebMCPTesting"],
  });
  let socket, seq = 0, interceptor;
  const pending = new Map(), errors = [], securityErrors = [];
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq;
    const timer = setTimeout(() => { pending.delete(id); reject(Error("CDP timeout: " + method)); }, 30000);
    pending.set(id, { resolve: r => { clearTimeout(timer); resolve(r); }, reject: r => { clearTimeout(timer); reject(r); } });
    socket.send(JSON.stringify({ id, method, params }));
  });
  try {
    socket = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise(r => socket.addEventListener("open", r, { once: true }));
    socket.addEventListener("message", async ev => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(m.error) : p.resolve(m.result); }
      if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.text);
      if (m.method === "Log.entryAdded" && m.params.entry.source === "security" && m.params.entry.level === "error") securityErrors.push(m.params.entry.text);
      if (m.method === "Fetch.requestPaused") {
        try {
          const reply = interceptor ? await interceptor(m.params.request) : null;
          if (reply) {
            await command("Fetch.fulfillRequest", { requestId: m.params.requestId, responseCode: reply.status || 200, responseHeaders: [{ name: "Content-Type", value: "application/json" }], body: Buffer.from(JSON.stringify(reply.body)).toString("base64") });
          } else await command("Fetch.continueRequest", { requestId: m.params.requestId });
        } catch { errors.push("Test network-interception handler failed"); }
      }
    });
    await command("Runtime.enable"); await command("Page.enable"); await command("Log.enable");
    const evaluate = async expression => {
      const r = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, userGesture: true });
      if (r.exceptionDetails) throw Error("Browser evaluation failed: " + r.exceptionDetails.text);
      return r.result.value;
    };
    const until = async (expression, timeout = 15000) => {
      const start = Date.now();
      while (Date.now() - start < timeout) { if (await evaluate(expression)) return; await wait(100); }
      throw Error("Browser condition timed out");
    };
    return {
      command, evaluate, until, errors, securityErrors,
      async navigate(url, width = 1280) {
        await command("Emulation.setDeviceMetricsOverride", { width, height: 950, deviceScaleFactor: 1, mobile: false });
        const result = await command("Page.navigate", { url });
        if (result.errorText) throw Error(result.errorText);
        await until("document.readyState === 'complete'"); await evaluate("document.fonts.ready.then(()=>true)");
      },
      async screenshot(path) { const r = await command("Page.captureScreenshot", { format: "png" }); await writeFile(path, Buffer.from(r.data, "base64")); },
      async intercept(fn) { interceptor = fn; await command("Fetch.enable", { patterns: [{ urlPattern: "*/api/experiments/*", requestStage: "Request" }] }); },
      async close() { socket.close(); await cleanup(); },
    };
  } catch (error) { socket?.close(); await cleanup(); throw error; }
}
