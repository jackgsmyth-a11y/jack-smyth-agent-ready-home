import type express from "express";
import { page } from "./site.js";
import { recordServerCampaignLanding } from "./telemetry.js";

const PUBLIC_CACHE = "public, max-age=300, stale-while-revalidate=3600";

export interface EssaySpec {
  /** Route path starting with "/", e.g. "/ai-smoothing" */
  path: string;
  /** Document <title>, e.g. "The AI Smoothing Test · Jack Smyth" */
  title: string;
  /** Meta description (plain English, <= 180 chars) */
  description: string;
  /** Concise data-agent-spec summary for AGENT lens */
  agentSpec: string;
  /** Canonical Markdown renderer for /<slug>.md and Accept: text/markdown */
  markdown: (base: string) => string;
  /** Inner <article> HTML (without wrapper <style> or <article> tag) */
  bodyHtml: string;
}

const registeredPaths = new Set<string>();
const registeredSpecs: EssaySpec[] = [];

export function registeredEssayPaths(): string[] {
  return [...registeredPaths];
}

export function registeredEssays(): readonly EssaySpec[] {
  return registeredSpecs;
}

function renderEssayMarkdown(spec: EssaySpec, base: string): string {
  const body = spec.markdown(base).trimEnd();
  const crumb = `← [All pages](${base}/llms.txt) · [All research](${base}/agents.md)\n\n`;
  const siblings = registeredSpecs.filter((other) => other.path !== spec.path);
  const related = [
    "",
    "---",
    "",
    "## Related Markdown",
    ...siblings.map((other) => `- [${other.title.replace(/ · Jack Smyth$/, "")}](${base}${other.path}.md)`),
    `- [Full site bundle (llms-full.txt)](${base}/llms-full.txt)`,
  ].join("\n");
  return `${crumb}${body}${related}\n`;
}

export function essayStyles(nonce: string): string {
  return `<style nonce="${nonce}">
.essay{max-width:760px;margin:0 auto;padding:28px 0 88px}
body[data-lens=agent] .essay{padding-top:16px}
.essay-crumb{margin:0 0 14px;font:500 var(--text-sm) var(--mono);color:var(--mut)}
.essay-crumb a{display:inline-block;padding:4px 0;color:var(--mut);text-decoration:none;border-bottom:1px solid transparent}
.essay-crumb a:hover{color:var(--fg);border-bottom-color:var(--fg)}
.essay h1{font-family:var(--display);font-size:clamp(2.2rem,5vw,3.3rem);line-height:1.06;letter-spacing:-.04em;margin:0 0 16px;color:var(--fg)}
.essay-lead{font-size:clamp(1.1rem,2vw,1.3rem);line-height:1.5;color:var(--body-ink);margin:0 0 28px;max-width:60ch}
.essay-meta{display:flex;flex-wrap:wrap;gap:6px 20px;padding:12px 0;border-top:1.5px solid var(--fg);border-bottom:1px solid var(--line);margin-bottom:36px;font:500 var(--text-sm) var(--mono);color:var(--mut)}
.essay-meta a{display:inline-block;padding:4px 0;color:var(--fg);text-decoration:none;border-bottom:1px solid var(--line)}
@media (max-width:640px){.essay{padding:18px 0 64px}.essay-crumb{margin-bottom:12px}}
.essay-meta a:hover{border-bottom-color:var(--vermilion)}
.essay p{font-size:1.06rem;line-height:1.72;color:var(--body-ink);margin:0 0 20px}
.essay p strong{color:var(--fg)}
.essay p.punch{font-family:var(--display);font-size:1.24rem;font-weight:600;line-height:1.38;letter-spacing:-.02em;color:var(--fg);margin:28px 0;padding-left:16px;border-left:3px solid var(--vermilion-plate)}
.essay h2{font-family:var(--display);font-size:clamp(1.5rem,3vw,2rem);line-height:1.15;letter-spacing:-.03em;margin:56px 0 18px;padding-top:24px;border-top:1.5px solid var(--fg);color:var(--fg)}
.essay ul,.essay ol{margin:0 0 24px;padding-left:20px;list-style:disc}
.essay ol{list-style:decimal}
.essay li{font-size:1.03rem;line-height:1.65;color:var(--body-ink);margin-bottom:10px}
.essay li strong{color:var(--fg)}
.essay-callout{border-left:4px solid var(--vermilion-plate);background:var(--plate);padding:18px 22px;border-radius:0 2px 2px 0;margin:28px 0}
.essay-callout p{margin:0;font-size:1.05rem;line-height:1.6;color:var(--fg)}
.essay-fig{margin:34px 0 38px;border:1px solid var(--line);border-radius:2px;overflow:hidden;background:var(--surface)}
.essay-fig img{display:block;width:100%;height:auto}
.essay-fig figcaption{padding:12px 18px;border-top:1px solid var(--line);font:400 var(--text-sm)/1.5 var(--mono);color:var(--mut);background:var(--plate)}
.essay-method{margin-top:48px;border-top:1px solid var(--line);padding-top:12px}
.essay-method details{border:1px solid var(--line);border-radius:2px;padding:12px 18px;background:var(--plate)}
.essay-method summary{font:600 var(--text-sm) var(--mono);color:var(--fg);padding:4px 0;cursor:pointer}
.essay-method ul{margin-top:12px;margin-bottom:4px}
.essay-method li{font-size:var(--text-sm);color:var(--mut);line-height:1.55}
.essay-foot-cta{margin-top:48px;padding:24px;border:1px solid var(--fg);border-left:4px solid var(--cobalt);border-radius:2px;background:var(--surface);display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap}
.essay-foot-cta p{margin:0;font-size:var(--text-body);color:var(--body-ink);max-width:48ch}
.essay-foot-cta strong{color:var(--fg)}
</style>`;
}

function escapeAttr(s: string): string {
  return s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function registerEssay(
  app: express.Express,
  origin: (req: express.Request) => string,
  spec: EssaySpec,
) {
  const mdPath = `${spec.path}.md`;
  registeredPaths.add(spec.path);
  if (!registeredSpecs.some((s) => s.path === spec.path)) {
    registeredSpecs.push(spec);
  }

  app.get(mdPath, (req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE);
    res.type("text/markdown; charset=utf-8").send(renderEssayMarkdown(spec, origin(req)));
  });

  app.get(spec.path, (req, res) => {
    res.vary("Accept");
    res.set("Cache-Control", PUBLIC_CACHE);
    res.set("Link", `<${mdPath}>; rel="alternate"; type="text/markdown"`);
    if ((req.headers.accept || "").includes("text/markdown")) {
      res.type("text/markdown; charset=utf-8").send(renderEssayMarkdown(spec, origin(req)));
      return;
    }
    recordServerCampaignLanding(req);
    const nonce = res.locals.nonce;
    const body = `${essayStyles(nonce)}\n<article class="essay" data-agent-spec="${escapeAttr(spec.agentSpec)}">\n<div class="essay-crumb"><a href="/#research">← All research</a></div>\n${spec.bodyHtml}\n</article>`;
    res.type("html").send(
      page(
        origin(req),
        {
          path: spec.path,
          title: spec.title,
          description: spec.description,
          body,
          agentSpec: spec.agentSpec,
          agentHref: mdPath,
          agentLinkLabel: `Inspect ${mdPath} ↗`,
        },
        nonce,
      ),
    );
  });
}
