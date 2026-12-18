import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const homeDir = fileURLToPath(new URL("../", import.meta.url));

const run = (command, args, cwd = root) =>
  new Promise((resolve, reject) => {
    const p = spawn(command, args, { cwd, stdio: "inherit" });
    p.once("error", reject);
    p.once("exit", (code) => (code === 0 ? resolve() : reject(Error(`${command} ${args.join(" ")} exited with ${code}`))));
  });

let server;
try {
  await run(process.execPath, [fileURLToPath(new URL("../node_modules/typescript/bin/tsc", import.meta.url)), "-p", "tsconfig.json", "--noEmit"], homeDir);
  await run(process.execPath, ["build.mjs"], homeDir);

  const probe = createServer();
  await new Promise((r) => probe.listen(0, "127.0.0.1", r));
  const port = probe.address().port;
  await new Promise((r) => probe.close(r));

  server = spawn(process.execPath, ["artifacts/home/dist/index.mjs"], {
    cwd: root,
    env: { ...process.env, NODE_ENV: "production", PORT: String(port) },
    stdio: "inherit",
  });
  let exited = false;
  server.once("exit", () => { exited = true; });
  const base = `http://127.0.0.1:${port}`;
  let ready = false;
  for (let i = 0; i < 80 && !exited; i++) {
    try { const r = await fetch(`${base}/api/healthz`); if (r.ok) { ready = true; break; } } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  if (!ready) throw Error("Test server did not become healthy");

  await run(process.execPath, ["artifacts/home/scripts/two-sides-test.mjs", base]);
  console.log("\nVerification passed cleanly.");
} catch (error) {
  console.error("Verification failed:", error.message);
  process.exitCode = 1;
} finally {
  server?.kill();
}
