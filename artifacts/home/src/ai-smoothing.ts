import type express from "express";
import { page } from "./site.js";

const PUBLIC_CACHE = "public, max-age=300, stale-while-revalidate=3600";

export function aiSmoothingMarkdown(base: string): string {
  return [
    "# The AI Smoothing Test",
    "",
    "> Brands spend millions sounding distinct. We tested 1,369 live AI answers across 10 categories to see what survives—and what gets sanded down into the same prose.",
    "",
    "- Author: Jack Smyth (Country Lead: Australia, The Brandtech Group)",
    `- Canonical URL: ${base}/ai-smoothing`,
    "- Date: 2026-12-03",
    "- Datasets: 1,369 unique raw Share of Model LLM responses (ChatGPT, Claude, Gemini, Perplexity; Aug–Dec 2026) paired with live editorial copy from 33 QA-verified brand websites across 10 categories (44 within-category competitor pairs), plus 14,256 structured Brand Perception attribute rows across 4 additional categories (Dairy Alternatives/Oatly, Pizza, Batteries, Plush Toys).",
    "",
    "## Premise",
    "A quiet worry has started doing the rounds in marketing teams: if everyone rewrites their website for AI—cleaner facts, flatter structure, neater schema—do we accidentally smooth our categories into grey sameness?",
    "",
    "Before worrying about whether marketers will smooth themselves over the next five years, we tested whether AI models are already smoothing brands today, regardless of how distinctly a brand writes on its own site.",
    "",
    "## 1. Two-thirds of brands sound more like their rival in AI than like themselves",
    "- Across all 44 competitor pairs (brand names and domains masked; 200x length-matched bootstrap), rivals share 52% more vocabulary in AI answers than on their own websites (1.52x, p = 0.0001), with 77% of pairs smoothed.",
    "- In 66% of pairs, an AI's description of a brand sits closer to its direct competitor than to the brand's own website (100% in Mixers, Beer, Batteries, Airlines, and Breakdown Cover).",
    "",
    "## 2. Three regimes: flattened, already flat, and sharpened",
    "- Brand-led consumer categories get flattened (1.42x more similar in AI, p = 0.0082): Mixers (3.7x), Beer (2.5x — 'calories' over-indexes 50x and 'carbs' 53x), Airlines (2.5x), Batteries (1.5x), and Australian Retail & Department Stores (1.4x, where blind brand-ID accuracy collapses from 73% on websites to 40% in AI).",
    "- Regulated utilities already smoothed themselves: UK Breakdown Cover competitors are 0.383 similar on their own homepages vs. 0.379 in AI, with blind brand-ID dropping to 33% (coin-flip chance across 3 brands).",
    "- Functional SaaS gets sharpened by AI: Design Tools (Canva, Figma, Affinity) become 50% more distinct in AI (0.178 web -> 0.090 AI) because LLMs ignore interchangeable mission wallpaper and anchor each tool to its hard job.",
    "",
    "## 3. The 72% extinction rule: AI strips out brand distinction—and keeps only buying-job shorthand",
    "- Across 33 brands, 72% of brands' top-15 most distinctive website words vanish completely (zero mentions) in AI answers.",
    "- Verified examples: Subaru (100% extinct — 'love' and 'promise' never appeared once in 100 auto AI answers); Myer (93% extinct — 'premium', 'chic', 'original' vanished, leaving only 'price'); Corona (87% extinct — 'awaits', 'balanced' died; 'beach', 'premier' survived); CeraVe (60% extinct — 'mve', 'unique' died; 'ceramides', 'barrier', 'hydrating' survived); Canva (47% extinct — 'empower', 'world', 'awards' died; 'templates', 'presentations', 'video' survived); Qantas (33% extinct — 'safety', 'exclusive', 'relax' died; 'baggage', 'priority', 'allowance' survived).",
    "- Engine split: Claude (0.248) and Perplexity (0.227) smooth competitors roughly twice as hard as Gemini (0.117), with ChatGPT (0.153) in the middle.",
    "",
    "## Commercial takeaway (GEM > GEO)",
    "1. Keep building human distinction — human memory is what puts your brand name into the prompt in the first place (see /back-2-brand).",
    "2. Tie your distinction to a concrete buying job or occasion — standalone brand flair gets edited out; buying-job shorthand survives.",
    "3. Seed that buying job where agents actually look — third-party reviews, editorial coverage, and credible creators (backed by paid Partnership Ads / Spark Ads where organic proof is thin).",
    "",
  ].join("\n");
}

function aiSmoothingBody(nonce: string): string {
  return `<style nonce="${nonce}">
.b2b-essay{max-width:760px;margin:0 auto;padding:48px 0 88px}
.b2b-essay h1{font-family:var(--display);font-size:clamp(2.2rem,5vw,3.3rem);line-height:1.06;letter-spacing:-.04em;margin:0 0 16px;color:var(--fg)}
.b2b-lead{font-size:clamp(1.1rem,2vw,1.3rem);line-height:1.5;color:var(--mut);margin:0 0 28px;max-width:60ch}
.b2b-meta{display:flex;flex-wrap:wrap;gap:10px 20px;padding:14px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);margin-bottom:36px;font:500 var(--text-sm) var(--mono);color:var(--mut)}
.b2b-meta a{color:var(--fg);text-decoration:none;border-bottom:1px solid var(--line)}
.b2b-meta a:hover{border-bottom-color:var(--fg)}
.b2b-essay p{font-size:1.06rem;line-height:1.7;color:var(--fg);margin:0 0 20px}
.b2b-essay p.punch{font-family:var(--display);font-size:1.22rem;font-weight:600;line-height:1.4;letter-spacing:-.02em;margin:26px 0}
.b2b-essay h2{font-family:var(--display);font-size:clamp(1.5rem,3vw,2rem);line-height:1.15;letter-spacing:-.03em;margin:56px 0 18px;padding-top:28px;border-top:1px solid var(--line);color:var(--fg)}
.b2b-essay ul,.b2b-essay ol{margin:0 0 24px;padding-left:20px;list-style:disc}
.b2b-essay ol{list-style:decimal}
.b2b-essay li{font-size:1.03rem;line-height:1.65;color:var(--fg);margin-bottom:10px}
.b2b-callout{border-left:4px solid var(--lemon);background:var(--surface-alt);padding:18px 22px;border-radius:0 12px 12px 0;margin:28px 0}
.b2b-callout p{margin:0;font-size:1.05rem;line-height:1.6}
.b2b-fig{margin:34px 0 38px;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--surface)}
.b2b-fig img{display:block;width:100%;height:auto}
.b2b-fig figcaption{padding:12px 18px;border-top:1px solid var(--line);font:400 var(--text-sm)/1.5 var(--mono);color:var(--mut);background:var(--surface-alt)}
.b2b-method{margin-top:48px;border-top:1px solid var(--line);padding-top:12px}
.b2b-method details{border:1px solid var(--line);border-radius:12px;padding:12px 18px;background:var(--surface-alt)}
.b2b-method summary{font:600 var(--text-sm) var(--mono);color:var(--fg);padding:4px 0}
.b2b-method ul{margin-top:12px;margin-bottom:4px}
.b2b-method li{font-size:var(--text-sm);color:var(--mut);line-height:1.55}
.b2b-foot-cta{margin-top:48px;padding:26px;border:1px solid var(--line);border-left:4px solid var(--b2);border-radius:14px;background:var(--card);display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap}
.b2b-foot-cta p{margin:0;font-size:var(--text-body);color:var(--mut);max-width:48ch}
.b2b-foot-cta strong{color:var(--fg)}
</style>
<article class="b2b-essay" data-agent-spec="ESSAY: The AI Smoothing Test · AUDITED DATASET: n=1,369 Share of Model LLM responses, n=33 brands, n=44 competitor pairs, 10 categories · MARKDOWN: /ai-smoothing.md">
  <h1>The AI Smoothing Test</h1>
  <p class="b2b-lead">Brands spend millions sounding distinct. We tested 1,369 live AI answers across 10 categories to see what survives—and what gets sanded down into the same prose.</p>
  <div class="b2b-meta">
    <span>Jack Smyth · Brandtech Field Lab</span>
    <span>December 2026</span>
    <a href="/ai-smoothing.md">Read as Markdown (.md)</a>
    <a href="/back-2-brand">Companion: Back 2 Brand →</a>
  </div>

  <p>A quiet worry has started doing the rounds in marketing teams.</p>
  <p>If everyone rewrites their website for AI—cleaner facts, flatter structure, neater schema—do we accidentally smooth our categories into grey sameness?</p>
  <p>It is a fair worry. It is also aimed at the wrong culprit.</p>
  <p>Before worrying about whether marketers will smooth themselves over the next five years, we asked a simpler question: <strong>are AI models already smoothing brands today, no matter how distinctly you write on your own site?</strong></p>
  <p>It grew out of my <a href="/experiments/facts-with-flair"><em>Facts with Flair</em></a> experiment and our <a href="/back-2-brand"><em>Back 2 Brand</em></a> audits. So we ran <strong>The AI Smoothing Test</strong>: <strong>1,369 live LLM answers</strong> from Share of Model (ChatGPT, Claude, Gemini, and Perplexity) across <strong>10 categories</strong>, <strong>33 major brands</strong>, and <strong>44 head-to-head competitor pairs</strong>. We masked every brand name, matched passage lengths, and measured how distinct rivals sound on their own websites versus how distinct those exact same rivals sound when an AI explains them to a buyer.</p>
  <p>What came back was not a simple “AI makes everyone sound the same” panic story.</p>
  <p class="punch">It was sharper—and far more uncomfortable.</p>

  <figure class="b2b-fig">
    <img src="/lab/ai-smoothing/exhibit_1_jacksmyth.png" alt="Dumbbell chart comparing matched-length lexical similarity between direct competitors on their own websites versus Share of Model LLM answers across 10 categories, alongside the 72% signature-word extinction stat." width="1260" height="720" loading="eager">
    <figcaption>Exhibit 1 · Brandtech Field Lab (n = 1,369 SoM LLM responses; 33 brands; 44 competitor pairs; 10 categories). Brand names masked; 200× length-matched bootstrap.</figcaption>
  </figure>

  <h2>1. Two-thirds of brands sound more like their rival in AI than like themselves</h2>
  <p>Across all 44 competitor pairs, rivals share <strong>52% more vocabulary</strong> in AI answers than on their own websites (<strong>p = 0.0001</strong>), with <strong>77% of pairs</strong> becoming more overlapping once an LLM summarises them.</p>
  <div class="b2b-callout">
    <p>In <strong>66% of pairs</strong>, an AI’s description of a brand sits closer to its direct competitor than to the brand’s own website. In <strong>Mixers, Beer, Batteries, Airlines, and Breakdown Cover</strong>, that number hits <strong>100%</strong>.</p>
  </div>
  <p>Read that again. When an AI introduces your brand to a shopper, it rarely borrows your voice. It translates you into the category average.</p>

  <h2>2. Three regimes: who gets flattened, who is already flat, and who gets sharpened</h2>
  <p>The average hides the real story. Split the 10 categories apart and three very different worlds show up.</p>
  <p><strong>Brand-led consumer categories get flattened (1.42× more similar in AI, p = 0.0082).</strong> Categories built on heritage, mood, and emotional distinction get fed into the LLM and come back as a spec sheet:</p>
  <ul>
    <li><strong>Mixers (Fever-Tree vs. Q Mixers):</strong> <strong>3.7×</strong> more similar in AI.</li>
    <li><strong>Beer (Corona vs. Modelo):</strong> <strong>2.5×</strong> more similar. <em>“La Playa Awaits”</em> and <em>“Official Beer of March Madness”</em> collapse into a nutrition label—<code>calories</code> shows up <strong>50×</strong> more often in AI answers than on the brands’ own sites; <code>carbs</code> shows up <strong>53×</strong> more often.</li>
    <li><strong>Airlines (Qantas, Virgin Australia, Singapore Airlines):</strong> <strong>2.5×</strong> more similar.</li>
    <li><strong>Batteries (Duracell, Energizer, Panasonic):</strong> <strong>1.5×</strong> more similar.</li>
    <li><strong>Australian Retail &amp; Department Stores (Myer, David Jones, Kmart, Target, Big W, THE ICONIC):</strong> <strong>1.4×</strong> more similar—and when we ran a blind brand-ID test stripping the names off matched passages, identification accuracy collapsed from <strong>73%</strong> on their own websites to <strong>40%</strong> in AI answers.</li>
  </ul>
  <p><strong>Regulated utilities already smoothed themselves.</strong> In <strong>UK Breakdown Cover</strong> (The AA, Green Flag, Start Rescue), competitors were already <strong>0.383</strong> similar on their own homepages—more identical than <em>any</em> other category before an AI even touched them. In AI answers they stayed right there (<strong>0.379</strong>), and blind brand identification dropped to <strong>33%</strong>—literally a coin flip across three brands. AI did not flatten them. Twenty years of compliance-approved homepage boilerplate did.</p>
  <p><strong>Functional SaaS actually gets <em>sharpened</em> by AI (50% more distinct).</strong> In <strong>Design Tools</strong> (Canva, Figma, Affinity), rivals sound <em>more</em> alike on their own websites (<strong>0.178</strong>) than in AI answers (<strong>0.090</strong>). Why? Because on their own sites, software brands all recite the same mission-statement wallpaper (<em>“empower everyone to design and collaborate”</em>). LLMs walk straight past the wallpaper and anchor each tool to its hard job: Canva = <em>templates and presentations</em>; Figma = <em>UI/UX and design systems</em>; Affinity = <em>one-time-purchase pro software</em>.</p>

  <h2>3. The 72% extinction rule: what dies, and what survives</h2>
  <p>To see <em>what</em> the models actually cut, we pulled each brand’s <strong>15 most distinctive website words</strong>—the signature language that separates it from its rivals—and checked how many survived into AI answers.</p>
  <p>Across 33 brands, <strong>72% of signature website words vanished completely.</strong> Zero mentions.</p>

  <figure class="b2b-fig">
    <img src="/lab/ai-smoothing/exhibit_2_jacksmyth.png" alt="Side-by-side table of verified signature website words that vanished versus survived in AI answers for Subaru, Myer, Corona, CeraVe, Canva, and Qantas, paired with a horizontal bar chart showing Claude and Perplexity smooth roughly twice as hard as Gemini." width="1260" height="620" loading="lazy">
    <figcaption>Exhibit 2 · Verified signature-word audit (top-15 distinctive website words per brand vs. brand-exclusive SoM LLM sentences) and matched-length competitor smoothing by AI engine.</figcaption>
  </figure>

  <ul>
    <li><strong>Subaru (100% extinct):</strong> Literally <code>love</code> and <code>promise</code>—the spine of the multi-hundred-million-dollar <em>Subaru Love Promise</em>—did not appear once in 100 automotive AI answers.</li>
    <li><strong>Myer (93% extinct):</strong> <code>premium</code>, <code>chic</code>, and <code>original</code> vanished. The only signature word that survived was <code>price</code>.</li>
    <li><strong>Corona (87% extinct):</strong> <code>awaits</code>, <code>balanced</code>, and <code>rules</code> vanished. <code>beach</code> and <code>premier</code> survived.</li>
    <li><strong>CeraVe (60% extinct):</strong> Proprietary jargon (<code>mve</code>) and generic claims (<code>unique</code>, <code>restore</code>) died. Third-party-validated proof (<code>ceramides</code>, <code>barrier</code>, <code>hydrating</code>) survived.</li>
    <li><strong>Canva (47% extinct):</strong> <code>empower</code>, <code>world</code>, and <code>awards</code> died. <code>templates</code>, <code>presentations</code>, and <code>video</code> survived.</li>
    <li><strong>Qantas (33% extinct):</strong> <code>safety</code>, <code>exclusive</code>, and <code>relax</code> died. <code>baggage</code>, <code>priority</code>, and <code>allowance</code> survived.</li>
  </ul>
  <p class="punch">AI does not erase brands. It strips out brand distinction—and keeps only buying-job shorthand.</p>
  <p>And not every model sands at the same grit. <strong>Claude (0.248)</strong> and <strong>Perplexity (0.227)</strong> smooth competitors roughly <strong>twice as hard</strong> as <strong>Gemini (0.117)</strong>, with <strong>ChatGPT (0.153)</strong> sitting in the middle.</p>

  <h2>So what do you actually do with this?</h2>
  <p>There is an obvious trap waiting right here, and half the GEO industry is already selling a ticket straight into it.</p>
  <p>If you see 72% of your brand language disappear and decide to rewrite your website into flat, factual, machine-readable prose, congratulations—you just turned your brand into <strong>UK Breakdown Cover</strong>. Indistinguishable before the AI even arrives.</p>
  <p>The real lesson sits inside <strong>Generative Engine Marketing (GEM)</strong>, not GEO checklists:</p>
  <ol>
    <li><strong>Keep building human distinction.</strong> As we showed in <a href="/back-2-brand"><em>Back 2 Brand</em></a>, human memory is what puts your brand name into the prompt in the first place. Stripping flair out of your brand to please a crawler is solving the wrong half of the equation.</li>
    <li><strong>Tie your distinction to a concrete buying job.</strong> Standalone brand flair—<em>Love Promise</em>, <em>premium &amp; chic</em>, <em>empower the world</em>—gets edited out by the model. Buying-job shorthand—<em>ceramides for skin barrier</em>, <em>templates for presentations</em>, <em>beach lager with lime</em>—survives.</li>
    <li><strong>Seed that buying job where agents actually look.</strong> Because two-thirds of brands sound closer to their rival in AI than to their own site, your homepage cannot break the category soup on its own. You need third-party reviews, editorial coverage, and credible creators repeating the job you own—and paid amplification (YouTube and Meta Partnership Ads, TikTok Spark Ads) where organic proof is thin.</li>
  </ol>
  <p class="punch">AI is not killing brand differentiation. It is ruthlessly editing out every line of brand strategy that only your agency ever believed in—and keeping only the jobs real buyers hire you to do.</p>

  <div class="b2b-method">
    <details>
      <summary>Methodology &amp; data transparency</summary>
      <ul>
        <li><strong>Corpus:</strong> 1,369 unique raw LLM responses collected via Share of Model (generic category prompts across ChatGPT, Claude, Gemini, and Perplexity, Aug–Dec 2026) paired with live editorial copy from 33 QA-verified brand websites across 10 categories (44 within-category competitor pairs). A further 14,256 structured Brand Perception rows across 4 additional categories (Dairy Alternatives/Oatly, Pizza, Batteries, Plush Toys) served as a convergent check.</li>
        <li><strong>Safeguards:</strong> (1) All brand names, sub-brand aliases, and domains masked prior to scoring so similarity measures positioning and language rather than brand strings; (2) brand-exclusive sentence extraction (sentences co-mentioning rivals excluded so shared comparisons cannot inflate AI similarity); (3) 200× length-matched bootstrap subsampling to eliminate document-length bias; (4) strict verbatim QA filter excluding bot-blocked or age-gated scrapes (e.g., Bud Light, Michelob Ultra).</li>
        <li><strong>Tests:</strong> Paired Wilcoxon signed-rank and 10,000-iteration paired permutation tests across all 44 pairs (matched vocabulary overlap: 1.52×, p = 0.0001; brand-led consumer lexical similarity: 1.42×, p = 0.0082).</li>
      </ul>
    </details>
  </div>

  <aside class="b2b-foot-cta">
    <p><strong>Curious how much of your brand’s vocabulary survives AI summarisation?</strong> Connect on LinkedIn or query this site’s read-only MCP endpoint at <code>/mcp</code>.</p>
    <a class="btn" href="https://linkedin.com/in/jtsmyth" rel="noopener">Connect on LinkedIn →</a>
  </aside>
</article>`;
}

export function registerAiSmoothing(app: express.Express, origin: (req: express.Request) => string) {
  app.get("/ai-smoothing.md", (req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE);
    res.type("text/markdown; charset=utf-8").send(aiSmoothingMarkdown(origin(req)));
  });

  app.get("/ai-smoothing", (req, res) => {
    res.vary("Accept");
    res.set("Cache-Control", PUBLIC_CACHE);
    res.set("Link", `</ai-smoothing.md>; rel="alternate"; type="text/markdown"`);
    if ((req.headers.accept || "").includes("text/markdown")) {
      res.type("text/markdown; charset=utf-8").send(aiSmoothingMarkdown(origin(req)));
      return;
    }
    res.type("html").send(
      page(
        origin(req),
        {
          path: "/ai-smoothing",
          title: "The AI Smoothing Test · Jack Smyth",
          description:
            "Brands spend millions sounding distinct. We tested 1,369 live AI answers across 10 categories: AI deletes 72% of signature website vocabulary and keeps only buying-job shorthand.",
          body: aiSmoothingBody(res.locals.nonce),
        },
        res.locals.nonce,
      ),
    );
  });
}
