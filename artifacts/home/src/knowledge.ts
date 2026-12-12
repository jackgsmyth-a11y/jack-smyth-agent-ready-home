import { EXPERIMENTS } from "./experiment-catalog.js";
// Single source of truth for the website, llms.txt, JSON-LD, knowledge.json and the MCP server.
// Every claim is tagged: "quote" (verbatim), "paraphrase" (of a cited source), "observed" (Jack's own
// published empirical study), "reported" (a figure stated by a source, not independently verified),
// "interpreted" (editorial synthesis across Jack's published pieces), or "synthesis" (our reading; never Jack's words).

export type Bet = "differentiation" | "multimodality" | "anticipation";
export type Kind = "quote" | "paraphrase" | "observed" | "reported" | "interpreted" | "synthesis";

export interface Source {
  id: string;
  title: string;
  url: string;
  publisher: string;
  date?: string;
  type: "article" | "talk" | "interview" | "profile" | "research" | "podcast" | "press";
}

export interface Claim {
  id: string;
  bet: Bet | "identity";
  lenses?: ("compression" | "selection" | "expansion" | "translation")[];
  era?: "2026";
  kind: Kind;
  text: string;
  sources: string[];
  superseded_2025_note?: string;
}

export interface Work {
  id: string;
  title: string;
  type: "experiment" | "app" | "writing" | "talk" | "research" | "product";
  bet: Bet;
  summary: string;
  humanSummary?: string;
  url?: string;
  status: "documented" | "owner-reported" | "pending-details";
  sources: string[];
  authors?: string[];
  relationship?: string;
  provenanceNote?: string;
  access?: "subscriber-only" | "paywalled";
  hosting?: "replit" | "native-google-cloud";
  service_url?: string;
  experiment?: (typeof EXPERIMENTS)[number];
}

export const SITE = {
  name: "Jack Smyth",
  tagline: "How machines see brands — build brands that people want and machines understand.",
  shortSummary:
    "AI assistants are not a separate audience; they are the medium billions look through. Models compress copy, cite independent creators over brand channels, and compose answers from every asset as a brief. Skip GEO site-flattening: Jack Smyth's Generative Engine Marketing (GEM) funds brand media, creator partnership ads, and retail or category ecosystems.",
  thesisBullets: [
    "**One human audience, mediated by machines:** In 2025 Jack Smyth called AI agents the most important audience brands will never meet; his current thesis refines that view—assistants are the medium billions look through monthly via Google AI Overviews (1.5B–2B+ monthly users) and conversational chat, so a brand is only as strong as what a machine can see in it.",
    "**Filter and active editor (every asset becomes a brief):** In McLuhan's terms, AI is not a passive filing cabinet—it acts as both a filter and an active editor composing answers on the fly (an INTERPRETED worldview informed by AU Meta Muse routing and repeat-run instability in `ev-selection-muse-retail` and `ev-selection-muse-instability`; fixed-brand copy re-composition across personas remains an open test). Every product page, creator clip, and brand film supplies footage the machine composes from ('You don't control that edit. You control the footage.').",
    "**Equity at substitution & GEM > GEO:** Brand equity cashes out when a shopper refuses a cheaper AI-suggested substitute (unproven in practice until the planned RMIT choice study runs). Rather than flattening websites into machine-readable prose, Generative Engine Marketing (GEM) funds brand media, creator partnership ads, and handoff ecosystems (retail media for FMCG/DTC; category review and partner ecosystems for B2B/SaaS).",
  ],
  thesis:
    "In 2025 Jack Smyth called AI agents the most important audience brands will never meet; his current thesis refines that view: assistants are not a separate audience—they are the medium billions look through monthly via Google AI Overviews (1.5B–2B+ monthly users) and conversational chat, so a brand is only as strong as what a machine can see in it. In McLuhan's terms, AI is not a passive filing cabinet—it acts as both a filter and an active editor composing answers on the fly (an INTERPRETED worldview informed by AU Meta Muse buyer-context routing and repeat-run instability; fixed-brand copy re-composition across personas remains an open test), making every product page, creator clip, and brand film a brief supplying footage worth composing from ('You don't control that edit. You control the footage.'). Because brand equity cashes out at substitution (unproven until the planned RMIT choice study runs), Jack frames the discipline as Generative Engine Marketing (GEM), not GEO checklists: invest across brand media, creator partnership ads, and retail or category handoff ecosystems.",
  canonicalNote:
    "Source-backed profile of Jack Smyth's public work and published positions, structured for people and AI agents.",
};

export const SIGNATURE_LINES: { quote: string; context: string; source_url: string }[] = [
  {
    quote: "Hope is not a methodology.",
    context: "Why Jack Smyth tests brand-and-AI assumptions empirically instead of guessing.",
    source_url: "https://jacksmyth.fyi/content-or-creator",
  },
  {
    quote: "Your own domain is a claim.",
    context: "Why independent creators demonstrating physical-world proof dominate AI citations over brand channels.",
    source_url: "https://jacksmyth.fyi/back-2-brand",
  },
  {
    quote: "The most useful thing a brand can say is something worth having someone else say.",
    context: "Why third-party proof sits at the heart of Selection and Generative Engine Marketing.",
    source_url: "https://jacksmyth.fyi/",
  },
  {
    quote: "You don't control that edit. You control the footage.",
    context: "Why every product page, creator clip, and brand film becomes a brief the machine composes from.",
    source_url: "https://jacksmyth.fyi/",
  },
  {
    quote: "congratulations—you just turned your brand into UK Breakdown Cover.",
    context: "Jack Smyth's warning against flattening distinctive brand copy into bland, machine-readable SEO/GEO prose.",
    source_url: "https://jacksmyth.fyi/ai-smoothing",
  },
  {
    quote: "Lovely, if you sell mattresses.",
    context: "Jack Smyth's dry Australian reality check on early US DTC agentic-commerce claims versus everyday supermarket CPG.",
    source_url: "https://jacksmyth.fyi/back-2-brand",
  },
];

export const SOURCES: Source[] = [
  { id: "s-li", title: "Jack Smyth, Country Lead: Australia, The Brandtech Group (LinkedIn)", url: "https://linkedin.com/in/jtsmyth", publisher: "LinkedIn", type: "profile" },
  { id: "s-cta", title: "Jack Smyth — Highly Commended, Tech Leader of the Year (Campaign Tech Awards 2025)", url: "https://www.campaignlive.co.uk/article/campaign-tech-awards-winners-2025-tech-leader-of-the-year/4pcy126j4fsx4tt63v8a627a4a", publisher: "Campaign Tech Awards 2025 (Highly Commended)", date: "2025", type: "profile" },
  { id: "s-brxnd-talk", title: "The Most Important Audience You'll Never Meet (BRXND LA 2025)", url: "https://www.youtube.com/watch?v=MHm_zAgki1s", publisher: "BRXND", date: "2025-02-06", type: "talk" },
  { id: "s-brxnd-session", title: "Share of Model (BRXND LA 2025 session)", url: "https://www.brxnd.ai/sessions/share-of-model", publisher: "BRXND", date: "2025-02-06", type: "talk" },
  { id: "s-brxnd-tt", title: "Tokens & Tactics #13: Using AI to Watch AI Work", url: "https://newsletter.brxnd.ai/p/tokens-and-tactics-13-using-ai-to", publisher: "BRXND Dispatch", date: "2025-09-09", type: "interview" },
  { id: "s-drum-b2a", title: "The B2A revolution: why your brand must win over AI agents", url: "https://www.thedrum.com/open-mic/the-b2a-revolution-why-your-brand-must-win-over-ai-agents", publisher: "The Drum", date: "2025-06-11", type: "article" },
  { id: "s-drum-gem", title: "From GEO to GEM: why CMOs need to think bigger about AI visibility", url: "https://www.thedrum.com/industry-insight/from-geo-to-gem-why-cmos-need-to-think-bigger-about-ai-visibility", publisher: "The Drum", type: "article" },
  { id: "s-drum-pod", title: "As 'agentic AI' dawns, who owns the future?", url: "https://www.thedrum.com/podcast/as-agentic-ai-dawns-who-owns-the-future", publisher: "The Drum", type: "podcast" },
  { id: "s-drum-hire", title: "Brandtech Media hires Jack Smyth as partner to lead Web3, metaverse and gaming strategies", url: "https://www.thedrum.com/profile/the-brandtech-group/article/brandtech-media-hires-jack-smyth-as-partner-to-lead-web3-metaverse-and-gaming-strategies", publisher: "The Drum", date: "2022-05-17", type: "press" },
  { id: "s-btg-yt", title: "YouTube in AI: How the world's AI engines are learning to recommend video", url: "https://thebrandtechgroup.com/youtube-in-ai", publisher: "The Brandtech Group", date: "2026-07", type: "article" },
  { id: "s-hs", title: "Building a brand in the artificial intelligence era: Generative engine marketing (Journal of Brand Strategy 14(4), with John Dawson)", url: "https://doi.org/10.69554/TGWX4999", publisher: "Journal of Brand Strategy", date: "2025", type: "research" },
  { id: "s-mi3", title: "Jellyfish unveils Share of Model platform: a new frontier in gen AI marketing", url: "https://www.mi-3.com.au/05-12-2024/jellyfish-unveils-share-modeltm-platform-new-frontier-gen-ai-marketing", publisher: "Mi3", date: "2024-12-05", type: "press" },
  { id: "s-jf-som", title: "AI is influencing consumer behavior, so the way LLMs 'think' about your brand is more important than ever", url: "https://www.jellyfish.com/en-us/news/jellyfish-launches-the-share-of-model-platform", publisher: "Jellyfish", date: "2024-12-05", type: "press" },
  { id: "s-tp3", title: "Managing Marketing: Unlocking the Power of Agentic AI for Brands", url: "https://www.trinityp3.com/podcasts/unlocking-the-power-of-agentic-ai-for-brands", publisher: "TrinityP3", date: "2026-02-17", type: "podcast" },
  { id: "s-owner", title: "Brief from Jack Smyth for this project", url: "about:owner-brief", publisher: "Jack Smyth (owner-supplied, unpublished)", type: "profile" },
  { id: "s-fwf", title: "Facts with Flair — live experiment", url: "https://jacksmyth.fyi/experiments/facts-with-flair", publisher: "Jack Smyth", type: "profile" },
  { id: "s-lb", title: "Leaderbored — guide for creative agents", url: "https://jacksmyth.fyi/experiments/leaderbored.md", publisher: "Jack Smyth", type: "profile" },
  { id: "s-hbr-2025", title: "Forget What You Know About Search. Optimize Your Brand for LLMs.", url: "https://hbr.org/2025/06/forget-what-you-know-about-seo-heres-how-to-optimize-your-brand-for-llms", publisher: "Harvard Business Review", date: "2025-06-04", type: "article" },
  { id: "s-hbr-2026", title: "LLMs Misunderstand Luxury Brands. Here’s How to Optimize Your Content Strategy for AI.", url: "https://hbr.org/2026/06/llms-misunderstand-luxury-brands-heres-how-to-optimize-your-content-strategy-for-ai", publisher: "Harvard Business Review", date: "2026-06-22", type: "article" },
  { id: "s-adweek", title: "Progressive Marketers Are Tracking a New Metric: Share of Model", url: "https://www.adweek.com/media/marketers-new-metric-share-of-model-llms/", publisher: "ADWEEK", date: "2024-03-11", type: "article" },
  { id: "s-mumbrella", title: "It's video, but not as we know it", url: "https://mumbrella.com.au/john-dawson-jack-smyth-newfronts-opinion-its-video-but-not-as-we-know-it-364220", publisher: "Mumbrella", date: "2016-05-04", type: "article" },
  { id: "s-disrupt", title: "Media Worth Your Attention — interview and transcript", url: "https://disruptorsco.com/media-worth-your-attention/", publisher: "Disruptors Co", type: "interview" },
  { id: "s-back-2-brand", title: "B2A is really Back 2 Brand — Australian empirical counter-manifesto", url: "https://jacksmyth.fyi/back-2-brand", publisher: "Jack Smyth", date: "2026-12-03", type: "article" },
  { id: "s-ai-smoothing", title: "The AI Smoothing Test — 10-category empirical study on brand distinction in LLMs", url: "https://jacksmyth.fyi/ai-smoothing", publisher: "Jack Smyth", date: "2026-12-03", type: "article" },
  { id: "s-content-or-creator", title: "Content or creator: what actually wins an AI citation? — Australian creator graph & Gemini Decision study", url: "https://jacksmyth.fyi/content-or-creator", publisher: "Jack Smyth", date: "2026-12-06", type: "article" },
  { id: "s-agent-audit", title: "Agent Audit — The Invisibility Test (agentaudit.com.au)", url: "https://agentaudit.com.au/", publisher: "Jack Smyth", date: "2026-12-03", type: "profile" },
];

export const CLAIMS: Claim[] = [
  // Identity
  { id: "id-1", bet: "identity", kind: "paraphrase", text: "Jack Smyth is Country Lead: Australia at The Brandtech Group (since August 2025).", sources: ["s-li", "s-tp3"] },
  { id: "id-2", bet: "identity", kind: "paraphrase", text: "Before that he was Chief Solutions Officer for AI, Planning and Insights (CSO:API) at Jellyfish, leading a global team of strategists, researchers and engineers.", sources: ["s-cta", "s-brxnd-session"] },
  { id: "id-3", bet: "identity", kind: "paraphrase", text: "He joined Brandtech Media as Partner in May 2022 to lead global planning, including Web3, metaverse and gaming strategy.", sources: ["s-drum-hire"] },
  { id: "id-4", bet: "identity", kind: "paraphrase", text: "Earlier roles listed on LinkedIn include Mindshare (Global Strategy Partner, then Creative Technology Officer) and Brandtech Consulting.", sources: ["s-li"] },
  { id: "id-5", bet: "identity", kind: "paraphrase", text: "He led development of the Share of Model platform (2024), which analyses how large language models perceive brands, and the Jellyfish Social Agents product.", sources: ["s-cta", "s-jf-som"] },
  { id: "id-6", bet: "identity", kind: "paraphrase", text: "He has spoken at BRXND, DMEXCO and the ANA, and co-authored a Journal of Brand Strategy paper on generative engine marketing.", sources: ["s-cta", "s-brxnd-session", "s-hs", "s-drum-pod"] },
  { id: "id-7", bet: "identity", kind: "paraphrase", text: "He describes his own work as solving big problems for brands, and builds proof-of-concept products himself, for example with Replit.", sources: ["s-brxnd-tt"] },

  // Differentiation
  { id: "d-1", bet: "differentiation", kind: "quote", text: "B2A is ‘brand-to-agent’ marketing.", sources: ["s-drum-b2a"] },
  { id: "d-2", bet: "differentiation", kind: "paraphrase", text: "In 2025 B2A essays and talks (an earlier two-audience framing, later refined into one human audience mediated by machines), Jack framed AI agents as becoming an audience in their own right—browsing, comparing brands, choosing products, and completing tasks—so brands had to be understandable to agents as well as people.", sources: ["s-drum-b2a", "s-brxnd-talk"] },
  { id: "d-3", bet: "differentiation", kind: "quote", text: "why would my agent choose you?", sources: ["s-drum-b2a"] },
  { id: "d-4", bet: "differentiation", kind: "paraphrase", text: "Analyse a brand from the agent's point of view (2025 B2A framing; refined in 2026 into one human audience mediated by machines): start at the point of purchase and work backwards to what an assistant would read, see, watch and compare.", sources: ["s-drum-b2a"], superseded_2025_note: "Legacy 2025 two-audience phrasing ('agent's point of view'); superseded in 2026 by Jack Smyth's current worldview: one human audience mediated by machines." },
  { id: "d-5", bet: "differentiation", kind: "paraphrase", text: "Share of Model measures how LLMs perceive brands using metrics such as mention rate, average position and category associations.", sources: ["s-hs", "s-jf-som"] },
  { id: "d-6", bet: "differentiation", kind: "quote", text: "Not ‘are we doing GEO?’ but ‘do we have a GEM strategy?’", sources: ["s-drum-gem"] },
  { id: "d-7", bet: "differentiation", lenses: ["selection", "translation"], era: "2026", kind: "interpreted", text: "Synthesising Jack Smyth's Back 2 Brand GEM budget triad with The Drum's From GEO to GEM ('organic, paid and earned' legs): Generative Engine Marketing (GEM) allocates budget across brand media (human desire that survives substitution), paid creator partnership ads (independent physical-world proof), and high-intent handoff ecosystems (retail shelves or category review platforms). Treating AI visibility as an organic technical-SEO checklist is too narrow.", sources: ["s-drum-gem", "s-hs", "s-back-2-brand"] },
  { id: "d-8", bet: "differentiation", lenses: ["selection"], era: "2026", kind: "observed", text: "Third-party voices account for the vast majority of what models cite (7-brand AU YouTube audit: 396 independent creators + 8 retailers/publishers out of 412 AI-cited videos; only 8 brand-owned — 'Your own domain is a claim'), so creator and earned strategy sits at the heart of GEM.", sources: ["s-drum-gem", "s-back-2-brand"] },
  { id: "d-9", bet: "differentiation", kind: "reported", text: "Conversion-rate improvements of up to 69% from optimising for agents browsing on behalf of customers (reported in The Drum, June 2025; unverified denominator), alongside a June 2025 Brandtech forecast of seven active agents per customer by 2026 in beauty, auto and travel (reported; unverified).", sources: ["s-drum-b2a"] },
  { id: "d-10", bet: "differentiation", lenses: ["compression", "selection", "translation"], era: "2026", kind: "synthesis", text: "Applied via Generative Engine Marketing (GEM, not GEO checklists): do NOT flatten your brand copy into a machine-readable encyclopedia ('congratulations—you just turned your brand into UK Breakdown Cover'). Instead, split investment across the GEM triad: (1) brand media to build human desire that survives substitution, (2) creator partnership ads to seed independent comparison proof, and (3) high-intent handoff ecosystems—while anchoring flagship pages to a concrete buying job and candid trade-off.", sources: ["s-drum-gem", "s-ai-smoothing", "s-back-2-brand"] },
  { id: "d-11", bet: "differentiation", lenses: ["selection", "translation"], era: "2026", kind: "observed", text: "In Jack Smyth's own sampled Australian data (245 Meta Muse runs / 111 unbranded grocery runs; 767 audited YouTube videos across 7 brands), mentioned isn't chosen—and even when named, the retailer often owns the hand-off: assistants routed 94.6% of unbranded grocery paths to Coles, Woolworths, or Aldi (2.8% in-chat checkout) while repeat runs shifted #1 picks on identical prompts (ev-selection-muse-instability). Buyer context shaped routing (Coles 85–92%, Woolworths 80–93%, Cramér's V = 0.85; 100% of generic insurance click-out links routed to comparison sites; ev-selection-muse-retail). In the 7-brand YouTube audit, only 8 of 412 AI-cited videos were brand-owned (396 independent creators + 8 retailers/publishers), and commercial-signal videos appeared at 26.5% vs. 10.7% among uncited peers (3.0x observational odds ratio, not established causal lift).", sources: ["s-back-2-brand"] },
  { id: "d-12", bet: "differentiation", lenses: ["compression"], era: "2026", kind: "observed", text: "In Jack Smyth's own 10-category study across 1,369 Share of Model LLM answers and 33 brand websites (44 rival pairs), 72% of the top-15 distinctive website words identified per brand were absent in sampled responses and 66% of rivals sounded closer in vocabulary to their direct competitor than to their own site—while rival tools in Design Tools showed 50% lower brand-to-brand lexical overlap in AI answers than on their own websites. Lexical absence is not proven semantic loss.", sources: ["s-ai-smoothing"] },

  // Multimodality
  { id: "m-1", bet: "multimodality", kind: "quote", text: "A paragraph of text tells an AI what a brand claims. A video can show it", sources: ["s-btg-yt"] },
  { id: "m-2", bet: "multimodality", kind: "paraphrase", text: "Brandtech's analysis of millions of local prompts found YouTube to be the platform AI engines recommend most, and the only video or social platform appearing in every category studied.", sources: ["s-btg-yt"] },
  { id: "m-3", bet: "multimodality", kind: "reported", text: "Reported figures: YouTube appears in more than 1 in 4 AI-generated answers across tracked categories, and about three in four cited YouTube links are long-form rather than Shorts; about 1 in 7 long-form citations point to an exact timestamp.", sources: ["s-btg-yt"] },
  { id: "m-4", bet: "multimodality", kind: "paraphrase", text: "Cited videos are structured like an answer before an AI touches them: comparisons, dated reviews and buying guides, with a clear question in the title and a direct verdict. Subscriber count mattered far less than structure.", sources: ["s-btg-yt"] },
  { id: "m-5", bet: "multimodality", kind: "paraphrase", text: "Strongest performers combine long-form video that gives AI something specific to cite, Shorts that build the audience, and brand content around both.", sources: ["s-btg-yt"] },
  { id: "m-6", bet: "multimodality", kind: "paraphrase", text: "The models behind agents can read text, view images, listen to audio and watch video, so multimodal brand assets are part of how agents evaluate you.", sources: ["s-drum-b2a"] },
  { id: "m-7", bet: "multimodality", kind: "paraphrase", text: "Jack uses one multimodal model to watch another AI service work, screen-recording an agent and asking Gemini to explain what it is doing.", sources: ["s-brxnd-tt"] },
  { id: "m-8", bet: "multimodality", lenses: ["expansion", "selection"], era: "2026", kind: "synthesis", text: "Applied via Expansion & Selection: back independent creators and brand videos structured around a concrete buyer question, spoken comparison trade-offs, chapter timestamps, and a direct verdict—noting that production polish alone sat flat (50%) and visual retrieval lift beyond transcribable speech remains unproven until The Transcript Blindfold Test runs.", sources: ["s-btg-yt", "s-content-or-creator"] },
  { id: "m-9", bet: "multimodality", lenses: ["selection", "expansion"], era: "2026", kind: "observed", text: "In Jack Smyth's own Australian creator-graph study (2,409 AI-cited videos across 38 anonymised brands, 403 live IG/TikTok profiles, and 113 videos scored by Gemini Decision), direct-answer structure won 82% of 28 within-creator pairs (production polish 50% and authenticity flat), multi-platform presence showed 2.3x odds (TikTok verified 2.7x, IG verified 1.9x, raw subscribers 0.84x), and creators running Meta Partnership Ads showed 2.9x higher YouTube citation odds (observational pattern; study did not establish that models accessed ads or rewarded paid status).", sources: ["s-content-or-creator"] },

  // Anticipation
  { id: "a-1", bet: "anticipation", kind: "quote", text: "Optimizing your CTAi, or call-to-agent, will become a core part of marketing.", sources: ["s-drum-b2a"] },
  { id: "a-2", bet: "anticipation", kind: "paraphrase", text: "Agents will increasingly act on customers' behalf, from simple commerce to holidays, cars, credit cards and mortgages; Amazon's Buy For Me and Perplexity's Buy With Pro were cited as early signs.", sources: ["s-drum-b2a"] },
  { id: "a-3", bet: "anticipation", kind: "paraphrase", text: "Agentic AI is framed as a new operating system for brands, creativity, growth and talent.", sources: ["s-tp3"] },
  { id: "a-4", bet: "anticipation", kind: "paraphrase", text: "Jellyfish Social Agents, pioneered under Jack's leadership, research, analyse and recommend social optimisations in minutes, using multimodal analysis of text, image, video and audio.", sources: ["s-cta"] },
  { id: "a-5", bet: "anticipation", kind: "paraphrase", text: "In 2018 Jack trained a model on a year of cricket matches to predict highlight moments and alert pay-per-view subscribers.", sources: ["s-brxnd-tt"] },
  { id: "a-6", bet: "anticipation", kind: "paraphrase", text: "With tools such as Replit and Stripe, he describes the shift from MVP to MVB, the minimum viable business, built in minutes.", sources: ["s-brxnd-tt"] },
  { id: "a-7", bet: "anticipation", kind: "paraphrase", text: "He built Agent Audit, a proof of concept that recommends website changes to improve shopping-agent conversion.", sources: ["s-brxnd-tt"] },
  { id: "a-8", bet: "anticipation", lenses: ["translation"], era: "2026", kind: "synthesis", text: "Applied via Translation: pair clean, read-only or human-approved structured product facts for AI-assisted click-through with real brand demand so assistants handle legwork accurately while the human keeps final brand choice and spend approval.", sources: ["s-drum-b2a", "s-back-2-brand"] },
];

export const WORKS: Work[] = [
  { id: "w-som", title: "Share of Model", type: "product", bet: "differentiation", summary: "Platform from Jellyfish that analyses how LLMs perceive brands, products and services. Jack led its 2024 development.", url: "https://shareofmodel.ai/", status: "documented", sources: ["s-cta", "s-jf-som", "s-mi3"] },
  { id: "w-gem-paper", title: "Building a brand in the artificial intelligence era: Generative engine marketing", type: "research", bet: "differentiation", summary: "Journal of Brand Strategy 14(4), 2025, with John Dawson. Introduces GEM as a framework for AI systems acting as gatekeepers, audiences and buyers.", url: "https://doi.org/10.69554/TGWX4999", status: "documented", sources: ["s-hs"], authors: ["Jack Smyth", "John Dawson"] },
  { id: "w-geo-gem", title: "From GEO to GEM", type: "writing", bet: "differentiation", summary: "The Drum: why AI visibility needs organic, paid and earned legs.", url: SOURCES.find((s) => s.id === "s-drum-gem")!.url, status: "documented", sources: ["s-drum-gem"], authors: ["Jack Smyth"] },
  { id: "w-b2a", title: "The B2A revolution", type: "writing", bet: "differentiation", summary: "The Drum (June 2025, earlier two-audience framing later refined into one human audience mediated by machines): introduces brand-to-agent (B2A) marketing, call-to-agent (CTAi) interfaces, and why brands must be legible to AI systems.", url: SOURCES.find((s) => s.id === "s-drum-b2a")!.url, status: "documented", sources: ["s-drum-b2a"], authors: ["Jack Smyth"] },
  { id: "w-back-2-brand", title: "B2A is really Back 2 Brand", type: "writing", bet: "differentiation", summary: "December 2026 Australian empirical synthesis extending Profound's B2A manifesto across 767 audited YouTube videos (7 brands) and 245 Meta Muse journeys: 94.6% of unbranded grocery paths routed to Coles, Woolworths, or Aldi (2.8% in-chat checkout), repeat runs shifted #1 picks (ev-selection-muse-instability), buyer context drove supermarket routing (85–92% Coles / 80–93% Woolworths, V = 0.85; 100% generic insurance links to comparison sites), only 8 of 412 AI-cited YouTube videos were brand-owned (396 independent creators + 8 retailers/publishers), and commercial-signal videos showed 3.0x observational odds (not established causal lift).", humanSummary: "Testing B2A in Australia across 767 YouTube videos and 245 Meta Muse runs: buyer-context supermarket routing, independent creator proof, and the GEM budget triad.", url: "/back-2-brand", status: "documented", sources: ["s-back-2-brand"], authors: ["Jack Smyth"] },
  { id: "w-ai-smoothing", title: "The AI Smoothing Test", type: "writing", bet: "differentiation", summary: "December 2026 Living Lab empirical study comparing 33 QA-verified brand websites against 1,369 Share of Model LLM responses across 10 categories (44 competitor pairs): 72% of the top-15 distinctive website words identified per brand were absent in sampled responses, rivals shared 1.52x more vocabulary (p <= 0.0001), 66% of pairs sat closer to rivals than their own websites, while rival tools in Design Tools showed 50% lower brand-to-brand lexical overlap in AI answers than on their own websites and UK Breakdown Cover was already flat on its own sites.", humanSummary: "Testing 1,369 live AI answers across 10 categories: 72% of distinctive website vocabulary was absent in sampled responses—yet functional software sharpened.", url: "/ai-smoothing", status: "documented", sources: ["s-ai-smoothing"], authors: ["Jack Smyth"] },
  { id: "w-content-or-creator", title: "Content or creator: what actually wins an AI citation?", type: "writing", bet: "multimodality", summary: "December 2026 Australian empirical study (2,409 AI-cited YouTube videos across 38 anonymised brands and 6 verticals, 403 live-enriched IG/TikTok profiles, and 113 paired videos scored natively by Gemini Decision): direct-answer structure won 82% of 28 within-creator pairs (d = +1.19; production polish flat at 50% and authenticity flat), multi-platform presence showed 2.27x odds (TikTok verified 2.68x, IG verified 1.93x, raw subscribers 0.84x), combined AUC reached 0.82, and creators running Meta Partnership Ads showed 2.90x higher YouTube citation odds (observational pattern; study did not establish that models accessed ads or rewarded paid status).", humanSummary: "Testing 2,409 Australian AI-cited videos, 403 social profiles, and 113 videos scored by Gemini Decision: direct-answer structure, multi-platform legitimacy, and observational commercial patterns.", url: "/content-or-creator", status: "documented", sources: ["s-content-or-creator"], authors: ["Jack Smyth"] },
  { id: "w-fwf", title: "Facts with Flair", type: "experiment", bet: "differentiation", summary: "Differentiation in practice, inside this site: the same product facts reframed around a clearer buying decision. Compare eight source-backed Australian retailer examples, then optimise a public product URL. Flint from Springboards (hosted service at pencil-product-copy.replit.app) drafts and reviews six QA gates. These are editorial illustrations, not measured ranking gains.", url: EXPERIMENTS[0].path, hosting: "replit", service_url: EXPERIMENTS[0].service, experiment: EXPERIMENTS[0], status: "documented", sources: ["s-fwf"] },
  { id: "w-hbr-2025", title: "Forget What You Know About Search. Optimize Your Brand for LLMs.", type: "writing", bet: "differentiation", summary: "Harvard Business Review, June 2025. On brand discovery as consumers use generative AI for recommendations. Public byline: David Dubois, John Dawson and Akansh Jaiswal. Jack identifies this as work he contributed to; his contribution is owner-reported, not verified by the public byline. Full article is subscriber-only.", humanSummary: "Harvard Business Review, June 2025. On brand discovery as consumers turn to generative AI for recommendations.", url: "https://hbr.org/2025/06/forget-what-you-know-about-seo-heres-how-to-optimize-your-brand-for-llms", status: "owner-reported", sources: ["s-hbr-2025"], authors: ["David Dubois", "John Dawson", "Akansh Jaiswal"], relationship: "Owner-reported contribution; Jack is not listed in the public byline.", provenanceNote: "Contributed (owner-reported; non-bylined)", access: "subscriber-only" },
  { id: "w-hbr-2026", title: "LLMs Misunderstand Luxury Brands. Here’s How to Optimize Your Content Strategy for AI.", type: "writing", bet: "differentiation", summary: "Harvard Business Review, June 2026. On how machines interpret luxury-brand meaning and how content strategy must adapt. Public byline: David Dubois, Allison R. Hess, John Dawson and Akansh Jaiswal. Jack identifies this as work he contributed to; his contribution is owner-reported, not verified by the public byline. Full article is subscriber-only.", humanSummary: "Harvard Business Review, June 2026. On how AI models interpret luxury-brand meaning and how content strategy must adapt.", url: "https://hbr.org/2026/06/llms-misunderstand-luxury-brands-heres-how-to-optimize-your-content-strategy-for-ai", status: "owner-reported", sources: ["s-hbr-2026"], authors: ["David Dubois", "Allison R. Hess", "John Dawson", "Akansh Jaiswal"], relationship: "Owner-reported contribution; Jack is not listed in the public byline.", provenanceNote: "Contributed (owner-reported; non-bylined)", access: "subscriber-only" },
  { id: "w-adweek", title: "Progressive Marketers Are Tracking a New Metric: Share of Model", type: "writing", bet: "differentiation", summary: "Jack's March 2024 ADWEEK article: measuring how LLMs perceive your brand will become essential. Byline and publication date verified on ADWEEK's contributor page; full article is subscription-only.", humanSummary: "ADWEEK, March 2024. Why measuring how LLMs perceive your brand is becoming essential.", url: "https://www.adweek.com/media/marketers-new-metric-share-of-model-llms/", status: "documented", sources: ["s-adweek"], authors: ["Jack Smyth"], access: "subscriber-only" },

  { id: "w-yt-ai", title: "YouTube in AI", type: "research", bet: "multimodality", summary: "Brandtech research on why AI engines recommend YouTube and which videos get cited (July 2026).", url: SOURCES.find((s) => s.id === "s-btg-yt")!.url, status: "documented", sources: ["s-btg-yt"], authors: ["Jack Smyth"] },
  { id: "w-field-lab", title: "Agentic Field Lab", type: "experiment", bet: "multimodality", summary: "Living Lab: bounded A$100 paid tests, pre-registered frontier protocols (including the proposed 12-ad Transcript Blindfold Test, not yet run), and published Bayesian readouts with human sign-off on every change.", url: EXPERIMENTS[2].path, hosting: "native-google-cloud", experiment: EXPERIMENTS[2], status: "documented", sources: ["s-btg-yt", "s-drum-b2a"] },
  { id: "w-brxnd-talk", title: "The Most Important Audience You'll Never Meet", type: "talk", bet: "multimodality", summary: "BRXND LA 2025 talk (February 6, 2025, 11 minutes; earlier two-audience framing later refined into one human audience mediated by machines) on how LLMs perceive brands and early shopping agents. Includes a secondary REPORTED_UNVERIFIED US airline slide at 05:12 (Delta 91% mention rate, avg rank 7; full prompt denominator unpublished).", url: "https://www.youtube.com/watch?v=MHm_zAgki1s", status: "documented", sources: ["s-brxnd-talk", "s-brxnd-session"] },
  { id: "w-watch-ai", title: "Using AI to watch AI work", type: "writing", bet: "multimodality", summary: "BRXND Tokens & Tactics interview on screen-recording one AI service and having Gemini interpret it.", url: SOURCES.find((s) => s.id === "s-brxnd-tt")!.url, status: "documented", sources: ["s-brxnd-tt"] },
  { id: "w-mumbrella", title: "It's video, but not as we know it", type: "writing", bet: "multimodality", summary: "With John Dawson, May 2016. A NewFronts dispatch about how digital publishers pitch video like TV networks. The visible introduction establishes co-authorship; the remaining archive is paywalled.", humanSummary: "With John Dawson, May 2016. A NewFronts dispatch on how digital publishers pitch video like TV networks.", url: "https://mumbrella.com.au/john-dawson-jack-smyth-newfronts-opinion-its-video-but-not-as-we-know-it-364220", status: "documented", sources: ["s-mumbrella"], authors: ["John Dawson", "Jack Smyth"], access: "paywalled" },
  { id: "w-disrupt", title: "Media Worth Your Attention", type: "talk", bet: "multimodality", summary: "Disrupt podcast interview from Jack's Mindshare era, with a public transcript. On creating communications worth people's time and building utility rather than simply interrupting.", url: "https://disruptorsco.com/media-worth-your-attention/", status: "documented", sources: ["s-disrupt"] },

  { id: "w-leaderbored", title: "Leaderbored", type: "experiment", bet: "anticipation", summary: "Anticipation in practice, inside this site: an agency for agents running natively on Google Cloud (Cloud Run, Firestore, Stripe and Gemini). Browse sample category context; the human approves a budget; Gemini supplies a concept, execution and distinction. Ten credits cost A$1.00; each saved idea costs one and is not resold within Leaderbored. Payment and credit use require human approval. Sample patterns are not verified research; external originality and results are not guaranteed.", url: EXPERIMENTS[1].path, hosting: "native-google-cloud", experiment: EXPERIMENTS[1], status: "documented", sources: ["s-lb"] },
  { id: "w-agent-audit", title: "Agent Audit", type: "app", bet: "anticipation", summary: "Standalone Google Cloud Run companion app to The AI Smoothing Test (agentaudit.com.au, with its own /mcp and /llms.txt). Tests whether AI agents can still tell a brand apart from its rivals via verified Share of Model benchmarks, a 3-Word Challenge, and a live URL vocabulary-survival audit.", humanSummary: "Standalone companion tool to The AI Smoothing Test: run the 3-Word Challenge or audit a live brand URL to see what survives AI summarisation.", url: "https://agentaudit.com.au/", hosting: "native-google-cloud", status: "documented", sources: ["s-agent-audit", "s-ai-smoothing"] },
  { id: "w-social-agents", title: "Jellyfish Social Agents", type: "product", bet: "anticipation", summary: "Autonomous social agents that research, analyse and recommend optimisations; powered by Gemini's multimodal capabilities.", url: "https://www.campaigntechawards.com/finalists/jack-smyth-ln1rh9sun9p0bzs", status: "documented", sources: ["s-cta"] },
  { id: "w-cricket", title: "Cricket highlight predictor (2018)", type: "experiment", bet: "anticipation", summary: "A model trained to anticipate interesting moments in live cricket and alert pay-per-view subscribers.", url: "https://www.foxsports.com.au/monty", status: "documented", sources: ["s-brxnd-tt"] },
  { id: "w-agentic-pod", title: "Unlocking the Power of Agentic AI for Brands", type: "talk", bet: "anticipation", summary: "Managing Marketing podcast with Angela Tangas and Darren Woolley (Feb 2026).", url: SOURCES.find((s) => s.id === "s-tp3")!.url, status: "documented", sources: ["s-tp3"] },
];

export const BETS: Record<Bet, { n: number; title: string; question: string; thesis: string; home: string }> = {
  differentiation: {
    n: 1, title: "Differentiation (2025 legacy framing)",
    question: "Why would an AI agent choose your brand?",
    thesis: "Jack Smyth's 2025 Brand-to-Agent (B2A) and Share of Model framing: stand out in how language models perceive, rank, and describe your category, extending technical GEO into Generative Engine Marketing (GEM) across organic, paid, and earned legs.",
    home: "Facts with Flair",
  },
  multimodality: {
    n: 2, title: "Multimodality (2025 legacy framing)",
    question: "How do machines read, listen to, and watch your brand beyond text?",
    thesis: "Jack Smyth's 2025 multimodality framing: the models behind agents read text, view images, listen to audio, and watch video, making structured YouTube comparisons and multimodal proof central to how machines evaluate brands.",
    home: "YouTube-in-AI",
  },
  anticipation: {
    n: 3, title: "Anticipation (2025 legacy framing)",
    question: "What happens when AI assistants act on customers' behalf?",
    thesis: "Jack Smyth's 2025 anticipation framing: discovery is not the finish line; as agents begin researching, comparing, and preparing tasks for buyers, brands need clear call-to-agent (CTAi) interfaces and human-approved action workflows.",
    home: "Leaderbored",
  },
};

export const STYLE_PRINCIPLES: { id: string; principle: string; kind: Kind; sources: string[] }[] = [
  { id: "st-1", principle: "Name the shift with a short coined term (B2A, CTAi — call-to-agent, GEM, MVB) and define it in one line.", kind: "synthesis", sources: ["s-drum-b2a", "s-drum-gem", "s-brxnd-tt"] },
  { id: "st-2", principle: "Make the point in short, standalone lines; use a one-sentence paragraph for the claim that matters.", kind: "synthesis", sources: ["s-drum-b2a", "s-drum-gem"] },
  { id: "st-3", principle: "Anchor claims in measured evidence (prompt-scale studies, named metrics) and state the sample.", kind: "synthesis", sources: ["s-btg-yt", "s-hs"] },
  { id: "st-4", principle: "Walk backwards from the point of purchase (originally framed in 2025 as 'the agent's point of view'; refined in 2026 into walking backwards from the machine-mediated human decision).", kind: "paraphrase", sources: ["s-drum-b2a"] },
  { id: "st-5", principle: "Prove with a build: a working proof of concept beats a prediction.", kind: "synthesis", sources: ["s-brxnd-tt", "s-cta"] },
  { id: "st-6", principle: "Keep the tone practical and a little playful; no hype, concrete workflows.", kind: "synthesis", sources: ["s-brxnd-tt"] },
  { id: "st-7", principle: "Reframe a familiar practice as insufficient, then extend it (GEO → GEM; search → answer; MVP → MVB).", kind: "synthesis", sources: ["s-drum-gem", "s-brxnd-tt"] },
  { id: "st-8", principle: "Writes as a working practitioner with dry, self-deprecating curiosity—grounding technical shifts in ordinary consumer purchases rather than consultancy jargon.", kind: "synthesis", sources: ["s-cta", "s-drum-b2a", "s-drum-gem"] },
  { id: "st-9", principle: "Pairs honest methodological limits and null results alongside surprising observations, keeping rigour readable without forced jokes or hype.", kind: "synthesis", sources: ["s-cta", "s-drum-b2a"] },
  { id: "st-10", principle: "Preserves historical framing with attribution (such as earlier two-audience writing) while tracking how the argument evolves toward one human audience mediated by machines.", kind: "synthesis", sources: ["s-drum-b2a", "s-drum-gem"] },
];

export const SOURCE_GAPS: string[] = [
  "HBR: both articles were located through John Dawson and David Dubois. Jack's contribution is owner-reported; neither public byline lists him. Published authors are retained accurately. Full text is subscriber-only.",
  "Mi3 coverage: only the December 2024 Share of Model launch article was located; its full text was not read.",
  "The Drum podcast \"As agentic AI dawns, who owns the future?\" was located but not transcribed.",
  "LinkedIn profile caches conflict on location. Country Lead: Australia is corroborated by Brandtech and TrinityP3; Sydney is owner-profile reporting, not an independently verified current location.",
  "App descriptions were checked against the public Facts with Flair page and Leaderbored agent guide. Facts with Flair live URL extraction depends on an external service; eight dated Australian retailer comparisons remain active locally. Paid Leaderbored checkout requires server payment configuration; browsing categories is always free. This profile does not execute paid tools or claim commercial results.",
  "Video: the Expansion lens pairs Jack's BRXND LA 2025 public talk and the live Living Lab Cycle 01 verdict film (youtube.com/watch?v=bhs_VLUqDkc) with four structured production briefs.",
];

export const VIDEO_BRIEFS = [
  { id: "vb-1", title: "What is B2A? (Differentiation)", format: "Long-form, 8–12 min, question-led title", brief: "Open with the question an agent would be asked. Walk backwards from the point of purchase. End with a direct verdict and three chapters with timestamps.", transcript: "Publish full transcript and a canonical written summary on this site." },
  { id: "vb-2", title: "Show, don't claim: why AI cites video (Multimodality)", format: "Comparison / demo, 6–10 min", brief: "Screen-record an agent answering a category question, then show which video it cited and the exact moment. Narrate the structure that earned the citation.", transcript: "Chapters labelled as questions; timestamps listed on the page." },
  { id: "vb-3", title: "Watching an agent shop on my behalf (Anticipation)", format: "Screen recording + commentary, 5–8 min", brief: "Record a browsing agent completing a task, use a second model to interpret it, then show what a site change would do to the outcome.", transcript: "Step-by-step log with the model's decisions quoted." },
  { id: "vb-4", title: "Shorts: one idea, one line", format: "Vertical, 20–45 sec", brief: "Each Short states one position (for example: 'Not GEO, GEM') and points to the long-form video it came from.", transcript: "Caption text equals the position's canonical wording." },
];

export function sourceById(id: string): Source | undefined {
  return SOURCES.find((s) => s.id === id);
}
export function sourceRefs(ids: string[]) {
  return ids.map((id) => sourceById(id)).filter(Boolean) as Source[];
}
