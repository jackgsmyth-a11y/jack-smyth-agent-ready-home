import type express from "express";
import { registerEssay } from "./essay.js";

export function back2BrandMarkdown(base: string): string {
  return [
    "# B2A is really Back 2 Brand",
    "",
    "> Profound just gave \"Business-to-Agent\" marketing a manifesto. Here is what happened when we tested the \"B\" in Australia.",
    "",
    "- Author: Jack Smyth · Brandtech Australia (Country Lead: Australia, The Brandtech Group)",
    `- Canonical URL: ${base}/back-2-brand`,
    "- Date: 2026-12-03",
    "- Datasets: 767 YouTube videos (412 AI-cited, 355 uncited across a focused 7-brand, 6-category benchmark—distinct from the broader 38-brand, 2,409 AI-cited YouTube video Australian creator graph in /content-or-creator; 676 independent creator videos); 245 audited Australian Meta Muse shopping journeys (November 2026; 176 unique unbranded runs—including 111 unbranded AU grocery runs alongside AU general insurance—plus 86 Pass 1/Pass 2 repeat pairs).",
    "",
    "## Premise",
    "In June 2025, Jack Smyth published \"The B2A revolution: why your brand must win over AI agents\" in The Drum, defining B2A as Brand-to-Agent marketing. In December 2026, Profound published its \"Business-to-Agent\" manifesto (tryprofound.com/b2a-marketing), introducing superdiligence, micro-monopolies, and—within its 1,781-task US Instinct study—a 294-run across 98-category brand-named test where #2 challenger win rate jumped ~8x (9.2% open -> 72.4% named; category leaders rose from 59.2% -> 94.9%; Australia untested).",
    "",
    "Profound's manifesto has enviable depth on the A (the Agent), but almost every example is a high-involvement US DTC durable or B2B SaaS. Testing B2A across Australia's mass-market economy—grocery, insurance, and retail—extends the thesis into three empirical realities.",
    "",
    "## 1. Even when the brand's in the prompt—who owns the purchase?",
    "- In 245 live Australian Meta Muse journeys (including 111 unbranded Australian grocery runs alongside general insurance and repeat checks), native in-chat checkout is 2.8% and brand.com is cited in just 2.7% of unbranded Australian grocery runs (4.2% insurance; 0.9% CPG DTC routing).",
    "- 94.6% of the 111 unbranded Australian grocery runs route straight to Coles (55.0%), Woolworths (42.3%), or Aldi (10.8%). In unbranded car insurance, 100% of click-outs route to comparison sites rather than direct insurer checkout.",
    "- Shopper persona and geography strongly align with assistant routing and recommendations: Coles-aligned shoppers were sent to Coles 85–92% of the time, and Woolworths-aligned shoppers to Woolworths 80–93% (Cramer's V = 0.85, odds ratio >208x, chi-square p <= 0.0001). In car insurance, even while 100% of click-outs routed to comparison sites, among named insurers mentioned inside the answers, Melbourne personas got Victoria-only RACV 100% of the time vs. 0% in Sydney and Brisbane (V = 0.59)—showing how tightly assistants lock onto local buyer geography.",
    "- That is Marshall McLuhan's medium made commercial. The assistant does not neutrally carry a brand from homepage to basket—it routes each shopper into a different retail or geographic shelf on the spot for a Coles shopper versus a Woolworths shopper, or a Melbourne driver versus one in Sydney.",
    "- Across 86 repeat Pass 1 vs. Pass 2 pairs, Muse was steady on retailer routing (0.79 overlap) but showed low run-to-run agreement on #1 brand pick (Cohen's kappa = 0.24).",
    "",
    "## 2. Brand is the company you keep",
    "- Profound's Knowledge Generation section argues physical-world proof becomes scarce as data centre compute falls toward zero. In our samples, AI systems rarely relied on a brand's own channel for proof—independent human creators explaining why they chose a product dominated video citations.",
    "- Across 767 YouTube videos (412 AI-cited in this focused 7-brand benchmark, distinct from the separate, broader 38-brand, 2,409 AI-cited YouTube video Australian creator graph in /content-or-creator), official brand channels accounted for just 1.9% of sampled AI citations (8/412 disambiguated share). The remaining 404/412 third-party citations split into 396 independent creators (96.1%) plus 8 retailers and publishers (1.9%).",
    "- Inside Meta Muse Australia, Instagram creators were cited in 43.2% of the 111 unbranded Australian grocery runs—16x more often than brand.com (2.7%).",
    "",
    "## 3. Brand comes with a budget",
    "- Across 676 independent creator YouTube videos (396 cited vs. 280 uncited), commercial signals appeared in 26.5% of cited videos vs. 10.7% of uncited peers (observational odds ratio OR = 3.01, Fisher's exact p = 2.87e-07; not a causal lift or probability multiplier).",
    "- Explicit paid sponsorship disclosures appeared in 4.3% of cited creator videos (17/396) vs. 0.4% of uncited peers (1/280; OR = 12.5, Fisher's exact p = 0.0011—an observational odds ratio on a small uncited cell, not a causal claim). Sometimes an #ad is the best answer possible, for the human asking and the agent evaluating.",
    "- Generative Engine Marketing (GEM) requires budget across three levers: (1) Brand media for human memory in the prompt (noting Profound's external US reported ~8x challenger win-rate jump when named—untested in Australia); (2) Creator Partnership Ads (YouTube & Instagram) behind physical-world proof (3.0x observational commercial-creator OR; 43.2% Muse IG); (3) Retail media (Cartology, Coles 360, aggregators) for the supermarket shelf (94.6% across 111 unbranded AU grocery runs).",
    "- In Ways of Seeing, John Berger was dissecting publicity, not applauding it—showing how advertising sells a feeling of who we might become rather than a spec sheet. Inside an agentic market, that tension divides into two jobs with two budgets: brand media builds the human preference that refuses an algorithmic swap, while independent creators supply the lived verification machines demand before they back the claim.",
    "",
    "## Next",
    "Pairing this machine-side Australian dataset with a planned behavioural buyer-choice study to test whether Australian shoppers actually accept an agent's veto when it steers them away from a favourite brand.",
    "",
    "## Methodology & data transparency",
    "- YouTube AI Citations: 767 YouTube videos (412 AI-cited, 355 uncited; a separate focused 7-brand, 6-category benchmark—distinct from the broader 38-brand, 2,409 AI-cited YouTube video Australian creator graph in /content-or-creator) audited via Share of Model (built at Jellyfish / The Brandtech Group, where Jack Smyth leads Australia). Official channel share (1.9%, 8/412) disambiguates unrelated Woolworths South Africa channels from Woolworths AU/NZ; observational commercial enrichment (any commercial signal: 26.5% vs. 10.7%, OR = 3.01, Fisher's exact p = 2.87e-07; explicit sponsorship: 4.3% [17/396] vs. 0.4% [1/280], OR = 12.5, Fisher's exact p = 0.0011) is tested strictly within the 676 independent creator videos (396 cited vs. 280 uncited) to avoid denominator confounding. Observational odds ratios do not establish causality.",
    "- Meta Muse Australia: 245 audited Australian brand x prompt journeys collected in November 2026 inside Meta's personal shopping agent, Muse (176 unique unbranded runs across 12 brands—comprising 111 unbranded AU grocery runs across snacks, pantry staples, and everyday grocery alongside AU general insurance—plus 86 paired Pass 1/Pass 2 repeat runs) using Coles/Woolworths/Aldi grocery personas and state-segmented insurance personas. Persona-to-retailer alignment: Cramer's V = 0.85, odds ratio >208x, chi-square p <= 0.0001 (insurance state alignment: V = 0.59). Repeat stability: 0.79 retailer overlap vs. low #1 brand agreement (Cohen's kappa = 0.24).",
    "- External references: Profound B2A Manifesto (tryprofound.com/b2a-marketing, Josh Blyskal, Dec 2026; 1,781-task US Instinct study including 294 runs across 98 categories for brand-named lift: #2 challengers 9.2% -> 72.4%, leaders 59.2% -> 94.9% — external reported US result, Australia untested) and The Drum (\"The B2A revolution: why your brand must win over AI agents\", Jack Smyth, June 2025).",
    "",
  ].join("\n");
}

const BACK_2_BRAND_BODY = `  <h1>B2A is really Back 2 Brand</h1>
  <p class="essay-lead">Profound just gave “Business-to-Agent” marketing a manifesto. When we tested it in Australia, 94.6% of unbranded Australian grocery journeys routed straight to the supermarkets—and independent creators held the proof layer.</p>
  <div class="essay-meta">
    <span>Jack Smyth · Brandtech Australia</span>
    <span>December 2026</span>
    <a href="/back-2-brand.md">Read as Markdown (.md)</a>
    <a href="/ai-smoothing">Companion: The AI Smoothing Test →</a>
    <a href="https://www.thedrum.com/open-mic/the-b2a-revolution-why-your-brand-must-win-over-ai-agents" rel="noopener">2025 B2A original (The Drum) ↗</a>
  </div>

  <p>In June 2025, I wrote a piece for <a href="https://www.thedrum.com/open-mic/the-b2a-revolution-why-your-brand-must-win-over-ai-agents" rel="noopener"><em>The Drum</em></a> arguing that a new audience was quietly taking over the funnel: <strong>B2A</strong>, or brand-to-agent marketing. This week, <a href="https://www.tryprofound.com/b2a-marketing" rel="noopener">Profound published a manifesto</a> declaring that “Business-to-Agent” marketing is officially here—rebranding B2A around the business and its agent stack. Credit where it is due: Josh Blyskal nailed some sharp concepts (<em>superdiligence</em>, <em>micro-monopolies</em>), and inside their external 1,781-task US Instinct study (specifically a 294-run test across 98 categories; Australia untested) sits a reported stat guaranteed to catch every marketer’s eye:</p>

  <div class="essay-callout">
    <p>In Profound’s US Instinct test, when a shopper asks an agent an open category question, the #2 challenger brand won <strong>9.2%</strong> of the time; when the shopper named that brand in the prompt, its reported win rate jumped <strong>~8×</strong> to <strong>72.4%</strong> (category leaders rose from <strong>59.2%</strong> to <strong>94.9%</strong>).</p>
  </div>

  <p class="punch">Profound’s manifesto has enviable depth on the A in B2A. It is strangely quiet on the B.</p>

  <p>Almost every example in their study is a high-involvement US direct-to-consumer durable—a mattress with a 100-night sleep trial, a $1,200 office chair, a chef’s knife—or B2B SaaS. So we tested what happens when B2A hits the real mass-market economy: <strong>767 YouTube videos</strong> (412 AI-cited across a focused 7-brand, 6-category benchmark—distinct from our separate, broader 38-brand, 2,409 AI-cited YouTube video Australian creator graph in <a href="/content-or-creator"><em>Content or Creator</em></a>), and <strong>245 live Australian shopping journeys</strong> inside Meta’s personal agent, Muse (spanning 111 unbranded grocery runs alongside general insurance and repeat checks).</p>
  <p>What came back did not kill B2A. It extended it—and if you are a CMO outside Silicon Valley, the evidence points somewhere far more interesting than marketing to agents with agents.</p>
  <p class="punch">It points Back 2 Brand.</p>

  <figure class="essay-fig">
    <img src="/lab/back-2-brand/header_back_2_brand.png" alt="Diagram connecting Profound's external US reported ~8x named-brand prompt jump with Australian observed data: 94.6% of unbranded Australian grocery journeys routing to supermarkets and independent creators holding the proof layer." width="1260" height="709" loading="eager">
    <figcaption>Exhibit 1 · Brandtech Australia (combining Profound’s external US reported ~8× named-brand prompt jump—untested in AU—with Australian observed data: 94.6% supermarket routing across 111 unbranded AU grocery runs and independent creator proof).</figcaption>
  </figure>

  <h2>1. Even when the brand’s in the prompt—who owns the purchase?</h2>
  <p>Profound’s most eye-catching commerce stat is that Instinct bypassed Amazon <strong>57.3%</strong> of the time to buy direct, climbing to <strong>100%</strong> when a brand offered a concrete advantage like Helix’s 100-night sleep trial or Branch’s multi-year warranty.</p>
  <p>Lovely, if you sell mattresses.</p>
  <p>Most of the economy is not a $1,200 office chair or a SaaS seat. Nobody is offering a 100-night sleep trial on a bag of Red Rock Deli chips, a jar of coffee, or comprehensive car insurance.</p>
  <p>When we ran <strong>245 live Australian shopping journeys</strong> through Meta Muse (including <strong>111 unbranded Australian grocery runs</strong> alongside general insurance and repeat pairs), the fantasy of frictionless direct-to-brand checkout evaporated on contact:</p>
  <ul>
    <li><strong>Native in-chat checkout barely exists yet (2.8%).</strong></li>
    <li><strong>Brand websites rarely surfaced.</strong> Brand.com was cited in just <strong>2.7%</strong> of the 111 unbranded Australian grocery runs and <strong>4.2%</strong> of insurance runs. Direct brand routing in CPG sat at <strong>0.9%</strong>.</li>
    <li><strong>Supermarkets and aggregators own the shelf. 94.6%</strong> of the 111 unbranded Australian grocery runs routed straight to Coles, Woolworths, or Aldi. In unbranded car insurance, <strong>100%</strong> of click-outs routed to comparison sites rather than direct insurer checkout.</li>
  </ul>
  <p>More striking still: personal agents do not just route to retailers—they <strong>align tightly with persona and buyer geography</strong>. Coles-aligned shoppers were sent to Coles <strong>85–92%</strong> of the time, and Woolworths-aligned shoppers to Woolworths <strong>80–93%</strong>. In car insurance, even while 100% of click-outs went to comparison sites, among named insurers mentioned inside the answers, Melbourne personas got Victoria-only <strong>RACV 100%</strong> of the time versus <strong>0%</strong> in Sydney and Brisbane—showing how tightly assistants lock onto local buyer geography when assembling a recommendation.</p>
  <p>That is Marshall McLuhan’s medium made commercial. The assistant does not neutrally carry your brand from homepage to basket—it routes each shopper into a different retail or geographic shelf on the spot for a Coles shopper versus a Woolworths shopper, or a Melbourne driver versus one in Sydney.</p>
  <p>Those are real-world micro-monopolies. And they belong to retailers just as much as your brand.</p>
  <p>Then we checked what happens when you ask the exact same prompt twice. Profound saw <strong>86.6%</strong> identical winners on Instinct’s snippet-heavy search. Across <strong>86 repeated runs</strong> on Meta Muse, we found a sharp split: Muse was steady on <em>where</em> you should shop (<strong>79%</strong> retailer overlap), but showed <strong>low run-to-run agreement on which brand won #1 (Cohen’s κ = 0.24)</strong>.</p>

  <figure class="essay-fig">
    <img src="/lab/back-2-brand/gif_1_shelf_lock_vs_roulette.gif" alt="Animated chart showing Meta Muse Australia routing consistently to Coles or Woolworths by shopper persona (79% overlap) while the number one brand pick shows low agreement across repeat runs (Cohen's kappa = 0.24)." width="1200" height="460" loading="lazy">
    <figcaption>Exhibit 2 · Brandtech Australia (Meta Muse Australia; n = 245 total runs, 86 repeat pairs). Retailer routing stays steady by persona (79% overlap) while #1 brand selection shows low run-to-run agreement (Cohen’s κ = 0.24).</figcaption>
  </figure>

  <p class="punch">Profound’s US test points to brand putting you in the prompt. Australia shows that retailers and aggregators still own the shelf.</p>

  <h2>2. Brand is the company you keep</h2>
  <p>My favourite part of Profound’s manifesto is <em>Knowledge Generation</em>. When reasoning inside a data centre drops to pennies, Josh writes, the scarce asset becomes physical-world proof: frying fifty pans of eggs, running 400 miles in a shoe, testing an OLED TV for ten thousand hours.</p>
  <p>He is dead right. Where we diverge is on <em>who</em> supplies that proof in live answers. Profound pictures technical docs, MCP tables, and brand-side agents publishing high-resolution truths round the clock.</p>
  <p class="punch">In our samples, AI systems rarely relied on a brand grading its own homework.</p>
  <p>The proof that actually surfaced wasn’t something published on a brand’s own site. It was someone explaining why they love a brand, how the product fits into their life, what made them choose it.</p>
  <p>There’s more to life than schema and stats. One of the strongest patterns in our data is a human explaining why they chose you—and the most prominent medium in our YouTube audit is video.</p>
  <p>Video is a richer medium for human audiences and multimodal models alike. And look at what happened when we audited <strong>767 YouTube videos</strong> (412 AI-cited across seven brands and six categories):</p>
  <ul>
    <li>Official brand YouTube channels accounted for just <strong>1.9%</strong> of sampled AI citations (8 of 412 cited videos).</li>
    <li><strong>Third-party channels held the other 404 of 412</strong>: <strong>396 independent creators (96.1%)</strong> plus <strong>8 retailers and publishers (1.9%)</strong>.</li>
  </ul>
  <p>Now cross-check that inside Meta Muse. Across the <strong>111 unbranded Australian grocery runs</strong>, <strong>Instagram creators were cited 43.2% of the time</strong>—<strong>16× more often</strong> than brand websites (2.7%).</p>

  <figure class="essay-fig">
    <img src="/lab/back-2-brand/gif_2_company_you_keep.gif" alt="Animated horizontal bar chart comparing official brand channels (1.9% YouTube, 2.7% brand.com in Meta Muse) against independent creators (96.1% YouTube, 43.2% Instagram creators in Meta Muse)." width="1200" height="460" loading="lazy">
    <figcaption>Exhibit 3 · Brandtech Australia (YouTube AI citations, n = 767 videos / 412 cited; Meta Muse AU grocery, n = 111 unbranded runs). Official channels rarely surfaced while independent creators supplied the proof layer.</figcaption>
  </figure>

  <p class="punch">In the B2A era, brand is the company you keep.</p>
  <p>Your own domain is a claim. A real person testing your product in front of an audience is evidence. When agents retrieve physical-world knowledge, they are not waiting for your automated CMS to publish another comparison table—they are citing the creators already demonstrating your product in the wild.</p>

  <h2>3. Brand comes with a budget</h2>
  <p>Read all 4,000 words of Profound’s B2A manifesto and notice the one word that barely appears: <strong>ads.</strong></p>
  <p>Like almost every AEO/GEO vendor narrative, Profound frames B2A as an organic, machine-speed content arms race. That makes sense if you sell software to monitor and update web pages. It makes far less sense if you run a marketing P&amp;L.</p>
  <p>Most marketers quietly assume AI engines punish paid partnerships and reward pure organic meritocracy. <strong>Our observational data points the other way.</strong></p>
  <p>Across the <strong>676 independent creator videos</strong> in our YouTube audit (396 cited vs. 280 uncited), <strong>commercial signals appeared in 26.5% of cited videos versus 10.7% of uncited peers (observational odds ratio 3.0×, OR = 3.01)</strong>. Explicit paid sponsorship disclosures appeared in <strong>4.3% of cited videos (17 videos) versus 0.4% of uncited peers (1 video; OR = 12.5)</strong>—a striking observational odds ratio, though built on a single uncited video and not a causal lift.</p>
  <p>That does not establish that LLMs reward <code>#ad</code>. One plausible explanation is that <strong>budget tends to back production, distribution, reach, and real-world product testing</strong> among specialists who already surface in the retrieval layer.</p>
  <p class="punch">Sometimes an #ad is the best answer possible, for the human asking and the agent evaluating.</p>

  <figure class="essay-fig">
    <img src="/lab/back-2-brand/gif_3_brand_comes_with_budget.gif" alt="Animated horizontal bar chart comparing commercial signal rate inside AI-cited creator videos (26.5%) vs uncited peers (10.7%, OR 3.01) and explicit paid sponsorships (4.3%, 17 cited vs 0.4%, 1 uncited, OR 12.5) across 676 independent creator videos." width="1200" height="460" loading="lazy">
    <figcaption>Exhibit 4 · Brandtech Australia (creators-only YouTube audit, n = 676 videos: 396 cited vs. 280 uncited). Observational odds ratios—not causal lift: commercial signals OR = 3.01 (26.5% vs. 10.7%); explicit sponsorships OR = 12.5 (17 cited vs. 1 uncited).</figcaption>
  </figure>

  <p>Put all three parts together and you stop <strong>GEO hacking</strong>. You start implementing <strong>Generative Engine Marketing (GEM)</strong>—and you put real budget behind the three places agents actually look:</p>
  <ol>
    <li><strong>Brand media</strong> builds the human memory that puts your name in the prompt (noting Profound’s external US reported <strong>~8×</strong> win-rate jump when a shopper names a challenger—still untested in Australia).</li>
    <li><strong>Paid Creator Partnership Ads</strong> (YouTube and Instagram) scale the physical-world proof agents cite (<strong>3.0×</strong> observational commercial-creator odds ratio; <strong>43.2%</strong> Instagram share across 111 unbranded AU grocery runs).</li>
    <li><strong>Retail Media</strong> (Cartology, Coles 360, and aggregator competitiveness) defends the shelf where <strong>94.6%</strong> of those 111 unbranded Australian grocery agent runs actually land.</li>
  </ol>

  <p>Profound wrote that bringing a human content calendar to an agentic market is like bringing a notepad to high-frequency trading. Fair.</p>
  <p class="punch">Bringing organic GEO tricks to a paid retail and creator economy is bringing a shelf wobbler to a procurement fight.</p>

  <h2>Putting the “B” back in B2A</h2>
  <p>Hats off to Profound for putting B2A squarely on the executive agenda. The agentic shift is real, it is accelerating, and nobody should sleep through it.</p>
  <p>They mapped the <strong>agent</strong>. Now it is time to put the <strong>brand</strong>—and real commercial budgets—back into the equation. Because in Australia, at least, you do not win an agent by turning your website into a machine-readable encyclopedia. You win by building a brand people ask for by name, backing the creators who prove it works, and owning the retail shelf where the agent actually sends the basket.</p>
  <p>In <em>Ways of Seeing</em>, John Berger was dissecting publicity, not applauding it—showing how advertising sells a feeling of who we might become rather than a spec sheet. Inside an agentic market, that tension divides into two jobs with two budgets: brand media builds the human preference that refuses an algorithmic swap, while independent creators supply the lived verification machines demand before they back the claim.</p>
  <p>Next up, we are pairing this machine-side Australian dataset with a <strong>planned behavioural buyer-choice study</strong> to test the other half of the equation: when an AI agent vetoes an Australian shopper’s favourite brand, do they actually listen?</p>

  <div class="essay-method">
    <details>
      <summary>Methodology &amp; data transparency</summary>
      <ul>
        <li><strong>YouTube AI Citations:</strong> 767 YouTube videos (412 AI-cited, 355 uncited; a separate focused 7-brand, 6-category benchmark—distinct from the broader 38-brand, 2,409 AI-cited YouTube video Australian creator graph in <a href="/content-or-creator"><em>Content or Creator</em></a>) audited via Share of Model (built at Jellyfish / The Brandtech Group, where Jack Smyth leads Australia). Official channel share (1.9%, 8/412) disambiguates unrelated Woolworths South Africa channels from Woolworths AU/NZ; observational commercial enrichment (any commercial signal: 26.5% vs. 10.7%, OR = 3.01, Fisher’s exact p = 2.87e-07; explicit sponsorship: 4.3% [17/396] vs. 0.4% [1/280], OR = 12.5, Fisher’s exact p = 0.0011—small uncited cell) is tested strictly within the 676 independent creator videos (396 cited vs. 280 uncited) to avoid denominator confounding. Observational odds ratios do not establish causality.</li>
        <li><strong>Meta Muse Australia:</strong> 245 audited Australian brand×prompt journeys collected in November 2026 inside Meta’s personal shopping agent, Muse (176 unique unbranded runs across 12 brands—comprising 111 unbranded AU grocery runs across snacks, pantry staples, and everyday grocery alongside AU general insurance—plus 86 paired Pass 1/Pass 2 repeat runs) using Coles/Woolworths/Aldi grocery personas and state-segmented insurance personas. Persona-to-retailer alignment: Cramér’s V = 0.85, odds ratio &gt;208×, chi-square p &lt;= 0.0001 (insurance state alignment: V = 0.59). Repeat stability: 0.79 retailer overlap vs. low #1 brand agreement (Cohen’s κ = 0.24).</li>
        <li><strong>External references:</strong> Profound B2A Manifesto (<em>tryprofound.com/b2a-marketing</em>, Josh Blyskal, Dec 2026; external reported 1,781-task US Instinct study including 294 runs across 98 categories for brand-named lift—Australia untested) and <em>The Drum</em> (<em>“The B2A revolution: why your brand must win over AI agents”</em>, Jack Smyth, June 2025).</li>
      </ul>
    </details>
  </div>

  <aside class="essay-foot-cta">
    <p><strong>Want the full Australian data pack or a 15-minute CMO walkthrough?</strong> Connect on LinkedIn or query this site’s read-only MCP endpoint at <code>/mcp</code>.</p>
    <a class="btn" href="https://linkedin.com/in/jtsmyth" rel="noopener">Connect on LinkedIn →</a>
  </aside>`;

export function registerBack2Brand(app: express.Express, origin: (req: express.Request) => string) {
  registerEssay(app, origin, {
    path: "/back-2-brand",
    title: "B2A is really Back 2 Brand · Jack Smyth",
    description:
      "Profound just gave “Business-to-Agent” marketing a manifesto. Here is what happened when we tested the B in Australia across 767 YouTube videos and 245 Meta Muse runs.",
    agentSpec:
      "ESSAY: B2A is really Back 2 Brand · AUDITED AU DATASETS: n=767 YouTube videos (676 creators), n=245 Meta Muse runs · MARKDOWN: /back-2-brand.md",
    markdown: back2BrandMarkdown,
    bodyHtml: BACK_2_BRAND_BODY,
  });
}
