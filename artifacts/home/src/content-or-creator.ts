import type express from "express";
import { registerEssay } from "./essay.js";

export function contentOrCreatorMarkdown(base: string): string {
  return [
    "# Content or creator: what actually wins an AI citation?",
    "",
    "> Ben Jones of Sundogs asked a blunt question: how much does the video itself versus the creator behind it determine an AI citation? Here is what happened when we tested it across Australia's creator graph.",
    "",
    "- Author: Jack Smyth (Country Lead: Australia, The Brandtech Group)",
    `- Canonical URL: ${base}/content-or-creator`,
    "- Date: 2026-12-06",
    "- Datasets: 2,409 Australian AI-cited YouTube videos across 1,732 independent creators and 38 anonymised brands (Grocery & Food, Travel & Airlines, Beauty & Skincare, Liquor & Beverages, Finance & Insurance, Auto & Tech); 6,656 videos from 744 resolved multi-platform creator entities; 403 live-enriched Instagram and TikTok profiles; 113 paired YouTube videos (28 complete within-creator pairs and 25 complete between-creator matched pairs) scored multimodally by Gemini Decision; plus a 20-pair (16 clean long-form) audio-versus-vision pilot in Travel and Auto using Whisper transcription and Qwen2.5-VL keyframe analysis.",
    "",
    "## Premise",
    "Recently, Ben Jones of [Sundogs](https://sundogs.io/) asked me the question every marketer funding a creator programme is quietly wrestling with: how much of an AI citation is earned by the content itself, and how much is earned by the creator behind it?",
    "",
    "I will confess my bias upfront: I hoped the answer was both. We are scaling our Australian creator graph, and if inherent creator traits—authority, authenticity, or social status across YouTube, Instagram, and TikTok—contribute to citation alongside video craft, you can build a repeatable creator roster rather than playing content roulette every week.",
    "",
    "Hope is not a methodology. So we put the question to three layers of Australian evidence: our full Share of Model Australian creator graph (2,409 AI-cited videos across 38 anonymised brands and six core verticals), live cross-platform social-status enrichment across 403 Instagram and TikTok profiles, and a scaled multimodal test using Gemini Decision to watch 113 paired videos—both the same creator's cited versus uncited uploads, and cited creators matched head-to-head against uncited peers in the same vertical and subscriber tier.",
    "",
    "The short answer is yes—it really is both. Content is the gatekeeper; the creator is the multiplier. Just not for the reasons most influencer decks claim.",
    "",
    "## 1. Same creator, different video: answer architecture beats polish",
    "- Holding the creator completely constant across 28 within-creator pairs watched by Gemini Decision, three content signals separate the video AI cites from the video AI ignores:",
    "  - Direct-answer structure: 52% vs. 26% (+26 points; the cited video wins 82% of pairs).",
    "  - Specificity and trade-offs (prices, specs, candid pros and cons): 62% vs. 38% (+24 points; wins 75% of pairs).",
    "  - Physical-world proof (hands-on testing and demonstration): 54% vs. 33% (+21 points; wins 64% of pairs).",
    "- Production polish and audio-visual clarity are a dead heat: 79% vs. 78% (an exact 50% coin flip). Perceived unscripted authenticity is flat too: 51% vs. 54% within the same creator, and 54% vs. 55% across all 113 videos.",
    "- Across 152 paired Australian creators in our full database, cited videos carry 2.6x more buying-intent titles (50% vs. 19%), 1.7x more chapter timestamps (39% vs. 23%), 1.8x longer descriptions, and 3.2x higher median views.",
    "- Going one layer deeper—separating spoken audio from visual frames in a 16-pair long-form Travel and Auto pilot—a clear pattern stood out. Once both uploads were long-form videos by the same creator (not a review versus a lifestyle vlog), product B-roll, brand visibility (88% vs. 88%), and on-screen spec overlays (12% vs. 12%) did not separate cited from uncited videos at pilot sample size. What did was spoken comparison language ('versus', 'compared to', 'worth it', 'pros and cons'), appearing roughly 2.3 times as often in cited videos (0.30 vs. 0.13 per minute, winning 80% of decided pairs), paired with tighter chaptering (10.4 vs. 8.8 chapters) in videos 3.1 minutes shorter.",
    "",
    "## 2. Legitimacy beats fame: cross-platform verification over follower count",
    "- Raw follower count did not buy AI citations in this cohort. Across 403 enriched Instagram and TikTok profiles, cited creators actually had smaller or equal median followings than uncited peers (Instagram 21.3K vs. 34.1K; TikTok 24.8K vs. 26.6K). Controlling for multi-platform presence and paid signals across 744 resolved entities with known subscriber counts, YouTube subscriber count alone showed no positive lift (0.84x odds).",
    "- What aligned with higher creator citation odds was social legitimacy across platforms:",
    "  - Multi-platform footprint: creators active on 2+ platforms showed 2.3x higher citation odds overall. Among smaller creators under 50K YouTube subscribers, multi-platform presence corresponded to a 61% vs. 26% citation rate. Creators active across all four platforms (YouTube, Instagram, TikTok, and Facebook) averaged 3.4x higher total AI citation volume than single-platform peers.",
    "  - Cross-platform verification: an Instagram verified badge corresponded to 1.9x citation odds (27% vs. 16%); a TikTok verified badge corresponded to 2.7x citation odds (32% vs. 15%).",
    "  - On-screen authority and social status: in matched between-creator pairs, cited creators scored noticeably higher on established social status (61% vs. 49%, winning 68% of pairs) and across the full multimodal cohort on domain authority (63% vs. 54%). Think multi-platform category specialists across every tier—from Vincenzo's Plate in Grocery & Food to Dave Do Travel (under 10K YouTube subscribers, active across all four platforms) in Travel & Airlines—whose credibility travels across platforms.",
    "",
    "## 3. Why it is both—and why commercial creators are not penalised",
    "- In our matched between-creator test (same vertical, same subscriber tier; 25 complete pairs / 55 videos), content craft alone reached 0.69 predictive accuracy (AUC, where 0.50 is a coin flip), creator signals alone reached 0.73, and combining both reached 0.82.",
    "- Commercially backed creators sat right at the centre of that pattern. Across 779 resolved entities with ad-library checks, Australian creators running Meta Partnership Ads showed 2.9x higher YouTube citation odds than peers without them (64.9% vs. 35.0% raw; OR = 2.90x controlling for subscribers and platform count). This observational study did not establish that models access, crawl, or reward Meta ads. One plausible interpretation is a commercial selection signal—brands funding Partnership Ads are already vetting and backing the same multi-platform specialists whose structured YouTube reviews AI retrieves—though selection bias cannot be ruled out without an experimental trial.",
    "- Independently, Gemini Decision scored cited videos higher on commercial or sponsored probability (42% vs. 30%), challenging the assumption that AI engines penalise commercial creator work.",
    "",
    "## Three GEM rules for scaling a creator graph",
    "1. Recruit multi-platform verified specialists, not mega-reach generalists: in our sampled cohort, a 30K verified specialist active across YouTube, Instagram, and TikTok outperformed a 300K single-platform lifestyle channel.",
    "2. Brief for spoken trade-offs, answer architecture, and chapters—not gloss: fund hands-on testing, explicit spoken comparisons, clear verdicts, and chapters—and stop over-indexing on studio polish or unbriefed authenticity.",
    "3. Put Partnership Ads behind proven creator proof: YouTube and Meta Partnership Ads do not buy AI citations directly—they scale human commercial reach behind the same specialist proof AI is already citing.",
    "",
    "## Methodology & data transparency",
    "- Australian Creator Graph (Share of Model): 2,409 Australian AI-cited YouTube videos across 1,732 independent creators and 38 anonymised brands spanning six primary verticals (Grocery & Food, Travel & Airlines, Beauty & Skincare, Liquor & Beverages, Finance & Insurance, Auto & Tech). Official brand channels are excluded to avoid denominator confounding. Full resolved-entity analysis covers 744 independent creators with known subscriber counts and verified cross-platform resolution (256 AU-cited, 488 uncited; 6,656 videos: 391 cited, 6,265 uncited); ad-library checks span 779 resolved entities (37/57 cited with Meta Partnership Ads vs. 253/722 without). Within-creator SQLite paired tests cover 152 creators with both cited and uncited uploads: buying-intent titles 49.7% vs. 19.2% (2.60x, Wilcoxon p = 1.29e-10), chapters 39.2% vs. 22.5% (1.74x, p = 1.28e-06), description length median 1,244 vs. 677 chars (1.84x, p = 7.05e-07), median views 11,292 vs. 3,518 (3.21x, p = 1.02e-14). Metadata variance decomposition (5-fold CV): Creator-only AUC = 0.656 (McFadden R^2 = 0.039), Content-only AUC = 0.727 (R^2 = 0.087), Combined AUC = 0.754 (R^2 = 0.109). Resolved creator logistic regression odds ratios: log10(subs) OR = 0.84x, 2+ platforms OR = 2.27x (under 50K subs: 61.2% [85/139] vs. 26.3% [103/392]), Meta Partnership Ads OR = 2.90x (raw 64.9% [37/57] vs. 35.0% [253/722] across n = 779 resolved entities with ad-library checks), YouTube Partnership Ads eligible OR = 1.73x. Repeat citation volume across 1 vs. 4 platforms: 3.14 vs. 10.71 average total citations (3.41x).",
    "- Cross-Platform Social Enrichment: 403 live-verified profiles (290 Instagram: 129 cited vs. 161 uncited; 113 TikTok: 53 cited vs. 60 uncited) enriched from 418 unique resolved multi-platform handles. Instagram median followers 21,297 vs. 34,138 (Mann-Whitney p = 0.050), verified badge 27.1% vs. 16.1% (Fisher OR = 1.93x, p = 0.029). TikTok median followers 24,815 vs. 26,632 (p = 0.888), verified badge 32.1% vs. 15.0% (Fisher OR = 2.68x, p = 0.043).",
    "- Gemini Decision Multimodal Study: 120 paired YouTube videos selected (30 within-creator pairs + 30 between-creator pairs matched on vertical and log10 subscriber tier); 113 scored cleanly natively via gemini-decision-1 (low video resolution, 0 output tokens, 7 calibrated 0–3 rubric score dimensions + 1 binary commercial probability), yielding 28 complete within-creator pairs and 25 complete between-creator pairs. Within-creator paired Wilcoxon tests: direct-answer structure 51.9% vs. 26.2% (d = +1.19, 82.1% win, p = 9.40e-06), specificity & trade-offs 61.5% vs. 38.0% (d = +1.10, 75.0% win, p = 1.20e-04), physical-world proof 53.6% vs. 32.6% (d = +0.66, 64.3% win, p = 0.015), production polish 78.8% vs. 77.8% (d = +0.08, 50.0% win, p = 0.728), perceived authenticity 51.1% vs. 54.3% (d = -0.15, p = 0.305). Between-creator matched pairs: direct-answer structure 52.2% vs. 33.4% (d = +0.79, 76.0% win, p = 0.0025), on-screen social status 61.2% vs. 48.7% (d = +0.67, 68.0% win, p = 0.0115). Pooled multimodal (57 cited vs. 56 uncited): domain authority 63.3% vs. 53.5% (d = +0.43, Mann-Whitney p = 0.0148), perceived authenticity 54.2% vs. 55.0% (d = -0.04, p = 0.636), commercial/sponsored probability 41.8% vs. 30.4% (d = +0.45, p = 0.049). Between-creator 5-fold CV predictive accuracy: Content Craft only AUC = 0.693, All Creator Signals AUC = 0.732, Combined AUC = 0.818 (all 113 videos: Content Craft AUC = 0.745, Combined AUC = 0.800).",
    "- Inside the Frame Audio vs. Vision Pilot (Travel & Auto): 20 matched within-creator Australian YouTube pairs (40 videos: 10 Travel, 10 Auto; 16 clean long-form matched pairs where both videos >= 3 min after excluding 4 short controls), transcribed verbatim via openai/whisper-large-v3-turbo and visually audited across 8 chronological keyframes per video via Qwen2.5-VL-3B-Instruct. Long-form paired sign tests (N = 16): spoken comparison cues 0.30/min vs. 0.13/min (2.3x, 12W/1T/3L = 80% non-tied win rate, p = 0.035; full N = 20: 84% win, p = 0.004; Travel 2.6x, Auto 2.1x), chapter count 10.4 vs. 8.8 (12W/0T/4L = 75% win, p = 0.077; full N = 20: 9.6 vs. 7.1, p = 0.012) despite shorter mean duration (16.9 min vs. 20.0 min). Visual layer metrics showed no separation (product-proof frames 2.94/8 vs. 2.75/8, p = 0.388; on-screen spec/price overlays 12% vs. 12%, p = 1.000; brand visibility 88% vs. 88%, p = 1.000); visual nulls are directional at pilot sample size.",
    "",
  ].join("\n");
}

const CONTENT_OR_CREATOR_BODY = `  <h1>Content or creator: what actually wins an AI citation?</h1>
  <p class="essay-lead">Ben Jones of Sundogs asked how much the video itself versus the creator behind it determines an AI citation. Across 2,409 Australian cited videos, 403 social profiles, and 113 videos scored by Gemini Decision, both matter—just not for the reasons most influencer decks claim.</p>
  <div class="essay-meta">
    <span>Jack Smyth · Brandtech Australia</span>
    <span>December 2026</span>
    <a href="/content-or-creator.md">Read as Markdown (.md)</a>
    <a href="/back-2-brand">Companion: Back 2 Brand →</a>
    <a href="/ai-smoothing">Companion: The AI Smoothing Test →</a>
  </div>

  <p>Recently, Ben Jones of <a href="https://sundogs.io/" rel="noopener">Sundogs</a> asked me the question every marketer funding a creator programme is quietly wrestling with: <strong>how much does the content itself—versus the creator behind it—determine whether an AI cites a video?</strong></p>

  <p>I will confess my bias before we look at a single chart. I hoped the answer was <em>both</em>. At Brandtech Australia, we have been building an Australian creator graph, and the whole strategic bet rests on whether there are durable, repeatable properties in a creator—authority, authenticity, or cross-platform social status—that lift citation odds alongside the craft of an individual upload. If it were pure content roulette, you could never build a roster. If it were pure celebrity, smaller brands would be sidelined.</p>

  <p>Hope is not a methodology. So we put Ben’s question to three layers of Australian evidence, keeping every brand anonymised while preserving the six verticals they sit in (<strong>Grocery &amp; Food</strong>, <strong>Travel &amp; Airlines</strong>, <strong>Beauty &amp; Skincare</strong>, <strong>Liquor &amp; Beverages</strong>, <strong>Finance &amp; Insurance</strong>, and <strong>Auto &amp; Tech</strong>):</p>

  <ul>
    <li><strong>The full Australian corpus:</strong> <strong>2,409 AI-cited YouTube videos</strong> across <strong>1,732 independent creators</strong> and 38 anonymised brands, benchmarked against thousands of uncited uploads from the same channels and uncited peers.</li>
    <li><strong>Cross-platform social status:</strong> <strong>403 live-enriched Instagram and TikTok profiles</strong> linked to our resolved YouTube creator entities, testing follower reach, blue-tick verification, and multi-platform footprint.</li>
    <li><strong>Scaled multimodal scoring:</strong> <strong>113 paired YouTube videos</strong> scored natively by <strong>Gemini Decision</strong> across seven calibrated dimensions—yielding <em>28 complete within-creator pairs</em> (a creator’s cited video versus their own uncited upload) and <em>25 complete between-creator pairs</em> (a cited creator matched head-to-head against a never-cited peer in the same vertical and subscriber tier).</li>
  </ul>

  <p class="punch">The verdict is clean: content is the gatekeeper, and the creator is the multiplier.</p>

  <h2>1. Same creator, different video: answer architecture beats polish</h2>
  <p>If creator fame did all the work, a cited creator’s uncited videos would look much like their cited ones. They do not.</p>
  <p>When we held the creator 100% constant—feeding <strong>Gemini Decision</strong> 28 complete cited-versus-uncited pairs from the exact same Australian creators—three content-craft signals jumped off the screen:</p>
  <ul>
    <li><strong>Direct-answer structure (+26 points):</strong> Cited videos scored <strong>52%</strong> versus <strong>26%</strong> for the same creator’s uncited uploads, winning <strong>82%</strong> of head-to-head pairs.</li>
    <li><strong>Specificity and trade-offs (+24 points):</strong> Concrete prices, specs, ingredients, and candid pros and cons scored <strong>62%</strong> versus <strong>38%</strong>, winning <strong>75%</strong> of pairs.</li>
    <li><strong>Physical-world proof (+21 points):</strong> Hands-on product testing and live demonstration scored <strong>54%</strong> versus <strong>33%</strong>, winning <strong>64%</strong> of pairs.</li>
  </ul>
  <p>Now look at the two things creative briefs obsess over that moved the needle by exactly nothing:</p>
  <ul>
    <li><strong>Production polish and audio-visual clarity:</strong> <strong>79%</strong> versus <strong>78%</strong>—a literal <strong>50%</strong> coin flip.</li>
    <li><strong>Perceived unscripted authenticity:</strong> <strong>51%</strong> versus <strong>54%</strong> within the same creator, and <strong>54%</strong> versus <strong>55%</strong> across the entire 113-video cohort.</li>
  </ul>

  <figure class="essay-fig">
    <img src="/lab/content-or-creator/gif_1_same_creator_different_video.gif" alt="Animated dumbbell chart comparing Gemini Decision scores on AI-cited versus uncited videos from the exact same Australian creators: direct-answer structure rises from 26% to 52% (82% pair win rate), specificity from 38% to 62%, physical-world proof from 33% to 54%, while production polish (78% vs 79%) and perceived authenticity (54% vs 51%) stay flat." width="1200" height="460" loading="eager">
    <figcaption>Exhibit 1 · Brandtech Field Lab (Gemini Decision multimodal within-creator pairs, n = 28 complete pairs from 113 scored videos). Holding the creator constant, answer structure and trade-offs align strongly with citation while studio polish and raw authenticity sit flat.</figcaption>
  </figure>

  <p>Our full database confirms the same pattern at scale. Across <strong>152 paired Australian creators</strong> with both cited and uncited uploads, cited videos carry <strong>2.6×</strong> more buying-intent titles (review, comparison, or how-to framing: <strong>50%</strong> vs. <strong>19%</strong>), <strong>1.7×</strong> more chapter timestamps (<strong>39%</strong> vs. <strong>23%</strong>), <strong>1.8×</strong> longer descriptions, and <strong>3.2×</strong> higher median views.</p>
  <p>When we went one layer deeper—separating spoken audio from visual frames in a 16-pair long-form Travel and Auto pilot—a clear pattern stood out. Once both uploads were long-form videos by the same creator (not a review versus a lifestyle vlog), product B-roll, brand visibility, and on-screen spec overlays did not separate cited from uncited videos at pilot sample size. What did was <strong>spoken comparison language</strong> (<em>“versus”</em>, <em>“compared to”</em>, <em>“worth it”</em>, <em>“pros and cons”</em>), appearing roughly <strong>2.3 times as often</strong> in cited videos (<strong>0.30 vs. 0.13 per minute</strong>, winning <strong>80%</strong> of decided pairs), paired with tighter chaptering (<strong>10.4 vs. 8.8 chapters</strong>) in videos <strong>3.1 minutes shorter</strong>.</p>
  <p class="punch">In this pilot, spoken trade-offs and chapter structure separated cited uploads, while visual B-roll and unscripted vlog feel showed no separation at pilot sample size.</p>

  <h2>2. Legitimacy beats fame: cross-platform verification over follower count</h2>
  <p>So if content is the gatekeeper, does the creator behind the camera matter at all? Yes—but almost every agency is measuring the wrong creator metric.</p>
  <p>Start with the biggest myth in influencer planning: <strong>reach buys citations.</strong> Across our <strong>403 enriched Instagram and TikTok profiles</strong>, AI-cited creators actually had <em>smaller or equal</em> median followings than uncited peers (Instagram <strong>21.3K</strong> vs. <strong>34.1K</strong>; TikTok <strong>24.8K</strong> vs. <strong>26.6K</strong>). And once you control for multi-platform presence and paid backing across 744 resolved entities with known subscriber counts, raw YouTube subscriber count shows zero positive lift (<strong>0.84×</strong> odds).</p>
  <p>What separates cited creators from uncited peers is not raw fame. It is <strong>cross-platform legitimacy</strong>:</p>
  <ul>
    <li><strong>Multi-platform entity footprint (2.3× odds):</strong> Creators active across two or more platforms showed <strong>2.3×</strong> higher citation odds overall. Among smaller creators under 50K YouTube subscribers, multi-platform presence corresponded to a <strong>61%</strong> versus <strong>26%</strong> citation rate. Creators present across all four platforms—YouTube, Instagram, TikTok, and Facebook—averaged <strong>3.4×</strong> higher total AI citation volume than single-platform peers.</li>
    <li><strong>Blue-tick verification (1.9× to 2.7× odds):</strong> An Instagram verified badge corresponded to <strong>1.9×</strong> citation odds (<strong>27%</strong> vs. <strong>16%</strong>). A TikTok verified badge corresponded to <strong>2.7×</strong> citation odds (<strong>32%</strong> vs. <strong>15%</strong>).</li>
    <li><strong>On-screen status and specialist authority:</strong> In head-to-head matched pairs (same vertical, same subscriber tier), Gemini Decision scored cited creators significantly higher on established <strong>social status</strong> (<strong>61%</strong> vs. <strong>49%</strong>, winning <strong>68%</strong> of pairs) and across the full 113-video cohort on <strong>domain authority</strong> (<strong>63%</strong> vs. <strong>54%</strong>).</li>
  </ul>

  <figure class="essay-fig">
    <img src="/lab/content-or-creator/gif_2_legitimacy_not_fame.gif" alt="Animated horizontal bar chart comparing creator citation odds ratios and volume multipliers against a 1.0x baseline: 4-platform average citation volume 3.4x, TikTok verified badge 2.7x odds, multi-platform presence 2.3x odds, Instagram verified badge 1.9x odds, versus raw YouTube subscriber count at 0.84x odds (no lift)." width="1200" height="460" loading="lazy">
    <figcaption>Exhibit 2 · Brandtech Field Lab (AU resolved creator entities with known subscribers, n = 744; live-enriched IG/TikTok profiles, n = 403). Cross-platform legitimacy and verification align with higher citation odds and volume; raw subscriber count does not.</figcaption>
  </figure>

  <p>Look at the multi-platform specialists sitting at the top of our multimodal scores—from <strong>Vincenzo’s Plate</strong> in Grocery &amp; Food (over a million subscribers) right down to <strong>Dave Do Travel</strong> in Travel &amp; Airlines (under 10K YouTube subscribers, active across all four platforms). Their advantage is not an accidental viral hit or mega-reach. They show up across YouTube, Instagram, and TikTok as unmistakable category specialists, and then pair that reputation with structured, hands-on product tests.</p>
  <p class="punch">Follower count is a vanity proxy. Cross-platform verification and specialist authority are the real creator moat.</p>

  <h2>3. Why it is both—and why commercial creators are not penalised</h2>
  <p>When we put both halves into the same predictive model across our matched between-creator pairs (same vertical, same subscriber tier; 25 complete pairs / 55 videos), the answer to Ben’s question stops being philosophical:</p>
  <ul>
    <li><strong>Content craft alone</strong> separates cited from uncited creators at <strong>0.69</strong> predictive accuracy (AUC, where 0.50 is a coin flip).</li>
    <li><strong>Creator status alone</strong> (on-screen authority and social status plus cross-platform legitimacy) reaches <strong>0.73</strong>.</li>
    <li><strong>Combining both jumps to 0.82</strong>—a decisive step change neither half can reach on its own.</li>
  </ul>
  <p>And just like we saw in <a href="/back-2-brand"><em>Back 2 Brand</em></a>, commercially backed creators sit right at the centre of that pattern. Across <strong>779 resolved entities with ad-library checks</strong>, Australian creators running <strong>Meta Partnership Ads</strong> showed <strong>2.9× higher YouTube citation odds</strong> than peers without them (<strong>64.9%</strong> vs. <strong>35.0%</strong> raw, holding at <strong>2.9×</strong> odds after controlling for subscribers and platform count). Independently, Gemini Decision scored cited videos higher on commercial or sponsored probability (<strong>42%</strong> vs. <strong>30%</strong>)—detecting the same commercial pattern directly from the video itself.</p>

  <figure class="essay-fig">
    <img src="/lab/content-or-creator/gif_3_both_plus_budget.gif" alt="Two-panel animated chart: left panel shows predictive accuracy (AUC) rising from 0.69 (content craft alone) and 0.73 (creator status alone) to 0.82 (content plus creator); right panel shows YouTube AI citation rate across 779 resolved entities with ad-library checks: 35.0% without Meta Partnership Ads versus 64.9% with them (2.9x odds, observational)." width="1200" height="460" loading="lazy">
    <figcaption>Exhibit 3 · Brandtech Field Lab (matched between-creator multimodal cohort, n = 55 videos / 25 complete pairs; resolved AU entities with ad-library checks, n = 779). Combining content craft and creator legitimacy lifts predictive accuracy to 0.82, while creators running Meta Partnership Ads show 2.9× higher YouTube citation odds (observational association, not established causality).</figcaption>
  </figure>

  <p>To be clear: <strong>this observational study did not establish that models access, crawl, or reward Meta ads.</strong> One plausible interpretation of that <strong>2.9×</strong> odds ratio is a <strong>commercial selection signal</strong>—brands funding Meta Partnership Ads may already be vetting and backing the same multi-platform, pro-grade specialists whose structured YouTube reviews AI surfaces. Either way, the pattern challenges the persistent myth that AI engines penalise commercial creators.</p>
  <p class="punch">Good content gets a video into the retrieval window. A legitimate, commercially serious creator keeps the brand there.</p>

  <h2>Three GEM rules for scaling a creator graph</h2>
  <p>If you are moving from ad-hoc influencer seeding—or organic GEO checklists—into disciplined <strong>Generative Engine Marketing (GEM)</strong>, the Australian data hands you three clear operating rules:</p>
  <ol>
    <li><strong>Recruit verified, multi-platform specialists over mega-reach generalists.</strong> In our sampled cohort, a verified specialist with 30K followers across YouTube, Instagram, and TikTok consistently outperformed a 300K single-platform lifestyle account.</li>
    <li><strong>Brief for spoken trade-offs, answer architecture, and chapters—not polish.</strong> Put your brief behind clear buyer questions, hands-on proof, explicit spoken comparisons, and chapter structure—and stop paying a premium for studio gloss or unbriefed “authenticity.”</li>
    <li><strong>Back proven creator proof with Partnership Ads.</strong> YouTube and Meta Partnership Ads are not a proven direct lever for AI citations—they scale human commercial reach behind the same specialist proof AI is already citing.</li>
  </ol>

  <p>Ben’s question was the right one because it forces marketers to stop guessing where the budget goes. You do not choose between the creator and the content. You pick the right multi-platform specialist, brief the answer architecture cleanly, and put commercial media behind the proof.</p>

  <div class="essay-method">
    <details>
      <summary>Methodology &amp; data transparency</summary>
      <ul>
        <li><strong>Australian Creator Graph (Share of Model):</strong> 2,409 Australian AI-cited YouTube videos across 1,732 independent creators and 38 anonymised brands spanning six primary verticals (Grocery &amp; Food, Travel &amp; Airlines, Beauty &amp; Skincare, Liquor &amp; Beverages, Finance &amp; Insurance, Auto &amp; Tech). Official brand channels are excluded to avoid denominator confounding. Resolved-entity analysis covers 744 independent creators with known subscriber counts and verified 4-platform identity resolution (256 AU-cited, 488 uncited; 6,656 videos: 391 cited, 6,265 uncited). Within-creator SQLite paired tests cover 152 creators with both cited and uncited uploads: buying-intent titles 49.7% vs. 19.2% (2.60×, Wilcoxon p = 1.29e-10), chapters 39.2% vs. 22.5% (1.74×, p = 1.28e-06), description length median 1,244 vs. 677 chars (1.84×, p = 7.05e-07), median views 11,292 vs. 3,518 (3.21×, p = 1.02e-14). Metadata variance decomposition (5-fold CV): Creator-only AUC = 0.656 (McFadden R² = 0.039), Content-only AUC = 0.727 (R² = 0.087), Combined AUC = 0.754 (R² = 0.109). Resolved creator logistic regression odds ratios: log10(subs) OR = 0.84×, 2+ platforms OR = 2.27× (under 50K subs: 61.2% [85/139] vs. 26.3% [103/392]), Meta Partnership Ads OR = 2.90× (raw 64.9% [37/57] vs. 35.0% [253/722] across n = 779 resolved entities with ad-library checks), YouTube Partnership Ads eligible OR = 1.73×. Repeat citation volume across 1 vs. 4 platforms: 3.14 vs. 10.71 average total citations (3.41×).</li>
        <li><strong>Cross-Platform Social Enrichment:</strong> 403 live-verified public profiles (290 Instagram: 129 cited vs. 161 uncited; 113 TikTok: 53 cited vs. 60 uncited) enriched from 418 unique resolved multi-platform handles. Instagram median followers 21,297 vs. 34,138 (Mann-Whitney p = 0.050), verified badge 27.1% vs. 16.1% (Fisher OR = 1.93×, p = 0.029). TikTok median followers 24,815 vs. 26,632 (p = 0.888), verified badge 32.1% vs. 15.0% (Fisher OR = 2.68×, p = 0.043).</li>
        <li><strong>Gemini Decision Multimodal Study:</strong> 120 paired YouTube videos selected (30 within-creator pairs + 30 between-creator pairs matched on vertical and log10 subscriber tier); 113 scored cleanly natively via <code>gemini-decision-1</code> (low video resolution, 0 output tokens, seven calibrated 0–3 rubric score dimensions + one binary commercial probability), yielding 28 complete within-creator pairs and 25 complete between-creator pairs (n = 55 between-creator videos). Within-creator paired Wilcoxon tests: direct-answer structure 51.9% vs. 26.2% (d = +1.19, 82.1% win, p = 9.40e-06), specificity &amp; trade-offs 61.5% vs. 38.0% (d = +1.10, 75.0% win, p = 1.20e-04), physical-world proof 53.6% vs. 32.6% (d = +0.66, 64.3% win, p = 0.015), production polish 78.8% vs. 77.8% (d = +0.08, 50.0% win, p = 0.728), perceived authenticity 51.1% vs. 54.3% (d = -0.15, p = 0.305). Between-creator matched pairs: direct-answer structure 52.2% vs. 33.4% (d = +0.79, 76.0% win, p = 0.0025), on-screen social status 61.2% vs. 48.7% (d = +0.67, 68.0% win, p = 0.0115). Pooled multimodal (57 cited vs. 56 uncited): domain authority 63.3% vs. 53.5% (d = +0.43, Mann-Whitney p = 0.0148), perceived authenticity 54.2% vs. 55.0% (d = -0.04, p = 0.636), commercial/sponsored probability 41.8% vs. 30.4% (d = +0.45, p = 0.049). Between-creator 5-fold CV predictive accuracy: Content Craft only AUC = 0.693, All Creator Signals AUC = 0.732, Combined AUC = 0.818 (all 113 videos: Content Craft AUC = 0.745, Combined AUC = 0.800).</li>
        <li><strong>Inside the Frame Audio vs. Vision Pilot (Travel &amp; Auto):</strong> 20 matched within-creator Australian YouTube pairs (40 videos: 10 Travel, 10 Auto; 16 clean long-form matched pairs where both videos ≥ 3 min after excluding 4 short controls), transcribed verbatim via <code>openai/whisper-large-v3-turbo</code> and visually audited across 8 chronological keyframes per video via <code>Qwen2.5-VL-3B-Instruct</code>. Long-form paired sign tests (N = 16): spoken comparison cues 0.30/min vs. 0.13/min (2.3×, 12W/1T/3L = 80% non-tied win rate, p = 0.035; full N = 20: 84% win, p = 0.004; Travel 2.6×, Auto 2.1×), chapter count 10.4 vs. 8.8 (12W/0T/4L = 75% win, p = 0.077; full N = 20: 9.6 vs. 7.1, p = 0.012) despite shorter mean duration (16.9 min vs. 20.0 min). Visual layer metrics showed no separation (product-proof frames 2.94/8 vs. 2.75/8, p = 0.388; on-screen spec/price overlays 12% vs. 12%, p = 1.000; brand visibility 88% vs. 88%, p = 1.000); visual nulls are directional at pilot sample size.</li>
      </ul>
    </details>
  </div>

  <aside class="essay-foot-cta">
    <p><strong>Building a creator strategy for AI discovery?</strong> Connect on LinkedIn or query this site’s read-only MCP endpoint at <code>/mcp</code>.</p>
    <a class="btn" href="https://linkedin.com/in/jtsmyth" rel="noopener">Connect on LinkedIn →</a>
  </aside>`;

export function registerContentOrCreator(app: express.Express, origin: (req: express.Request) => string) {
  registerEssay(app, origin, {
    path: "/content-or-creator",
    title: "Content or creator: what actually wins an AI citation? · Jack Smyth",
    description:
      "Across 2,409 AU videos and 403 social profiles: direct-answer structure wins 82% of within-creator pairs, multi-platform presence shows 2.3x odds, and commercially backed creators appear observationally alongside cited cohorts.",
    agentSpec:
      "ESSAY: Content or creator: what actually wins an AI citation? · AUDITED AU DATASETS: n=2,409 AI-cited videos (38 anonymised brands), n=403 IG/TikTok profiles, n=113 Gemini Decision videos · MARKDOWN: /content-or-creator.md",
    markdown: contentOrCreatorMarkdown,
    bodyHtml: CONTENT_OR_CREATOR_BODY,
  });
}
