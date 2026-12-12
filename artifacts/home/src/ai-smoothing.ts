import type express from "express";
import { registerEssay } from "./essay.js";

export function aiSmoothingMarkdown(base: string): string {
  return [
    "# The AI Smoothing Test",
    "",
    "> Brands spend millions sounding distinct. We tested 1,369 live AI answers across 10 categories to see what survives—and what gets sanded down into the same prose.",
    "",
    "- Author: Jack Smyth · Brandtech Australia (Country Lead: Australia, The Brandtech Group)",
    `- Canonical URL: ${base}/ai-smoothing`,
    "- Companion Tool: https://agentaudit.com.au (The Invisibility Test — standalone Cloud Run app with /mcp and /llms.txt)",
    "- Date: 2026-12-03",
    "- Datasets: 1,369 unique raw Share of Model LLM responses (ChatGPT, Claude, Gemini, Perplexity; Aug–Dec 2026) paired with live editorial copy from 33 QA-verified brand websites across 10 categories (44 within-category competitor pairs), plus 14,256 structured Brand Perception attribute rows across 3 additional categories (Dairy Alternatives/Oatly, Pizza, Plush Toys) plus Batteries.",
    "",
    "## Premise",
    "A quiet worry has started doing the rounds in marketing teams: if everyone rewrites their website for AI—cleaner facts, flatter structure, neater schema—do we accidentally smooth our categories into grey sameness?",
    "",
    "Before worrying about whether marketers will smooth themselves over the next five years, we tested whether AI models are already smoothing brands today, regardless of how distinctly a brand writes on its own site.",
    "",
    "## 1. Two-thirds of competitor pairs sit closer to a rival in AI than to their own site",
    "- Across all 44 competitor pairs (brand names and domains masked; 200x length-matched bootstrap), rivals share 52% more vocabulary in AI answers than on their own websites (1.52x, paired permutation p <= 0.0001), with 77% of pairs showing higher lexical overlap.",
    "- In 66% of pairs (not 66% of all brands universally), an AI's description of a brand sits closer in vocabulary to its direct competitor than to the brand's own website (100% of sampled pairs in Mixers [n = 1 pair], Beer [n = 1 pair], Batteries, Airlines, and Breakdown Cover—Mixers and Beer are single-pair small-n slices rather than broad category proofs).",
    "- In Ways of Seeing, John Berger argued that once an image is reproduced, its meaning is no longer fixed inside the frame—it changes depending on what sits beside it. When an AI places two-thirds of rival pairs closer to a competitor's wording than to their own websites, Berger's adjacency happens at category scale: your brand is no longer read in the quiet room of your homepage, but compressed shoulder-to-shoulder with rivals in the same summary paragraph.",
    "",
    "## 2. Three regimes: flattened, already flat, and lower lexical overlap",
    "- Brand-led consumer categories showed higher lexical overlap (1.42x more similar in AI, paired permutation p = 0.0082): Mixers (US, 3.7x, n = 1 pair—small-n slice), Beer (US, 2.5x, n = 1 pair—small-n slice; 'calories' over-indexes 50x and 'carbs' 53x), Airlines (AU, 2.5x), Batteries (US, 1.5x), and Australian Retail & Department Stores (AU, 1.4x, where blind brand-ID accuracy dropped from 73% on websites to 40% in AI).",
    "- Regulated utilities were already flat on their own sites: UK Breakdown Cover (UK) competitors were already near-identical on their own homepages (0.383 web vs. 0.379 AI), with blind brand-ID at 33% (chance across 3 brands). That explains why Breakdown Cover appears in both figures above: their own websites were already so interchangeable that AI answers stayed flat at the same high overlap while still placing 100% of pairs closer to a rival than to themselves—nothing was left to smooth because category boilerplate had already flattened them.",
    "- Functional SaaS went the opposite direction on lexical overlap: three Design Tools brands (Global/US: Canva, Figma, Affinity) showed 50% lower brand-to-brand lexical overlap in AI answers than on their own websites (0.178 web -> 0.090 AI; UK Baby Care showed 28% lower overlap), consistent with models walking past interchangeable mission wallpaper and anchoring each tool to its concrete buying job. Lower lexical overlap does not by itself prove 50% greater semantic distinction, but it shows compression is regime-dependent rather than universal.",
    "",
    "## 3. The 72% lexical drop-off: what disappears from wording, and what survives",
    "- Across 33 brands, 72% of a brand's distinctive website words (top 15 per site) had zero mentions in sampled AI answers. Lexical absence measures LLM summarisation compression of specific website words—not proven loss of semantic brand meaning, since models can paraphrase.",
    "- Verified examples: Subaru (100% absent — 'love' and 'promise' from Subaru's multi-year Love Promise platform never appeared once in 100 auto AI answers); Corona (87% absent — 'awaits', 'balanced' absent; 'beach', 'premier' survived); THE ICONIC (80% absent — 'based', 'platform', 'group', 'needs' absent; 'fashion', 'fast', 'global' survived); Virgin Australia (80% absent — 'points', 'card', 'credit', 'weekly' absent; 'offer', 'eligible', 'charges' survived); Olay (47% absent — 'spf', 'lotion', 'club', 'super' absent; 'regenerist', 'moisturizer', 'micro', 'sculpting' survived); Canva (47% absent — 'empower', 'world', 'awards' absent; 'templates', 'presentations', 'video' survived).",
    "- Directional engine split: Early per-engine cuts suggest Claude (0.248, n = 5 pairs) and Perplexity (0.227, n = 4 pairs) showed roughly twice the lexical overlap of Gemini (0.117, n = 26), with ChatGPT (0.153, n = 17) in the middle. Both Claude (n = 5) and Perplexity (n = 4) are small-n directional slices rather than broad engine proofs; per-engine pair counts sum to 52 across the 44 unique competitor pairs because several pairs had matched responses on more than one model.",
    "",
    "## Commercial takeaway (GEM > GEO)",
    "In The Medium is the Massage (1967), Marshall McLuhan wrote that we always look at the present through the frame of the previous medium—imposing old environments onto new ones. Marketers flattening brand copy into keyword-stuffed prose for blue-link search are making exactly that mistake: treating an active editor as if it were still a filing cabinet.",
    "",
    "1. Keep building human distinction — human memory is what puts your brand name into the prompt in the first place (see /back-2-brand).",
    "2. Tie your distinction to a concrete buying job or occasion — standalone slogan words often drop out of generic summaries, while buying-job shorthand tends to travel.",
    "3. Seed that buying job where agents actually look — third-party reviews, editorial coverage, and credible creators (backed by paid Partnership Ads / Spark Ads where organic proof is thin).",
    "",
    "## Methodology & data transparency",
    "- Corpus & provenance: 1,369 unique raw LLM responses collected via generic public category prompts in Share of Model (ChatGPT, Claude, Gemini, and Perplexity, Aug–Dec 2026) paired with live public editorial copy from 33 QA-verified brand websites across 10 categories (AU, UK, US/Global; 44 within-category competitor pairs). Zero client-funded workspaces or proprietary client data fed this corpus. Disclosure: Share of Model is built by Jellyfish / The Brandtech Group, where Jack Smyth is Country Lead: Australia. A further 14,256 structured Brand Perception rows across 3 additional categories (Dairy Alternatives/Oatly, Pizza, Plush Toys) plus Batteries served as a convergent check.",
    "- Safeguards: (1) All brand names, sub-brand aliases, and domains masked prior to scoring so similarity measures positioning and language rather than brand strings; (2) brand-exclusive sentence extraction (sentences co-mentioning rivals excluded); (3) 200x length-matched bootstrap subsampling; (4) strict verbatim QA filter excluding bot-blocked or age-gated scrapes (e.g., Bud Light, Michelob Ultra). Limitation: lexical absence measures surface vocabulary compression, not proven semantic loss.",
    "- Tests & regime figures: Paired Wilcoxon signed-rank and 10,000-iteration paired permutation tests across all 44 pairs (matched vocabulary overlap: 1.52x, p <= 0.0001; brand-led consumer lexical similarity: 1.42x, p = 0.0082). Mixers (n = 1 pair) and Beer (n = 1 pair) are small-n slices rather than broad category proofs. UK Breakdown Cover similarity: 0.383 web vs. 0.379 AI; Design Tools: 0.178 web vs. 0.090 AI. Directional per-engine mean similarity: Claude 0.248 (n = 5 pairs), Perplexity 0.227 (n = 4), ChatGPT 0.153 (n = 17), Gemini 0.117 (n = 26); treat Claude (n = 5) and Perplexity (n = 4) as small-n slices rather than broad engine proofs. Per-engine counts sum to 52 across the 44 unique pairs because several competitor pairs appeared in more than one model's matched responses.",
    "",
  ].join("\n");
}

const AI_SMOOTHING_BODY = `  <h1>The AI Smoothing Test</h1>
  <p class="essay-lead">Brands spend millions sounding distinct. Across 1,369 live AI answers in 10 categories, 72% of a brand’s distinctive website words were absent in sampled responses—measuring heavy lexical compression, not proven loss of semantic meaning.</p>
  <div class="essay-meta">
    <span>Jack Smyth · Brandtech Australia</span>
    <span>December 2026</span>
    <a href="/ai-smoothing.md">Read as Markdown (.md)</a>
    <a href="https://agentaudit.com.au" rel="noopener">Run the test: agentaudit.com.au ↗</a>
    <a href="/back-2-brand">Companion: Back 2 Brand →</a>
  </div>

  <p>A quiet worry has started doing the rounds in marketing teams.</p>
  <p>If everyone rewrites their website for AI—cleaner facts, flatter structure, neater schema—do we accidentally smooth our categories into grey sameness?</p>
  <p>It is a fair worry. It is also aimed at the wrong culprit.</p>
  <p>Before worrying about whether marketers will smooth themselves over the next five years, we asked a simpler question: <strong>are AI models already compressing brand language today, no matter how distinctly you write on your own site?</strong></p>
  <p>It grew out of my <a href="/experiments/facts-with-flair"><em>Facts with Flair</em></a> experiment and our <a href="/back-2-brand"><em>Back 2 Brand</em></a> audits. So we ran <strong>The AI Smoothing Test</strong>: <strong>1,369 live LLM answers</strong> from Share of Model (ChatGPT, Claude, Gemini, and Perplexity) across <strong>10 categories</strong>, <strong>33 major brands</strong>, and <strong>44 head-to-head competitor pairs</strong>. We masked every brand name, matched passage lengths, and measured how distinct rivals sound in vocabulary on their own websites versus how distinct those exact same rivals sound when an AI explains them to a buyer.</p>
  <p class="punch">What came back was sharper—and far more uncomfortable—than a generic AI panic story.</p>

  <figure class="essay-fig">
    <img src="/lab/ai-smoothing/exhibit_1_jacksmyth.png" alt="Dumbbell chart comparing matched-length vocabulary overlap between direct competitors on their own websites versus Share of Model LLM answers across 10 categories." width="1260" height="720" loading="eager">
    <figcaption>Exhibit 1 · Brandtech Australia (n = 1,369 SoM LLM responses; 33 brands; 44 competitor pairs; 10 categories). Brand names masked; 200× length-matched bootstrap. Measures lexical overlap, not semantic equivalence.</figcaption>
  </figure>

  <h2>1. Two-thirds of competitor pairs sit closer to a rival in AI than to their own site</h2>
  <p>Across all 44 competitor pairs, rivals shared <strong>52% more vocabulary</strong> in AI answers than on their own websites, with <strong>77% of pairs</strong> showing higher lexical overlap once an LLM summarised them.</p>
  <div class="essay-callout">
    <p>In <strong>66% of sampled competitor pairs</strong>, an AI’s description of a brand sat closer in vocabulary to its direct competitor than to the brand’s own website. In <strong>Mixers, Beer, Batteries, Airlines, and Breakdown Cover</strong>, that figure hit <strong>100%</strong> of sampled pairs—noting that Mixers and Beer are single-pair small-n slices (n = 1 pair each), not broad category proofs.</p>
  </div>
  <p>Read that again. When an AI introduces your brand to a shopper in a generic category answer, it rarely borrows your copywriting voice. More often, it paraphrases you into shared category wording.</p>
  <p>In <em>Ways of Seeing</em>, John Berger argued that once an image is reproduced, its meaning is no longer fixed inside the frame—it changes depending on what sits beside it. When a model pulls two-thirds of rival pairs closer to a competitor’s wording than to their own sites, Berger’s adjacency happens at category scale: your brand is no longer read in the quiet room of your homepage, but compressed shoulder-to-shoulder with rivals in the same summary paragraph.</p>

  <h2>2. Three regimes: flattened, already flat, and lower lexical overlap</h2>
  <p>The average hides the real story. Split the 10 categories apart and three very different worlds show up.</p>
  <p><strong>Brand-led consumer categories showed higher overlap (42% more lexical similarity in AI).</strong> Categories built on heritage, mood, and emotional distinction often came back as a spec sheet:</p>
  <ul>
    <li><strong>Mixers (US · Fever-Tree vs. Q Mixers; n = 1 pair, small-n slice):</strong> <strong>3.7×</strong> higher lexical overlap in AI.</li>
    <li><strong>Beer (US · Corona vs. Modelo; n = 1 pair, small-n slice):</strong> <strong>2.5×</strong> higher overlap. <em>“La Playa Awaits”</em> and <em>“Official Beer of March Madness”</em> collapse into a nutrition label—<code>calories</code> shows up <strong>50×</strong> more often in AI answers than on the brands’ own sites; <code>carbs</code> shows up <strong>53×</strong> more often.</li>
    <li><strong>Airlines (AU · Virgin Australia, Singapore Airlines, plus full-service rivals):</strong> <strong>2.5×</strong> higher overlap.</li>
    <li><strong>Batteries (US · Duracell, Energizer, Panasonic):</strong> <strong>1.5×</strong> higher overlap.</li>
    <li><strong>Australian Retail &amp; Department Stores (AU · THE ICONIC, David Jones, Kmart, Target, Big W, plus department-store rivals):</strong> <strong>1.4×</strong> higher overlap—and when we ran a blind brand-ID test stripping the names off matched passages, identification accuracy dropped from <strong>73%</strong> on their own websites to <strong>40%</strong> in AI answers.</li>
  </ul>
  <p><strong>Regulated utilities already smoothed themselves.</strong> In <strong>UK Breakdown Cover (UK)</strong> (The AA, Green Flag, Start Rescue), competitors were already near-identical on their own homepages—more alike than <em>any</em> other category before an AI even touched them. That is why it shows up in both numbers above: their own websites were already so interchangeable that AI answers stayed flat at the same high overlap yet still landed 100% closer to a rival than to their own site, with blind brand identification at <strong>33%</strong>—pure random chance across three brands. Nothing was left for the model to smooth because twenty years of compliance-approved homepage boilerplate had already flattened them.</p>
  <p><strong>Functional categories went the other way on lexical overlap.</strong> In <strong>Design Tools (Global/US)</strong>—three brands (Canva, Figma, and Affinity)—rival tools showed <strong>50% lower brand-to-brand lexical overlap</strong> in AI answers than on their own websites (and <strong>UK Baby Care (UK)</strong> showed <strong>28%</strong> lower overlap on functional product cues). Lower lexical overlap is not proof of 50% greater semantic distinction on its own, yet the pattern is telling: on their own sites, software brands all recite the same mission-statement wallpaper (<em>“empower everyone to design and collaborate”</em>), whereas AI answers anchored each tool to its hard job—Canva = <em>templates and presentations</em>; Figma = <em>UI/UX and design systems</em>; Affinity = <em>one-time-purchase pro software</em>.</p>

  <h2>3. The 72% lexical drop-off: what disappears from wording, and what survives</h2>
  <p>To see <em>which words</em> models actually drop, we pulled each brand’s <strong>15 most distinctive website words</strong>—the signature language separating it from rivals—and checked how many appeared in sampled AI answers. Absence here measures lexical compression in generic summaries, not proven semantic loss or brand weakness: a model can still capture a brand’s meaning in different words.</p>
  <p>Across 33 brands, <strong>72% of a brand’s distinctive website words had zero mentions</strong> in sampled AI answers.</p>

  <ul>
    <li><strong>Subaru (100% absent):</strong> Literally <code>love</code> and <code>promise</code>—the spine of Subaru’s multi-year <em>Love Promise</em> platform—did not appear once in 100 automotive AI answers.</li>
    <li><strong>Corona (87% absent):</strong> <code>awaits</code>, <code>balanced</code>, and <code>rules</code> dropped out. <code>beach</code> and <code>premier</code> survived.</li>
    <li><strong>THE ICONIC (80% absent):</strong> Corporate/platform framing (<code>based</code>, <code>platform</code>, <code>group</code>, <code>needs</code>) dropped out. Category-job shorthand (<code>fashion</code>, <code>fast</code>, <code>global</code>) survived.</li>
    <li><strong>Virgin Australia (80% absent):</strong> Loyalty-card promos (<code>points</code>, <code>card</code>, <code>credit</code>, <code>weekly</code>) dropped out. Transactional fare terms (<code>offer</code>, <code>eligible</code>, <code>charges</code>) survived.</li>
    <li><strong>Olay (47% absent):</strong> Generic skincare filler (<code>spf</code>, <code>lotion</code>, <code>club</code>, <code>super</code>) dropped out. Hero-product and job shorthand (<code>regenerist</code>, <code>moisturizer</code>, <code>micro</code>, <code>sculpting</code>) survived.</li>
    <li><strong>Canva (47% absent):</strong> <code>empower</code>, <code>world</code>, and <code>awards</code> dropped out. <code>templates</code>, <code>presentations</code>, and <code>video</code> survived.</li>
  </ul>
  <p class="punch">AI does not erase a brand’s meaning overnight—it compresses signature copy heavily toward functional buying-job shorthand, leaving open how much brand voice travels in paraphrase.</p>

  <figure class="essay-fig">
    <img src="/lab/ai-smoothing/exhibit_2_jacksmyth.png" alt="Horizontal bar chart showing directional competitor vocabulary overlap by AI engine: Claude and Perplexity show roughly twice the lexical overlap of Gemini, with ChatGPT in the middle." width="1260" height="580" loading="lazy">
    <figcaption>Exhibit 2 · Brandtech Australia (directional per-engine lexical overlap; engine counts sum to 52 across the 44 unique competitor pairs because several pairs had matched responses on more than one model: Claude n = 5, Perplexity n = 4, ChatGPT n = 17, Gemini n = 26).</figcaption>
  </figure>

  <p>Early directional engine splits also suggest models do not sand at the same grit: <strong>Claude</strong> (n = 5 pairs) and <strong>Perplexity</strong> (n = 4 pairs) showed roughly <strong>twice the lexical overlap</strong> of <strong>Gemini</strong> (n = 26), with <strong>ChatGPT</strong> (n = 17) sitting in the middle. Treat Claude and Perplexity as small-n directional slices rather than broad engine proofs (overlapping per-engine pair counts detailed in Methodology).</p>

  <h2>So what do you actually do with this?</h2>
  <p>There is an obvious trap waiting right here, and half the GEO industry is already selling a ticket straight into it.</p>
  <p>If you see 72% of your signature website words absent in AI answers and decide to rewrite your site into flat, factual, machine-readable prose, congratulations—you just turned your brand into <strong>UK Breakdown Cover</strong>. Indistinguishable before the AI even arrives.</p>
  <p>In <em>The Medium is the Massage</em> (1967), Marshall McLuhan wrote that we always look at the present through the frame of the previous medium—imposing old environments onto new ones. Marketers flattening brand copy into keyword-stuffed prose for blue-link search are making exactly that mistake: treating an active editor as if it were still a filing cabinet.</p>
  <p>The real lesson sits inside <strong>Generative Engine Marketing (GEM)</strong>, not GEO checklists:</p>
  <ol>
    <li><strong>Keep building human distinction.</strong> As we showed in <a href="/back-2-brand"><em>Back 2 Brand</em></a>, human memory is what puts your brand name into the prompt in the first place. Stripping flair out of your brand to please a crawler is solving the wrong half of the equation.</li>
    <li><strong>Tie your distinction to a concrete buying job.</strong> Standalone slogan words (<em>Love Promise</em>, <em>empower the world</em>) frequently drop out of generic summaries. Buying-job shorthand (<em>Olay Regenerist micro-sculpting moisturiser</em>, <em>templates for presentations</em>, <em>beach lager with lime</em>) travels far more reliably.</li>
    <li><strong>Seed that buying job where agents actually look.</strong> Because two-thirds of sampled competitor pairs sat closer to a rival in AI wording than to their own site, your homepage cannot break the category soup on its own. You need third-party reviews, editorial coverage, and credible creators repeating the job you own—and paid amplification (YouTube and Meta Partnership Ads, TikTok Spark Ads) where organic proof is thin.</li>
  </ol>
  <p class="punch">Generic summaries tend to drop every slogan line that never connects to a real buying job—leaving concrete product proof doing the heavy lifting.</p>

  <div class="essay-method">
    <details>
      <summary>Methodology &amp; data transparency</summary>
      <ul>
        <li><strong>Corpus &amp; provenance:</strong> 1,369 unique raw LLM responses collected via generic public category prompts in Share of Model (ChatGPT, Claude, Gemini, and Perplexity, Aug–Dec 2026) paired with live public editorial copy from 33 QA-verified brand websites across 10 categories (AU, UK, US/Global; 44 within-category competitor pairs). Zero client-funded workspaces or proprietary client data fed this corpus. <em>Affiliation disclosure:</em> Share of Model is built by Jellyfish / The Brandtech Group, where Jack Smyth is Country Lead: Australia. A further 14,256 structured Brand Perception rows across 3 additional categories (Dairy Alternatives/Oatly, Pizza, Plush Toys) plus Batteries served as a convergent check.</li>
        <li><strong>Safeguards &amp; scope limit:</strong> (1) All brand names, sub-brand aliases, and domains masked prior to scoring so similarity measures positioning and language rather than brand strings; (2) brand-exclusive sentence extraction (sentences co-mentioning rivals excluded so shared comparisons cannot inflate AI similarity); (3) 200× length-matched bootstrap subsampling to eliminate document-length bias; (4) strict verbatim QA filter excluding bot-blocked or age-gated scrapes (e.g., Bud Light, Michelob Ultra). <em>Limitation:</em> lexical absence measures surface vocabulary compression, not proven semantic loss—models can paraphrase meaning using different words.</li>
        <li><strong>Tests &amp; regime figures:</strong> Paired Wilcoxon signed-rank and 10,000-iteration paired permutation tests across all 44 pairs (matched vocabulary overlap: 1.52×, p &lt;= 0.0001; brand-led consumer lexical similarity: 1.42×, p = 0.0082). Mixers (n = 1 pair) and Beer (n = 1 pair) are small-n slices rather than broad category proofs. UK Breakdown Cover similarity: 0.383 web vs. 0.379 AI; Design Tools: 0.178 web vs. 0.090 AI. Directional per-engine mean similarity: Claude 0.248 (n = 5 pairs), Perplexity 0.227 (n = 4), ChatGPT 0.153 (n = 17), Gemini 0.117 (n = 26); engine counts sum to 52 across the 44 unique pairs because several competitor pairs appeared in more than one model’s matched responses. Treat Claude (n = 5) and Perplexity (n = 4) as small-n slices rather than broad engine proofs pending larger matched-category samples.</li>
      </ul>
    </details>
  </div>

  <aside class="essay-foot-cta">
    <p><strong>Curious how much of your brand’s vocabulary survives AI summarisation?</strong> Run your own site or 3-Word Challenge on our standalone companion tool, <a href="https://agentaudit.com.au" rel="noopener">agentaudit.com.au</a>, or query this site’s read-only MCP endpoint at <code>/mcp</code>.</p>
    <a class="btn" href="https://agentaudit.com.au" rel="noopener">Run Agent Audit →</a>
  </aside>`;

export function registerAiSmoothing(app: express.Express, origin: (req: express.Request) => string) {
  registerEssay(app, origin, {
    path: "/ai-smoothing",
    title: "The AI Smoothing Test · Jack Smyth",
    description:
      "Brands spend millions sounding distinct. Across 1,369 live AI answers in 10 categories, 72% of a brand’s distinctive website words were absent in sampled responses—measuring lexical compression, not proven semantic loss.",
    agentSpec:
      "ESSAY: The AI Smoothing Test · AUDITED DATASET: n=1,369 Share of Model LLM responses, n=33 brands, n=44 competitor pairs, 10 categories · MARKDOWN: /ai-smoothing.md",
    markdown: aiSmoothingMarkdown,
    bodyHtml: AI_SMOOTHING_BODY,
  });
}
