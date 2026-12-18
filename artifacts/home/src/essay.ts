import type express from "express";
import { page } from "./site.js";

const PUBLIC_CACHE = "public, max-age=300, stale-while-revalidate=86400";

export interface EssaySpec {
  path: string;
  title: string;
  description: string;
  agentSpec?: string;
  variant?: "study" | "inquiry";
  markdown: (base: string) => string;
  bodyHtml: string;
  renderBodyHtml?: (base: string) => string;
  articleClass?: string;
}

const registeredSpecs: EssaySpec[] = [];

export function registeredEssays(): readonly EssaySpec[] {
  return registeredSpecs;
}

function renderEssayMarkdown(spec: EssaySpec, base: string): string {
  const body = spec.markdown(base).trimEnd();
  const crumb = `← [Ways of Seeing](${base}/index.md) · [Ways of Making](${base}/making.md) · [llms.txt](${base}/llms.txt)\n\n`;
  const siblings = registeredSpecs.filter((other) => other.path !== spec.path);
  const related = [
    "",
    "---",
    "",
    "## Other empirical studies (Markdown)",
    ...siblings.map((other) => `- [${other.title.replace(/ · Jack Smyth$/, "")}](${base}${other.path}.md)`),
    `- [Complete evidence index](${base}/research.md)`,
    `- [Full site bundle (llms-full.txt)](${base}/llms-full.txt)`,
  ].join("\n");
  return `${crumb}${body}${related}\n`;
}

export function essayStyles(nonce: string): string {
  return `<style nonce="${nonce}">
.essay{max-width:740px;margin:0 auto;padding:28px 0 72px}
.essay .crumb{display:flex;flex-wrap:wrap;gap:6px 10px;margin-bottom:18px;font:500 0.8125rem var(--mono);color:var(--mut)}
.essay .crumb a{color:var(--fg);text-decoration:none;border-bottom:1px solid var(--line)}
.essay .crumb a:hover{border-bottom-color:var(--vermilion)}
.essay h1{font-family:var(--display);font-size:clamp(2.1rem,5vw,3.25rem);line-height:1.04;letter-spacing:-.04em;margin:0 0 16px;color:var(--fg)}
.essay-lead{font-size:clamp(1.08rem,2vw,1.26rem);line-height:1.52;color:var(--body-ink);margin:0 0 24px;max-width:60ch}
.essay-meta{display:flex;flex-wrap:wrap;gap:6px 18px;padding:12px 0;border-top:1.5px solid var(--fg);border-bottom:1px solid var(--line);margin-bottom:32px;font:500 0.8125rem var(--mono);color:var(--mut)}
.essay-meta a{color:var(--fg);text-decoration:none;border-bottom:1px solid var(--line)}
.essay-meta a:hover{border-bottom-color:var(--vermilion)}
.essay p{font-size:1.05rem;line-height:1.7;color:var(--body-ink);margin:0 0 18px}
.essay p strong{color:var(--fg)}
.essay p.punch{font-family:var(--display);font-size:1.22rem;font-weight:600;line-height:1.38;letter-spacing:-.02em;color:var(--fg);margin:26px 0;padding-left:16px;border-left:3px solid var(--vermilion-plate)}
.essay h2{font-family:var(--display);font-size:clamp(1.45rem,3vw,1.95rem);line-height:1.15;letter-spacing:-.03em;margin:48px 0 16px;padding-top:22px;border-top:1.5px solid var(--fg);color:var(--fg)}
.essay ul,.essay ol{margin:0 0 22px;padding-left:20px;list-style:disc}
.essay ol{list-style:decimal}
.essay li{font-size:1.02rem;line-height:1.64;color:var(--body-ink);margin-bottom:9px}
.essay li strong{color:var(--fg)}
.essay-callout{border-left:3px solid var(--vermilion-plate);background:var(--plate);padding:16px 20px;margin:24px 0}
.essay-callout p{margin:0;font-size:1.04rem;line-height:1.6;color:var(--fg)}
.essay-fig{margin:30px 0 34px;border:1px solid var(--line);background:var(--surface)}
.essay-fig img{display:block;width:100%;height:auto}
.essay-fig figcaption{padding:11px 16px;border-top:1px solid var(--line);font:400 0.8125rem/1.5 var(--mono);color:var(--mut);background:var(--plate)}
.essay-method{margin-top:44px;border-top:1px solid var(--line);padding-top:12px}
.essay-method details{border:1px solid var(--line);padding:12px 16px;background:var(--plate)}
.essay-method summary{font:600 0.8125rem var(--mono);color:var(--fg);padding:4px 0;cursor:pointer}
.essay-method ul{margin-top:12px;margin-bottom:4px}
.essay-method li{font-size:0.875rem;color:var(--mut);line-height:1.55}
.essay-foot-cta{display:none}
</style>`;
}

const STUDY_META: Record<
  string,
  { lensHref: string; lensLabel: string; toolHref: string; toolName: string; toolDesc: string }
> = {
  "/ai-smoothing": {
    lensHref: "/#compression",
    lensLabel: "I · Compression",
    toolHref: "/making#tool-smoothing",
    toolName: "The Brand Smoothing Test",
    toolDesc: "Compare 33 audited brands against 1,369 AI answers or test your own URL live.",
  },
  "/content-or-creator": {
    lensHref: "/#selection",
    lensLabel: "II · Selection",
    toolHref: "/making#tool-myna",
    toolName: "Myna",
    toolDesc: "Pull live Australian ad, search, and AI shopping receipts directly inside Claude, ChatGPT, or Gemini.",
  },
  "/back-2-brand": {
    lensHref: "/#translation",
    lensLabel: "IV · Translation",
    toolHref: "/making#tool-agent-audit",
    toolName: "Australian Agent Audit",
    toolDesc: "Watch 10 ABS-grounded Australian AI agents test 12 major brands live on agentaudit.com.au.",
  },
};

function tidyStudyHtml(rawHtml: string, path: string): string {
  // Scrub any legacy Living Lab / Research hub links so zero stale links leak into citation pages
  let html = rawHtml
    .replaceAll('href="/experiments/field-lab"', 'href="/making"')
    .replaceAll('href="/experiments/leaderbored"', 'href="/making"')
    .replaceAll('href="/experiments/facts-with-flair"', 'href="/making"')
    .replaceAll('href="/#mcp"', 'href="/making"')
    .replaceAll('href="/research"', 'href="/research.md"');

  // Remove old essay-foot-cta blocks cleanly and append our unified darkroom Doorway CTA
  html = html.replace(/<aside class="essay-foot-cta">[\s\S]*?<\/aside>/gi, "");

  const meta = STUDY_META[path];
  const doorway = meta
    ? `<a class="doorway doorway-to-making" href="${meta.toolHref}">
    <div>
      <span class="doorway-kicker">Try the live tool · Ways of Making</span>
      <strong>${meta.toolName}</strong>
      <span>${meta.toolDesc}</span>
    </div>
    <span class="doorway-arrow" aria-hidden="true">→</span>
  </a>`
    : "";

  return `${html}\n${doorway}`;
}

export function registerEssay(
  app: express.Express,
  origin: (req: express.Request) => string,
  spec: EssaySpec,
) {
  const mdPath = `${spec.path}.md`;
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
    res.set("Link", `<${mdPath}>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain"`);
    if ((req.headers.accept || "").includes("text/markdown")) {
      res.type("text/markdown; charset=utf-8").send(renderEssayMarkdown(spec, origin(req)));
      return;
    }
    const nonce = res.locals.nonce;
    const base = origin(req);
    const meta = STUDY_META[spec.path];
    const crumbHtml = meta
      ? `<nav class="crumb" aria-label="Breadcrumb"><a href="/">Ways of Seeing</a><span aria-hidden="true">/</span><a href="${meta.lensHref}">${meta.lensLabel}</a><span aria-hidden="true">/</span><a href="${mdPath}">Markdown</a></nav>`
      : `<nav class="crumb" aria-label="Breadcrumb"><a href="/">Ways of Seeing</a><span aria-hidden="true">/</span><a href="${mdPath}">Markdown</a></nav>`;
    const rawBody = spec.renderBodyHtml ? spec.renderBodyHtml(base) : spec.bodyHtml;
    const body = `${essayStyles(nonce)}\n<article class="essay">\n${crumbHtml}\n${tidyStudyHtml(rawBody, spec.path)}\n</article>`;
    res.type("html").send(
      page(
        base,
        {
          path: spec.path,
          side: "seeing",
          title: spec.title,
          description: spec.description,
          body,
          agentHref: mdPath,
          isStudy: true,
        },
        nonce,
      ),
    );
  });
}
