import type express from "express";
import { page } from "./site.js";

const PUBLIC_CACHE = "public, max-age=300, stale-while-revalidate=3600";

export function back2BrandMarkdown(base: string): string {
  return [
    "# B2A is really Back 2 Brand",
    "",
    "> Profound just gave Business-to-Agent marketing a manifesto. Here is what happened when we tested the \"B\" in Australia.",
    "",
    "- Author: Jack Smyth (Country Lead: Australia, The Brandtech Group)",
    `- Canonical URL: ${base}/back-2-brand`,
    "- Date: 2026-12-03",
    "- Datasets: 23 AU enterprise brands (690 prompt-engine rows, 1,592 citations + 149 longitudinal Telco rows); 767 YouTube videos (412 AI-cited, 355 uncited across 7 brands and 6 categories); 245 audited Australian Meta Muse shopping journeys (176 unique unbranded runs; 86 Pass 1/Pass 2 repeat pairs).",
    "",
    "## Premise",
    "In June 2025, Jack Smyth published \"The B2A revolution: why your brand must win over AI agents\" in The Drum. In December 2026, Profound published its B2A manifesto (tryprofound.com/b2a-marketing), introducing superdiligence, micro-monopolies, and an 8x brand-named win-rate lift (9.2% open -> 72.4% named) across 1,781 US Instinct tasks.",
    "",
    "Profound's manifesto has enviable depth on the A (the Agent), but almost every example is a high-involvement US DTC durable or B2B SaaS. Testing B2A across Australia's mass-market economy—grocery, telco, insurance, and retail—extends the thesis into three empirical realities.",
    "",
    "## 1. Even when the brand's in the prompt—who owns the purchase?",
    "- In 245 live Australian Meta Muse journeys, native in-chat checkout is 2.8% and brand.com is cited in just 2.7% of unbranded CPG runs (4.2% insurance; 0.9% CPG DTC routing).",
    "- 94.6% of unbranded CPG journeys route straight to Coles (55.0%), Woolworths (42.3%), or Aldi (10.8%). In insurance, 100% route to comparison sites.",
    "- Shopper persona locks in the retailer: Coles personas route to Coles 85%–92% of the time; Woolworths personas route to Woolworths 80%–93% (Cramer's V = 0.85, odds ratio >208x, p = 0.0001). In insurance, Melbourne personas trigger RACV 100% of the time vs. 0% in Sydney and Brisbane (V = 0.59).",
    "- Across 86 repeat Pass 1 vs. Pass 2 pairs, Muse is consistent on retailer (0.79 overlap) but near-chance roulette on #1 brand (Cohen's kappa = 0.24).",
    "",
    "## 2. Brand is the company you keep",
    "- Profound's Knowledge Generation section argues physical-world proof becomes scarce as datacenter compute falls toward zero. Our data shows agents do not trust brands grading their own homework—the most effective agentic optimisation is a human explaining why they chose you, and the most powerful medium is video.",
    "- Across 767 YouTube videos, official brand channels are locked out of 98.1% of AI citations (1.9% disambiguated share, 8/412). Independent creators hold 96.1% (396/412).",
    "- Inside Meta Muse Australia, Instagram creators are cited in 43.2% of unbranded CPG journeys—16x more often than brand.com (2.7%).",
    "",
    "## 3. Brand comes with a budget",
    "- Across 676 creators-only YouTube videos (396 cited vs. 280 uncited), paid and commercial creators are 3.0x more likely to be cited than organic peers (26.5% vs. 10.7%, p = 2.87e-07, OR = 3.01).",
    "- Explicitly sponsored videos are 12x more likely to be cited (4.3% vs. 0.4%, OR = 12.5, p = 0.0011). Sometimes an #ad is the best answer possible, for the human asking and the agent evaluating.",
    "- Generative Engine Marketing (GEM) requires budget across three levers: (1) Brand media for human memory in the prompt (8x lift; 83.3% of commercial shortlist variance drawing from our Australian brand-memory research); (2) Creator Partnership Ads (YouTube & Instagram) for physical-world proof (3x paid creator lift; 43.2% Muse IG); (3) Retail media (Cartology, Coles 360, aggregators) for the locked-in shelf (94.6% supermarket routing).",
    "",
    "## Next",
    "Pairing this machine-side Australian dataset with RMIT's MarTech Lab to test whether Australian shoppers actually accept an agent's veto when it steers them away from a favourite brand.",
    "",
  ].join("\n");
}

function back2BrandBody(nonce: string): string {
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
<article class="b2b-essay" data-agent-spec="ESSAY: B2A is really Back 2 Brand · AUDITED AU DATASETS: n=23 enterprise brands, n=767 YouTube videos, n=245 Meta Muse runs · MARKDOWN: /back-2-brand.md">
  <h1>B2A is really Back 2 Brand</h1>
  <p class="b2b-lead">Profound just gave Business-to-Agent marketing a manifesto. Here is what happened when we tested the “B” in Australia.</p>
  <div class="b2b-meta">
    <span>Jack Smyth · Brandtech Australia</span>
    <span>December 2026</span>
    <a href="/back-2-brand.md">Read as Markdown (.md)</a>
    <a href="https://www.thedrum.com/open-mic/the-b2a-revolution-why-your-brand-must-win-over-ai-agents" rel="noopener">2025 B2A original (The Drum) ↗</a>
  </div>

  <p>In June 2025, I wrote a piece for <a href="https://www.thedrum.com/open-mic/the-b2a-revolution-why-your-brand-must-win-over-ai-agents" rel="noopener"><em>The Drum</em></a> arguing that a new audience was quietly taking over the funnel: <strong>B2A</strong>, or brand-to-agent marketing.</p>
  <p>At the time, it felt early. Chat was the dominant AI interface and agents were exotic and unreliable.</p>
  <p>This week, <a href="https://www.tryprofound.com/b2a-marketing" rel="noopener">Profound published a manifesto</a> declaring that B2A marketing is officially here. Credit where it is due: Josh Blyskal nailed some beautiful concepts. <em>Superdiligence</em>—the idea that buyer agents will soon bring 40 human work-years of reading to a $60 purchase for two cents—is a memorable framing. <em>Micro-monopolies</em> is sharp. And buried inside their 1,781-task Instinct study is a stat guaranteed to catch every marketer’s eye:</p>

  <div class="b2b-callout">
    <p>When a shopper asks an agent an open category question, the #2 challenger brand wins <strong>9.2%</strong> of the time. When the shopper names that brand in the prompt, its win rate jumps <strong>8×</strong> to <strong>72.4%</strong>.</p>
  </div>

  <p class="punch">Profound’s manifesto has enviable depth on the A in B2A. It is strangely quiet on the B.</p>

  <p>Read closely and you notice why. Almost every example in their study is a high-involvement US direct-to-consumer durable—a mattress with a 100-night sleep trial, a $1,200 office chair, a chef’s knife, a smart ring—or B2B SaaS. And the punchline, neatly enough for an AEO software platform, is that brands need autonomous marketing agents to keep up.</p>
  <p>So we asked a simpler question: <strong>what happens when B2A hits the real, messy mass-market economy?</strong></p>
  <p>Over the past few months, we ran three independent empirical audits led out of Australia—<strong>23 Australian enterprise brands</strong> across major AI answer engines, <strong>767 YouTube videos</strong> across six local and global categories, and <strong>245 live Australian shopping journeys</strong> inside Meta’s personal agent, Muse.</p>
  <p>What came back did not kill B2A. It extended it. And if you are a CMO outside Silicon Valley, the evidence points somewhere far more interesting than marketing to agents with agents.</p>
  <p class="punch">It points Back 2 Brand.</p>

  <h2>1. Even when the brand’s in the prompt—who owns the purchase?</h2>
  <p>Profound’s most eye-catching commerce stat is that Instinct bypassed Amazon <strong>57.3%</strong> of the time to buy direct, climbing to <strong>100%</strong> when a brand offered a concrete advantage like Helix’s 100-night sleep trial or Branch’s multi-year warranty.</p>
  <p>Lovely, if you sell mattresses.</p>
  <p>Most of the economy is not a $1,500 ergonomic chair or a SaaS seat. Nobody is offering a 100-night sleep trial on a bag of Red Rock Deli chips, a jar of coffee, or comprehensive car insurance.</p>
  <p>When we ran <strong>245 live Australian shopping journeys</strong> through Meta Muse, the fantasy of frictionless direct-to-brand checkout evaporated on contact:</p>
  <ul>
    <li><strong>Native in-chat checkout barely exists yet (2.8%).</strong></li>
    <li><strong>Brand websites practically vanish.</strong> Brand.com was cited in just <strong>2.7%</strong> of unbranded grocery journeys and <strong>4.2%</strong> of insurance journeys. Direct brand routing in CPG sat at <strong>0.9%</strong>.</li>
    <li><strong>Supermarkets and aggregators own the shelf. 94.6%</strong> of unbranded CPG journeys routed straight to Coles, Woolworths, or Aldi. In insurance, <strong>100%</strong> routed to comparison sites.</li>
  </ul>
  <p>More striking still: personal agents do not just route to retailers—they <strong>lock them in by persona</strong>. When a Coles-aligned Australian persona asked Muse for groceries, Muse sent them to Coles <strong>85% to 92%</strong> of the time. A Woolworths-aligned persona went to Woolworths <strong>80% to 93%</strong> of the time (odds ratio <strong>&gt;208×</strong>, V = 0.85). In insurance, a Melbourne persona triggered <strong>RACV 100%</strong> of the time; Sydney and Brisbane personas triggered RACV <strong>0%</strong> of the time.</p>
  <p>Those are real-world micro-monopolies. And they belong to retailers just as much as your brand.</p>
  <p>Then we checked what happens when you ask the exact same prompt twice. Profound saw <strong>86.6%</strong> identical winners on Instinct’s snippet-heavy search. Across <strong>86 repeated runs</strong> on Meta Muse, we found a sharp split: Muse was rock-solid on <em>where</em> you should shop (<strong>0.79</strong> retailer overlap), but <strong>near-chance roulette on which brand won #1 (κ = 0.24)</strong>.</p>

  <figure class="b2b-fig">
    <img src="/lab/back-2-brand/gif_1_shelf_lock_vs_roulette.gif" alt="Animated chart showing Meta Muse Australia locking in Coles or Woolworths by shopper persona (V = 0.85, 0.79 repeat overlap) while the number one brand pick spins across repeat runs (Cohen's kappa = 0.24)." width="1200" height="460" loading="eager">
    <figcaption>Exhibit 1 · Meta Muse Australia (n = 245 runs; 86 repeat pairs). Retailer routing locks in by persona while #1 brand selection behaves like near-chance roulette.</figcaption>
  </figure>

  <p class="punch">Profound proved that brand puts you in the prompt. Australia proves that retailers and aggregators still own the shelf.</p>

  <h2>2. Brand is the company you keep</h2>
  <p>My favourite part of Profound’s manifesto is <em>Knowledge Generation</em>. When reasoning inside a datacenter drops to pennies, Josh writes, the scarce asset becomes physical-world proof: frying fifty pans of eggs, running 400 miles in a shoe, testing an OLED TV for ten thousand hours.</p>
  <p>He is dead right. Where we diverge is on <em>who</em> agents trust to supply that proof. Profound pictures technical docs, MCP tables, and brand-side agents publishing high-resolution truths round the clock.</p>
  <p class="punch">There is just one problem. Agents do not trust a brand grading its own homework.</p>
  <p>The best proof isn’t something you publish on site. It’s someone explaining why they love your brand, how your product fits into their life, what made them choose you.</p>
  <p>There’s more to life than schema and stats. The most effective agentic optimisation you can make is a human explaining why they chose you: and the most powerful medium will be video.</p>
  <p>Video’s a richer medium for human and AI audiences, with far greater opportunity to optimise every multimodal moment. And if you want to capture the eye of an agent, you need an influencer working on your behalf.</p>
  <p>Look at what happened when we audited <strong>767 YouTube videos</strong> across seven brands and six categories:</p>
  <ul>
    <li>Official brand YouTube channels were locked out of <strong>98.1%</strong> of AI citations.</li>
    <li><strong>Independent creators captured 96.1%.</strong></li>
  </ul>
  <p>Now cross-check that inside Meta Muse. In unbranded Australian CPG journeys, <strong>Instagram creators were cited 43.2% of the time</strong>—<strong>16× more often</strong> than brand websites (2.7%).</p>

  <figure class="b2b-fig">
    <img src="/lab/back-2-brand/gif_2_company_you_keep.gif" alt="Animated horizontal bar chart comparing official brand channels (1.9% YouTube, 2.7% brand.com in Meta Muse) against independent creators (96.1% YouTube, 43.2% Instagram creators in Meta Muse)." width="1200" height="460" loading="lazy">
    <figcaption>Exhibit 2 · YouTube AI citations (n = 767 videos) and Meta Muse AU grocery (n = 111 unbranded runs). Official channels are sidelined while independent creators supply the proof layer.</figcaption>
  </figure>

  <p class="punch">In the B2A era, brand is the company you keep.</p>
  <p>Your own domain is a claim. A real person testing your product in front of an audience is evidence. When agents go looking for physical-world knowledge, they are not waiting for your automated CMS to publish another comparison table—they are citing the creators already demonstrating your product in the wild.</p>

  <h2>3. Brand comes with a budget</h2>
  <p>Read all 4,000 words of Profound’s B2A manifesto and notice the one word that barely appears: <strong>ads.</strong></p>
  <p>Like almost every AEO/GEO vendor narrative, Profound frames B2A as an organic, machine-speed content arms race. That makes sense if you sell software to monitor and update web pages. It makes far less sense if you run a marketing P&amp;L.</p>
  <p>Most marketers quietly assume AI engines punish paid partnerships and reward pure organic meritocracy. <strong>Our data found the exact opposite.</strong></p>
  <p>Across our <strong>767-video YouTube audit</strong>, <strong>paid and commercial creators were 3.0× more likely to be cited</strong> by AI engines than organic creator peers (<strong>26.5%</strong> vs. <strong>10.7%</strong>, p = 2.87e-07). Videos with <strong>explicit paid sponsorships were 12× more likely</strong> to be cited.</p>
  <p>Not because LLMs have a soft spot for <code>#ad</code>. Because <strong>budget buys production, distribution, reach, and real-world product testing</strong> that surfaces in the retrieval layer.</p>
  <p class="punch">Sometimes an #ad is the best answer possible, for the human asking and the agent evaluating.</p>

  <figure class="b2b-fig">
    <img src="/lab/back-2-brand/gif_3_brand_comes_with_budget.gif" alt="Animated horizontal bar chart comparing commercial signal rate inside AI-cited creator videos (26.5%) vs uncited peers (10.7%, 3.0x lift) and explicit paid sponsorships (4.3% vs 0.4%, 12x lift)." width="1200" height="460" loading="lazy">
    <figcaption>Exhibit 3 · Creators-only YouTube audit (n = 676 videos). Paid and commercial creators are 3.0× more likely to be cited; explicit sponsorships are 12× more likely.</figcaption>
  </figure>

  <p>Put all three parts together and you stop <strong>GEO hacking</strong>. You start implementing <strong>Generative Engine Marketing (GEM)</strong>—and you put real budget behind the three places agents actually look:</p>
  <ol>
    <li><strong>Brand media</strong> builds the human memory that puts your name in the prompt (<strong>8×</strong> win-rate lift in Profound’s data; <strong>83.3%</strong> of commercial shortlist variance drawing from our Australian brand-memory research).</li>
    <li><strong>Paid Creator Partnership Ads</strong> (YouTube and Instagram) scale the physical-world proof agents cite (<strong>3.0×</strong> commercial creator lift; <strong>43.2%</strong> Instagram share in Meta Muse).</li>
    <li><strong>Retail Media</strong> (Cartology, Coles 360, and aggregator competitiveness) defends the shelf where <strong>94.6%</strong> of CPG agent journeys actually land.</li>
  </ol>

  <p>Profound wrote that bringing a human content calendar to an agentic market is like bringing a notepad to high-frequency trading. Fair.</p>
  <p class="punch">Bringing organic GEO tricks to a paid retail and creator economy is bringing a shelf wobbler to a procurement fight.</p>

  <h2>Putting the “B” back in B2A</h2>
  <p>Hats off to Profound for putting B2A squarely on the executive agenda. The agentic shift is real, it is accelerating, and nobody should sleep through it.</p>
  <p>They mapped the <strong>agent</strong>. Now it is time to put the <strong>brand</strong>—and real commercial budgets—back into the equation. Because in Australia, at least, you do not win an agent by turning your website into a machine-readable encyclopedia. You win by building a brand people ask for by name, backing the creators who prove it works, and owning the retail shelf where the agent actually sends the basket.</p>
  <p>Next up, we are pairing this machine-side Australian dataset with <strong>RMIT’s MarTech Lab</strong> to test the other half of the equation: when an AI agent vetoes an Australian shopper’s favourite brand, do they actually listen?</p>

  <div class="b2b-method">
    <details>
      <summary>Methodology &amp; data transparency</summary>
      <ul>
        <li><strong>Track 01 (AU Enterprise Coherence &amp; Telco Memory):</strong> 23 Australian enterprise brands (690 prompt-engine rows, 1,592 citations) benchmarked against Lorikeet AX website readiness scores, plus 149 longitudinal Telco Share of Model rows (8 brands, where incumbent brand memory accounts for 83.3% of commercial shortlist variance).</li>
        <li><strong>Track 02 (YouTube AI Citations):</strong> 767 YouTube videos (412 AI-cited, 355 uncited; 7 brands, 6 categories). Official channel share (1.9%, 8/412) disambiguates unrelated Woolworths South Africa channels from Woolworths AU/NZ; paid/commercial enrichment (3.0× any commercial signal, 12× explicit sponsorship) is tested strictly within creators (396 cited vs. 280 uncited) to avoid denominator confounding.</li>
        <li><strong>Track 03 (Meta Muse Australia):</strong> 245 audited Australian brand×prompt rows (176 unique unbranded runs across 12 brands; 86 paired Pass 1/Pass 2 repeat runs) across Coles/Woolworths/Aldi grocery personas and state-segmented insurance personas.</li>
        <li><strong>External references:</strong> Profound B2A Manifesto (<em>tryprofound.com/b2a-marketing</em>, Josh Blyskal, Dec 2026) and <em>The Drum</em> (<em>“The B2A revolution: why your brand must win over AI agents”</em>, Jack Smyth, June 2025).</li>
      </ul>
    </details>
  </div>

  <aside class="b2b-foot-cta">
    <p><strong>Want the full Australian data pack or a 15-minute CMO walkthrough?</strong> Connect on LinkedIn or query this site’s read-only MCP endpoint at <code>/mcp</code>.</p>
    <a class="btn" href="https://linkedin.com/in/jtsmyth" rel="noopener">Connect on LinkedIn →</a>
  </aside>
</article>`;
}

export function registerBack2Brand(app: express.Express, origin: (req: express.Request) => string) {
  app.get("/back-2-brand.md", (req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE);
    res.type("text/markdown; charset=utf-8").send(back2BrandMarkdown(origin(req)));
  });

  app.get("/back-2-brand", (req, res) => {
    res.vary("Accept");
    res.set("Cache-Control", PUBLIC_CACHE);
    res.set("Link", `</back-2-brand.md>; rel="alternate"; type="text/markdown"`);
    if ((req.headers.accept || "").includes("text/markdown")) {
      res.type("text/markdown; charset=utf-8").send(back2BrandMarkdown(origin(req)));
      return;
    }
    res.type("html").send(
      page(
        origin(req),
        {
          path: "/back-2-brand",
          title: "B2A is really Back 2 Brand · Jack Smyth",
          description:
            "Profound just gave Business-to-Agent marketing a manifesto. Here is what happened when we tested the B in Australia across 23 enterprise brands, 767 YouTube videos, and 245 Meta Muse runs.",
          body: back2BrandBody(res.locals.nonce),
        },
        res.locals.nonce,
      ),
    );
  });
}
