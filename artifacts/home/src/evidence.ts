// Single authoritative knowledge architecture for jacksmyth.fyi (Phase 2).
// Drives SSR HTML (/research, homepage), /research.md, /knowledge.json, /llms.txt,
// search, and MCP tools (get_profile, get_positions, search, see_your_brand).
// Preserves legacy three-bets mapping (differentiation, multimodality, anticipation)
// as an additive compatibility layer rather than a competing public hierarchy.

import type { Bet } from "./knowledge.js";

export type LensId = "compression" | "selection" | "expansion" | "translation";
export type EpistemicStatus = "OBSERVED" | "INTERPRETED" | "HYPOTHESISED" | "REPORTED_UNVERIFIED";
export type ProvenanceScope = "brandtech-enabled" | "jack-personal-inquiry" | "external-reported";

export interface ResearchLens {
  id: LensId;
  numeral: "I" | "II" | "III" | "IV";
  plate: string;
  plateUrl: string;
  title: string;
  question: string;
  summary: string;
  legacyBets: Bet[];
  anchor: string;
  workIds: string[];
  experimentIds: string[];
  strongestCounterargument: string;
  whatWouldChangeOurMind: string;
  openQuestions: string[];
}

export interface ConceptualFrame {
  id: string;
  title: string;
  kind: "WORLDVIEW" | "HYPOTHESIS";
  epistemic_status: "INTERPRETED" | "HYPOTHESISED";
  provenance: ProvenanceScope;
  statement: string;
  not_claimed: string;
  how_to_test?: string;
  what_would_falsify?: string;
  lenses: LensId[];
}

export interface EvidenceObject {
  id: string;
  version: string;
  superseded_by: string | null;
  claimIds: string[];
  workIds: string[];
  lenses: LensId[];
  legacyBets: Bet[];
  epistemic_status: EpistemicStatus;
  provenance: ProvenanceScope;
  provenance_note: string;
  statement: string;
  metric: string;
  value: string;
  denominator_and_sample: string;
  collection_context: string;
  method: string;
  source_url: string;
  source_urls?: string[];
  source_section: string;
  limitations_and_conflicts: string;
  counterargument: string;
  what_would_change_our_mind: string;
  is_null_or_counterevidence?: boolean;
}

export const WORLDVIEW_AND_HYPOTHESES: ConceptualFrame[] = [
  {
    id: "wv-one-audience",
    title: "One audience, increasingly mediated by machines",
    kind: "WORLDVIEW",
    epistemic_status: "INTERPRETED",
    provenance: "jack-personal-inquiry",
    statement:
      "Marketing still has one audience—people—whose desire is increasingly refracted through machines. A machine is neither another consumer nor a neutral mirror: it is a medium that can flatten, sharpen, amplify, or reinterpret brand meaning.",
    not_claimed:
      "This is a conceptual worldview and editorial framing, not an empirical finding or proven causal law.",
    lenses: ["compression", "selection", "expansion", "translation"],
  },
  {
    id: "hyp-fractal-equity",
    title: "Fractal brand equity",
    kind: "HYPOTHESIS",
    epistemic_status: "HYPOTHESISED",
    provenance: "jack-personal-inquiry",
    statement:
      "A coherent brand identity recognisable across scales, contexts, fragments, and modalities—with each expression adding usable associations—may allow machine mediation to deepen brand meaning rather than only flatten it.",
    not_claimed:
      "Explicitly unproven research frontier. Not an established benchmark, framework, or measured commercial lift.",
    how_to_test:
      "Take 10–20 brand fragments across video clips, creator reviews, product pages, and audio transcripts; mask brand strings and test whether independent multimodal models (and blinded humans) reconstruct consistent, non-generic buying-job and identity cues across fragments compared to a control brand.",
    what_would_falsify:
      "If cross-modal coherence produces no better recognition, accuracy, or distinction in sampled model syntheses than isolated spec sheets—or if models still collapse coherent multi-fragment brands into generic category shorthand at the same rate.",
    lenses: ["compression", "expansion"],
  },
];

export const LENSES: ResearchLens[] = [
  {
    id: "compression",
    numeral: "I",
    plate: "The Stack",
    plateUrl: "/plates/the-stack.jpg",
    title: "Compression",
    question: "What survives when a machine summarises a brand?",
    summary:
      "Examines what happens to distinctive brand language when LLMs condense websites and third-party sources into short answers—including where models flatten rivals and where they sharpen functional differences.",
    legacyBets: ["differentiation"],
    anchor: "/#differentiation",
    workIds: ["w-ai-smoothing", "w-fwf", "w-agent-audit", "w-som", "w-hbr-2026"],
    experimentIds: ["facts-with-flair"],
    strongestCounterargument:
      "Lexical absence is not semantic loss. A model can omit a brand's distinctive website words and still convey its true positioning in plain paraphrased language—and in functional software (Canva, Figma, Affinity), AI answers actually showed 50% lower lexical overlap than their own websites.",
    whatWouldChangeOurMind:
      "Human-blinded preference tests showing that AI-compressed descriptions preserve brand distinction and buyer choice just as well as native brand language, or longitudinal evidence that newer models retain brand-specific framing without narrowing to generic category shorthand.",
    openQuestions: [
      "How much of what we call brand voice survives compression—and how much only mattered to us?",
      "Does tying distinction to a concrete buying job survive summarisation better across newer model generations?",
    ],
  },
  {
    id: "selection",
    numeral: "II",
    plate: "The Mask",
    plateUrl: "/plates/the-mask.jpg",
    title: "Selection",
    question: "What matters enough to enter consideration?",
    summary:
      "Examines how AI shortlists narrow a category to two or three options, why third-party creator proof and retail shelves dominate sampled Australian journeys, and where citation patterns remain purely observational.",
    legacyBets: ["differentiation", "multimodality"],
    anchor: "/#research",
    workIds: ["w-content-or-creator", "w-back-2-brand", "w-geo-gem", "w-gem-paper", "w-hbr-2025"],
    experimentIds: ["field-lab"],
    strongestCounterargument:
      "Citation dominance by independent creators and supermarkets may reflect today's retrieval index and Australian retail concentration rather than a permanent law—and the 2.9x–3.0x commercial-creator patterns are observational selection signals, not proof that paid media causes AI citation.",
    whatWouldChangeOurMind:
      "Controlled experiments showing owned brand pages out-citing independent creators in unbranded prompts, or longitudinal shifts where direct-to-brand agent checkout replaces supermarket/aggregator routing in everyday CPG.",
    openQuestions: [
      "When an AI assistant recommends a different brand from a shopper's favourite, do people actually accept the switch?",
      "How much does human brand memory in the prompt outweigh third-party retrieval in everyday categories?",
    ],
  },
  {
    id: "expansion",
    numeral: "III",
    plate: "The Strip",
    plateUrl: "/plates/the-strip.jpg",
    title: "Expansion",
    question: "What else becomes visible when machines watch and listen?",
    summary:
      "Examines what multimodal models can extract from video, speech, charts, and physical demonstrations beyond text metadata—alongside pilot null results showing where visual cues did not separate cited from uncited videos.",
    legacyBets: ["multimodality"],
    anchor: "/#multimodality",
    workIds: ["w-content-or-creator", "w-yt-ai", "w-brxnd-talk", "w-watch-ai", "w-field-lab"],
    experimentIds: ["field-lab"],
    strongestCounterargument:
      "Different multimodal models inspect video differently, and many live AI search pipelines still rely heavily on transcripts, titles, and chapter text rather than frame-by-frame vision—consistent with our 16-pair pilot where spoken trade-offs separated cited videos (2.3x) while visual B-roll and overlays showed no separation.",
    whatWouldChangeOurMind:
      "Larger controlled multimodal benchmarks showing that frame-level visual craft independently lifts AI retrieval or buyer comprehension even when transcripts and metadata are held identical.",
    openQuestions: [
      "If a brand stays recognisable across a clip, a spoken aside, and a product page, can machine mediation deepen brand meaning rather than flatten it?",
      "Which multimodal cues actually travel across Gemini, GPT, and Claude versus remaining model-specific?",
    ],
  },
  {
    id: "translation",
    numeral: "IV",
    plate: "The Fan",
    plateUrl: "/plates/the-fan.jpg",
    title: "Translation",
    question: "How does human desire become choice—or action?",
    summary:
      "Examines the last mile where a person's preference passes through an assistant into a shortlist, recommendation, or human-approved action—and how generic prompts differ from named-brand desire.",
    legacyBets: ["anticipation", "differentiation"],
    anchor: "/#anticipation",
    workIds: ["w-leaderbored", "w-fwf", "w-b2a", "w-agent-audit", "w-social-agents"],
    experimentIds: ["leaderbored", "facts-with-flair"],
    strongestCounterargument:
      "Autonomous agent purchasing remains rare in everyday categories (2.8% native in-chat checkout in our Australian Meta Muse sample), and consumers may resist delegating emotionally expressive or habitual brand choices to agents.",
    whatWouldChangeOurMind:
      "Behavioural studies (such as our planned human-side tests) showing shoppers routinely accept agent brand substitutions—or conversely, showing agent interfaces remain research tools rather than transactional actors.",
    openQuestions: [
      "How do we design agent interfaces and brand systems so human curiosity and taste stay in charge?",
      "In which categories will people actually delegate choice versus only delegating legwork?",
    ],
  },
];

export const EVIDENCE: EvidenceObject[] = [
  // ---- COMPRESSION ----
  {
    id: "ev-smoothing-vocab",
    version: "1.0",
    superseded_by: null,
    claimIds: ["d-12"],
    workIds: ["w-ai-smoothing"],
    lenses: ["compression"],
    legacyBets: ["differentiation"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Field Lab analysis using Brandtech/Jellyfish Share of Model responses (Aug–Dec 2026); zero proprietary client data.",
    statement: "Across 33 QA-verified brand websites and 1,369 live LLM responses in 10 categories, 72% of brands' top-15 identified distinctive website words had zero mentions in sampled AI answers.",
    metric: "Absence rate of top-15 distinctive website words",
    value: "72%",
    denominator_and_sample: "33 brands across 10 categories; 1,369 unique raw LLM responses (44 within-category rival pairs)",
    collection_context: "Aug–Dec 2026; ChatGPT, Claude, Gemini, Perplexity; generic public category prompts; AU, UK, US/Global",
    method: "Brand names, sub-brand aliases, and domains masked prior to scoring; brand-exclusive sentence extraction (rival co-mentions excluded); 200x length-matched bootstrap subsampling.",
    source_url: "https://jacksmyth.fyi/ai-smoothing",
    source_section: "Section 3: The 72% extinction rule & Methodology",
    limitations_and_conflicts: "Lexical absence measures summarisation compression of specific website words, not proven loss of semantic brand equity. Generic category prompts may compress more than brand-named prompts.",
    counterargument: "A model can paraphrase a brand's real value proposition accurately without reusing its copywriting vocabulary; lexical absence alone does not prove buyers misunderstand the brand.",
    what_would_change_our_mind: "Semantic equivalence evaluations showing that models preserve distinctive brand meaning even when 72% of signature website words are absent.",
  },
  {
    id: "ev-smoothing-rival-proximity",
    version: "1.0",
    superseded_by: null,
    claimIds: ["d-12"],
    workIds: ["w-ai-smoothing"],
    lenses: ["compression"],
    legacyBets: ["differentiation"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Field Lab analysis using Share of Model responses (Aug–Dec 2026).",
    statement: "In 66% of 44 within-category competitor pairs, a model's description of a brand sat closer in vocabulary to its direct rival than to the brand's own website; rivals shared 1.52x more vocabulary in AI answers than on their own sites (p <= 0.0001).",
    metric: "Proportion of competitor pairs closer to rival than own website; matched vocabulary overlap ratio",
    value: "66% of pairs; 1.52x overlap",
    denominator_and_sample: "44 within-category competitor pairs across 33 brands and 10 categories (1,369 LLM responses)",
    collection_context: "Aug–Dec 2026; ChatGPT, Claude, Gemini, Perplexity; generic public category prompts",
    method: "Paired Wilcoxon signed-rank and 10,000-iteration paired permutation tests on masked, length-matched passages.",
    source_url: "https://jacksmyth.fyi/ai-smoothing",
    source_section: "Section 1: Two-thirds of brands sound more like their rival in AI",
    limitations_and_conflicts: "Per-engine pair counts are small (Claude n=5, Perplexity n=4, ChatGPT n=17, Gemini n=26) and directional only. Does not test branded follow-up prompts.",
    counterargument: "Generic category prompts naturally elicit category-level comparison prose; when a human asks specifically about one brand, descriptions may diverge more.",
    what_would_change_our_mind: "Matched brand-named prompt tests showing rival convergence disappears once a user names a brand.",
  },
  {
    id: "ev-smoothing-functional-sharpening",
    version: "1.0",
    superseded_by: null,
    claimIds: ["d-12"],
    workIds: ["w-ai-smoothing"],
    lenses: ["compression"],
    legacyBets: ["differentiation"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Field Lab analysis using Share of Model responses (Aug–Dec 2026).",
    statement: "Counterevidence to universal flattening: in Design Tools (Canva, Figma, Affinity), rivals showed 50% lower lexical overlap in AI answers than on their own websites (similarity 0.178 web -> 0.090 AI), and UK Baby Care showed 28% lower overlap on functional cues.",
    metric: "Change in masked lexical similarity (website vs. AI answers)",
    value: "-50% overlap (Design Tools); -28% (UK Baby Care)",
    denominator_and_sample: "Design Tools (Global/US: Canva, Figma, Affinity) and UK Baby Care subsets within the 10-category, 44-pair corpus",
    collection_context: "Aug–Dec 2026; Share of Model generic category prompts",
    method: "Identical masked, 200x length-matched bootstrap similarity pipeline as flattened categories.",
    source_url: "https://jacksmyth.fyi/ai-smoothing",
    source_section: "Section 2: Three regimes — sharpened",
    limitations_and_conflicts: "Small category-level pair counts; demonstrates that smoothing is regime-dependent rather than a universal law.",
    counterargument: "Sharpening in SaaS may occur primarily because their homepages use unusually generic mission language ('empower everyone'), setting a low baseline for website distinction.",
    what_would_change_our_mind: "Larger cross-category B2B SaaS samples showing functional sharpening only holds for category leaders with well-known product niches.",
    is_null_or_counterevidence: true,
  },
  {
    id: "ev-smoothing-utilities-flat",
    version: "1.0",
    superseded_by: null,
    claimIds: ["d-12"],
    workIds: ["w-ai-smoothing"],
    lenses: ["compression"],
    legacyBets: ["differentiation"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Field Lab analysis using Share of Model responses (Aug–Dec 2026).",
    statement: "Null/baseline finding: in UK Breakdown Cover (The AA, Green Flag, Start Rescue), competitors were already near-identical on their own websites (0.383 web vs. 0.379 AI), with blind brand identification at 33% across three brands.",
    metric: "Masked lexical similarity (web vs. AI) and 3-brand blind ID accuracy",
    value: "0.383 web vs. 0.379 AI; 33% blind ID",
    denominator_and_sample: "3 UK Breakdown Cover brands within the 33-brand corpus",
    collection_context: "Aug–Dec 2026; UK market",
    method: "Masked website vs. AI similarity comparison plus blind human/model brand-ID check.",
    source_url: "https://jacksmyth.fyi/ai-smoothing",
    source_section: "Section 2: Regulated utilities already smoothed themselves",
    limitations_and_conflicts: "Single regulated category (3 brands); shows AI cannot be blamed for sameness that already exists on brand websites.",
    counterargument: "Compliance and regulatory boilerplate may make homepage copy an unfair proxy for how UK breakdown brands differentiate in broadcast advertising.",
    what_would_change_our_mind: "Tests including broadcast/video creative showing regulated utilities retain strong non-homepage distinction in AI answers.",
    is_null_or_counterevidence: true,
  },

  // ---- SELECTION ----
  {
    id: "ev-selection-creator-share",
    version: "1.0",
    superseded_by: null,
    claimIds: ["d-11"],
    workIds: ["w-back-2-brand"],
    lenses: ["selection"],
    legacyBets: ["differentiation", "multimodality"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Field Lab Australian YouTube citation audit via Share of Model (Dec 2026).",
    statement: "Across 767 audited YouTube videos (412 AI-cited, 355 uncited across 7 brands and 6 categories), independent creators held 96.1% of AI citations (396/412) while official brand channels held 1.9% (8/412).",
    metric: "Share of AI-cited YouTube videos by channel type",
    value: "96.1% independent creators vs. 1.9% official brand channels",
    denominator_and_sample: "412 AI-cited YouTube videos out of 767 audited videos across 7 brands and 6 categories",
    collection_context: "Dec 2026; Australian market; Share of Model citation logs",
    method: "Manual and entity disambiguation of channel ownership (excluding unrelated Woolworths South Africa channels from AU/NZ).",
    source_url: "https://jacksmyth.fyi/back-2-brand",
    source_section: "Section 2: Brand is the company you keep",
    limitations_and_conflicts: "Audits YouTube citations specifically across 7 brands; official brand channels may publish far fewer comparison/review videos than creators, creating a supply-side confound.",
    counterargument: "The 96.1% creator share may reflect video supply and format (brands rarely make candid comparison reviews) rather than an algorithmic penalty against brand channels.",
    what_would_change_our_mind: "Controlled tests where official brand channels publish direct-answer comparison videos and match independent creator citation rates.",
  },
  {
    id: "ev-selection-direct-answer",
    version: "1.0",
    superseded_by: null,
    claimIds: ["m-9"],
    workIds: ["w-content-or-creator"],
    lenses: ["selection", "expansion"],
    legacyBets: ["multimodality"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Australia creator graph & Gemini Decision multimodal study (Dec 2026).",
    statement: "Holding the creator constant across 28 complete within-creator video pairs scored natively by gemini-decision-1, direct-answer structure won 82.1% of pairs (51.9% vs. 26.2%, d = +1.19, Wilcoxon p = 9.40e-06), specificity & trade-offs won 75.0%, and physical-world proof won 64.3%.",
    metric: "Within-creator paired win rate and calibrated rubric score",
    value: "82.1% win rate (51.9% vs. 26.2%)",
    denominator_and_sample: "28 complete within-creator pairs (56 videos) from 113 videos scored natively by gemini-decision-1",
    collection_context: "Dec 2026; Australian YouTube creator graph across 6 verticals",
    method: "Paired Wilcoxon signed-rank tests on 7 calibrated 0–3 rubric dimensions scored via gemini-decision-1 (low video resolution, 0 output tokens).",
    source_url: "https://jacksmyth.fyi/content-or-creator",
    source_section: "Section 1: Same creator, different video",
    limitations_and_conflicts: "Uses a single multimodal scorer (gemini-decision-1) to score videos already cited by AI engines; observational paired design cannot isolate whether upload timing or view count mediated citation.",
    counterargument: "Direct-answer videos also attract higher organic search traffic and views (3.2x higher median views in our 152-creator SQLite test), so AI engines may be inheriting YouTube/Google search ranking signals.",
    what_would_change_our_mind: "Prospective upload tests controlling for view count and search rank showing direct-answer structure fails to lift AI citation.",
  },
  {
    id: "ev-selection-polish-null",
    version: "1.0",
    superseded_by: null,
    claimIds: ["m-9"],
    workIds: ["w-content-or-creator"],
    lenses: ["selection", "expansion"],
    legacyBets: ["multimodality"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Australia Gemini Decision multimodal study (Dec 2026).",
    statement: "Null finding: within the same creator, production polish/audio-visual clarity did not separate cited from uncited videos (78.8% vs. 77.8%, 50.0% win rate, p = 0.728), and perceived unscripted authenticity was also flat (51.1% vs. 54.3%, p = 0.305; pooled 54.2% vs. 55.0%, p = 0.636).",
    metric: "Within-creator paired rubric score and win rate",
    value: "Polish: 50.0% win (p = 0.728); Authenticity: flat (p = 0.305)",
    denominator_and_sample: "28 complete within-creator pairs (pooled n = 113 videos)",
    collection_context: "Dec 2026; Australian YouTube creator graph",
    method: "Paired Wilcoxon signed-rank tests via gemini-decision-1.",
    source_url: "https://jacksmyth.fyi/content-or-creator",
    source_section: "Section 1: Same creator, different video",
    limitations_and_conflicts: "Null result is within creators who already meet a baseline quality floor; does not prove unwatchable audio or video has no penalty.",
    counterargument: "A creator's own uploads usually share similar camera/mic setups, compressing within-creator variance on production polish.",
    what_would_change_our_mind: "Between-creator experiments varying production polish while holding answer structure identical that show a significant citation lift.",
    is_null_or_counterevidence: true,
  },
  {
    id: "ev-selection-multiplatform",
    version: "1.0",
    superseded_by: null,
    claimIds: ["m-9"],
    workIds: ["w-content-or-creator"],
    lenses: ["selection"],
    legacyBets: ["multimodality", "differentiation"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Australia resolved creator graph & social enrichment (Dec 2026).",
    statement: "Creators active on 2+ platforms had 2.27x higher YouTube AI citation odds (among creators under 50K subscribers: 61.2% vs. 26.3%), TikTok verified badges showed 2.68x odds (p = 0.043), and Instagram verified badges 1.93x (p = 0.029)—while raw YouTube subscriber count showed no positive lift (OR = 0.84x) and cited IG/TikTok creators had equal or smaller median followings.",
    metric: "Logistic regression odds ratios (OR) and Fisher's exact tests",
    value: "2+ platforms OR 2.27x; TikTok verified OR 2.68x; IG verified OR 1.93x; log10(subs) OR 0.84x",
    denominator_and_sample: "744 resolved independent creators (6,656 videos) and 403 live-verified public IG (290) and TikTok (113) profiles",
    collection_context: "Dec 2026; Australian market across 6 verticals",
    method: "Entity resolution across 4 platforms; multivariate logistic regression controlling for subscriber count and paid signals; Fisher's exact tests on verified badges.",
    source_url: "https://jacksmyth.fyi/content-or-creator",
    source_section: "Section 2: Legitimacy beats fame",
    limitations_and_conflicts: "Observational cross-sectional design; entity resolution may miss pseudonymous creators, and verification badges can correlate with professionalised publishing habits.",
    counterargument: "Multi-platform creators may simply be full-time professionals who publish more structured, searchable content—making cross-platform presence a proxy for professionalism rather than a direct ranking signal.",
    what_would_change_our_mind: "Longitudinal tracking of creators before and after cross-platform expansion or verification showing zero change in citation rate.",
  },
  {
    id: "ev-selection-paid-observational",
    version: "1.0",
    superseded_by: null,
    claimIds: ["m-9", "d-11"],
    workIds: ["w-content-or-creator", "w-back-2-brand"],
    lenses: ["selection"],
    legacyBets: ["differentiation", "multimodality"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Australia creator graph (n = 779 ad-library entities) and 676-video independent creator audit (Dec 2026).",
    statement: "Two distinct observational commercial-creator measures: (1) across 779 resolved entities with ad-library checks, creators running Meta Partnership Ads had 2.90x higher YouTube AI citation odds (64.9% vs. 35.0% raw, controlling for subscribers and platform count); (2) across 676 independent creator videos, commercial signals appeared in 26.5% of cited videos vs. 10.7% of uncited peers (OR = 3.01, p = 2.87e-07). These are distinct denominators and metrics and must not be conflated as a causal lift.",
    metric: "Odds ratios (entity-level Meta Partnership Ads OR = 2.90x; video-level commercial signal OR = 3.01)",
    value: "Entity OR 2.90x (64.9% vs. 35.0%); Video OR 3.01 (26.5% vs. 10.7%)",
    denominator_and_sample: "n = 779 resolved creator entities (ad-library checks) and n = 676 independent creator YouTube videos (396 cited vs. 280 uncited)",
    collection_context: "Dec 2026; Australian market",
    method: "Logistic regression controlling for log10(subscribers) and platform count (entities); Fisher's exact test within independent creators only (videos).",
    source_url: "https://jacksmyth.fyi/content-or-creator",
    source_urls: ["https://jacksmyth.fyi/content-or-creator", "https://jacksmyth.fyi/back-2-brand"],
    source_section: "Content or creator (Section 3) & Back 2 Brand (Section 3)",
    limitations_and_conflicts: "Strictly observational. This study did not establish that models accessed ads or rewarded paid status. Interpreting this as a 'commercial selection signal' (brands vetting the same specialists) is an interpretation, not a proven causal mechanism.",
    counterargument: "Selection bias: brands selectively pay creators who already rank well on YouTube and Google, so the causal arrow could run from pre-existing visibility to paid partnerships rather than the reverse.",
    what_would_change_our_mind: "Randomised or difference-in-differences creator-funding trials showing whether sponsoring an uncited specialist changes subsequent AI citation rates.",
  },
  {
    id: "ev-selection-muse-retail",
    version: "1.0",
    superseded_by: null,
    claimIds: ["d-11"],
    workIds: ["w-back-2-brand"],
    lenses: ["selection", "translation"],
    legacyBets: ["differentiation", "anticipation"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Field Lab Australian Meta Muse audit (Nov 2026).",
    statement: "Across 176 unique unbranded Australian shopping runs inside Meta Muse (245 total audited runs), 94.6% of unbranded CPG grocery journeys routed to supermarkets (Coles, Woolworths, Aldi), 100% of insurance runs routed to comparison sites, brand.com was cited in 2.7% of unbranded CPG runs, and native in-chat checkout occurred in 2.8% of runs.",
    metric: "Routing share and citation share across audited shopping runs",
    value: "94.6% supermarket routing; 2.7% brand.com; 2.8% in-chat checkout",
    denominator_and_sample: "245 audited Australian Meta Muse runs (176 unique unbranded runs across 12 brands in CPG and general insurance)",
    collection_context: "November 2026; Australia; Meta Muse with Coles/Woolworths/Aldi and state-segmented personas",
    method: "Structured persona x prompt audit; persona-to-retailer lock-in Cramér's V = 0.85 (p <= 0.0001).",
    source_url: "https://jacksmyth.fyi/back-2-brand",
    source_section: "Section 1: Even when the brand's in the prompt—who owns the purchase?",
    limitations_and_conflicts: "Single platform (Meta Muse) in a highly concentrated grocery market (Australia); results may not generalise to US DTC durables or B2B software.",
    counterargument: "As agentic checkout protocols mature, direct-to-brand checkout share could rise substantially from today's 2.8% baseline.",
    what_would_change_our_mind: "Repeat audits across ChatGPT Shopping, Google AI Mode, and Meta Muse showing direct brand routing exceeding retail/aggregator routing in Australian CPG.",
  },
  {
    id: "ev-selection-muse-instability",
    version: "1.0",
    superseded_by: null,
    claimIds: ["d-11"],
    workIds: ["w-back-2-brand"],
    lenses: ["selection"],
    legacyBets: ["differentiation"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Field Lab Australian Meta Muse repeat-run audit (Nov 2026).",
    statement: "Across 86 paired Pass 1 vs. Pass 2 repeat runs in Meta Muse Australia, retailer routing stayed consistent (0.79 overlap), whereas #1 brand pick agreement was low (Cohen's kappa = 0.24), indicating high run-to-run instability in top brand selection.",
    metric: "Repeat-run retailer overlap and Cohen's kappa on #1 brand pick",
    value: "0.79 retailer overlap vs. Cohen's kappa = 0.24 on #1 brand",
    denominator_and_sample: "86 paired Pass 1 / Pass 2 repeat runs in Meta Muse Australia",
    collection_context: "November 2026; Australia; Meta Muse",
    method: "Identical prompt re-execution measuring exact retailer overlap and inter-run Cohen's kappa for #1 brand.",
    source_url: "https://jacksmyth.fyi/back-2-brand",
    source_section: "Section 1 & Methodology",
    limitations_and_conflicts: "Single platform (Meta Muse) and 2-pass design; low kappa shows measured instability rather than proving uniform random selection across all possible brands.",
    counterargument: "Low #1 kappa can occur when a model alternates between two or three top category leaders rather than picking randomly from the whole category.",
    what_would_change_our_mind: "Multi-pass (n >= 20) stability audits showing deterministic #1 brand lock-in across major shopping assistants.",
    is_null_or_counterevidence: true,
  },

  // ---- EXPANSION ----
  {
    id: "ev-expansion-spoken-tradeoffs",
    version: "1.0",
    superseded_by: null,
    claimIds: ["m-9"],
    workIds: ["w-content-or-creator"],
    lenses: ["expansion", "selection"],
    legacyBets: ["multimodality"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Field Lab Inside the Frame audio-vs-vision pilot (Dec 2026).",
    statement: "In a 16-pair clean long-form Travel and Auto within-creator pilot (transcribed via openai/whisper-large-v3-turbo), spoken comparison cues ('versus', 'compared to', 'worth it', 'pros and cons') appeared roughly 2.3 times as often in cited videos (0.30 vs. 0.13 per minute; 80% non-tied pair win rate, sign test p = 0.035; full 20 pairs: 84% win, p = 0.004).",
    metric: "Spoken comparison cue rate per minute and paired sign test win rate",
    value: "2.3x rate (0.30/min vs. 0.13/min; 80% win, p = 0.035)",
    denominator_and_sample: "16 clean long-form matched within-creator pairs (32 videos >= 3 min; 20 total pairs / 40 videos in Travel & Auto)",
    collection_context: "Dec 2026; Australia; Whisper verbatim transcripts",
    method: "Matched within-creator sign tests comparing cited vs. uncited long-form uploads.",
    source_url: "https://jacksmyth.fyi/content-or-creator",
    source_section: "Section 1 & Methodology (Inside the Frame pilot)",
    limitations_and_conflicts: "Pilot sample size (16 clean long-form pairs in 2 verticals); cannot prove whether retrieval systems read transcripts directly or infer structure from viewer engagement.",
    counterargument: "Spoken comparison language correlates with review-format videos that also carry buying-intent titles and chapters (10.4 vs. 8.8 chapters).",
    what_would_change_our_mind: "Larger multi-vertical replications where spoken comparison density fails to predict citation once title and chapter count are held constant.",
  },
  {
    id: "ev-expansion-visual-null",
    version: "1.0",
    superseded_by: null,
    claimIds: ["m-9"],
    workIds: ["w-content-or-creator"],
    lenses: ["expansion"],
    legacyBets: ["multimodality"],
    epistemic_status: "OBSERVED",
    provenance: "brandtech-enabled",
    provenance_note: "Brandtech Field Lab Inside the Frame audio-vs-vision pilot (Dec 2026).",
    statement: "Pilot null finding: across the same 16 long-form Travel and Auto pairs visually audited across 8 chronological keyframes via Qwen2.5-VL-3B-Instruct, visual metrics showed no separation between cited and uncited uploads (product-proof frames 2.94/8 vs. 2.75/8, p = 0.388; on-screen spec/price overlays 12% vs. 12%, p = 1.000; brand visibility 88% vs. 88%, p = 1.000).",
    metric: "Keyframe visual cue counts and paired sign tests",
    value: "Product frames p = 0.388; overlays 12% vs. 12%; brand visibility 88% vs. 88%",
    denominator_and_sample: "16 clean long-form matched pairs (32 videos, 8 keyframes per video)",
    collection_context: "Dec 2026; Australia; Qwen2.5-VL-3B-Instruct keyframe audit",
    method: "Chronological 8-frame sampling per video; paired sign tests.",
    source_url: "https://jacksmyth.fyi/content-or-creator",
    source_section: "Methodology: Inside the Frame Audio vs. Vision Pilot",
    limitations_and_conflicts: "Directional null at pilot sample size and 8-keyframe resolution with a 3B vision model; does not rule out finer-grained motion or visual effects in larger multimodal models.",
    counterargument: "Eight static keyframes per 17-minute video may miss brief visual demonstrations that native video encoders capture.",
    what_would_change_our_mind: "Native full-frame video scoring on a larger cohort showing visual craft predicts citation independently of audio transcript.",
    is_null_or_counterevidence: true,
  },
  {
    id: "ev-expansion-brxnd-video",
    version: "1.0",
    superseded_by: null,
    claimIds: ["m-6", "m-7"],
    workIds: ["w-brxnd-talk", "w-watch-ai"],
    lenses: ["expansion"],
    legacyBets: ["multimodality"],
    epistemic_status: "OBSERVED",
    provenance: "jack-personal-inquiry",
    provenance_note: "Jack Smyth's direct multimodal test on his 11-minute BRXND LA 2025 YouTube talk (youtube.com/watch?v=MHm_zAgki1s).",
    statement: "Passing an 11-minute video with an 11-word YouTube description into Gemini surfaced three on-screen details absent from text metadata: Delta's 91% mention rate vs. rank 7 chart (05:12), American Airlines' Llama 3.1 vs. Gemini 1.5 gap (06:01), and a Bud Light Super Bowl leaf-blower visual gag critique (10:45).",
    metric: "Qualitative extraction of metadata-absent on-screen details",
    value: "3 metadata-absent moments extracted from 11:22 video",
    denominator_and_sample: "Single-video qualitative demonstration (11:22 talk, 11-word YouTube description)",
    collection_context: "2025; Gemini multimodal video input",
    method: "Direct video inspection compared against public YouTube description text.",
    source_url: "https://www.youtube.com/watch?v=MHm_zAgki1s",
    source_section: "Timestamps 05:12, 06:01, 10:45",
    limitations_and_conflicts: "Single-video qualitative proof of capability in Gemini; does not prove all multimodal models interpret video identically or that live web-search agents routinely run full video inference on every query.",
    counterargument: "Demonstrating what Gemini can extract when handed a video directly does not mean default shopping assistants run expensive frame-level video analysis during routine queries.",
    what_would_change_our_mind: "Evidence that production AI answer engines index only transcripts rather than visual frames over the next 12–24 months.",
  },

  // ---- TRANSLATION & REPORTED/UNVERIFIED LEGACY ----
  {
    id: "ev-translation-profound-named",
    version: "1.0",
    superseded_by: null,
    claimIds: ["d-11"],
    workIds: ["w-back-2-brand"],
    lenses: ["translation", "selection"],
    legacyBets: ["differentiation", "anticipation"],
    epistemic_status: "REPORTED_UNVERIFIED",
    provenance: "external-reported",
    provenance_note: "External figure reported in Profound's Dec 2026 B2A Manifesto (tryprofound.com/b2a-marketing); US Instinct study, Australia untested, not independently replicated here.",
    statement: "External reported benchmark (Profound US Instinct study, 294-run subset across 98 categories): naming a #2 challenger brand in the shopper prompt was reported to lift win rate from 9.2% to 72.4% (~8x), and category leaders from 59.2% to 94.9%.",
    metric: "Reported agent selection win rate (open vs. brand-named prompt)",
    value: "#2 challenger: 9.2% -> 72.4%; leader: 59.2% -> 94.9%",
    denominator_and_sample: "294 runs across 98 categories within Profound's 1,781-task US Instinct study (external)",
    collection_context: "Dec 2026; US market; Profound Instinct benchmark (external)",
    method: "Reported by Profound; raw run logs not independently audited by jacksmyth.fyi.",
    source_url: "https://jacksmyth.fyi/back-2-brand",
    source_section: "Premise & Methodology (External references)",
    limitations_and_conflicts: "External vendor-reported figure focused on US DTC durables and B2B SaaS; untested in Australia and not independently replicated.",
    counterargument: "Brand-named prompt lift may be much smaller in supermarket-locked CPG or regulated insurance where retailer/aggregator routing overrides direct brand selection.",
    what_would_change_our_mind: "Independent replication in Australian CPG and services showing smaller or larger brand-named lifts.",
  },
  {
    id: "ev-legacy-b2a-conversion",
    version: "1.0",
    superseded_by: null,
    claimIds: ["d-9"],
    workIds: ["w-b2a"],
    lenses: ["translation"],
    legacyBets: ["differentiation", "anticipation"],
    epistemic_status: "REPORTED_UNVERIFIED",
    provenance: "external-reported",
    provenance_note: "Figure reported in Jack Smyth's June 2025 article in The Drum; underlying methodology and sample denominators are not published in the article text.",
    statement: "Reported figure in The Drum (June 2025): up to 69% conversion-rate improvements from optimising for browsing agents, alongside a June 2025 Brandtech forecast of seven active agents per customer by 2026 in beauty, auto, and travel.",
    metric: "Reported conversion-rate lift and adoption forecast (unverified denominator)",
    value: "Up to 69% reported; 7 active agents forecast",
    denominator_and_sample: "Not published in the public source article (marked reported/unverified)",
    collection_context: "June 2025; The Drum",
    method: "Not independently verifiable from public source text.",
    source_url: "https://www.thedrum.com/open-mic/the-b2a-revolution-why-your-brand-must-win-over-ai-agents",
    source_section: "Published article body",
    limitations_and_conflicts: "Public article does not publish sample size, baseline conversion rate, or control group; treat as historical reported claim, not a verified Field Lab benchmark.",
    counterargument: "Early 2025 adoption forecasts ('seven active agents per customer by 2026') have outpaced actual mainstream consumer agentic checkout adoption.",
    what_would_change_our_mind: "Public release of controlled conversion data with sample sizes and baselines.",
  },
];

export function evidenceForLens(lensId: LensId): EvidenceObject[] {
  return EVIDENCE.filter((e) => e.lenses.includes(lensId));
}

export function lensById(id: string): ResearchLens | undefined {
  return LENSES.find((l) => l.id === id);
}
