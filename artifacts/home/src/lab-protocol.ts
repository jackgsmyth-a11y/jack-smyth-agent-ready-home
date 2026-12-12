// Phase 3 — The Living Lab: versioned research protocol, frontier experiment records,
// archived paid-trial lineage, and safe local proposal-only reflection/evaluation harness.
// Single source of truth for /experiments/field-lab, /api/experiments/field-lab/protocol,
// /experiments/field-lab/protocol.md, /knowledge.json, and read-only MCP search.

import { EVIDENCE, LENSES, type LensId } from "./evidence.js";
import prelaunchBaseline from "./data/prelaunch-baseline-2026-12-10.json";
type ResearchLensId = LensId;

export type ExperimentStatus =
  | "proposed"
  | "pre-registered"
  | "running"
  | "complete"
  | "inconclusive"
  | "withdrawn";

export type ExperimentFamily = "frontier-protocol" | "paid-media-trial";

export type ResultEpistemicStatus = "NOT_YET_RUN" | "OBSERVED" | "INCONCLUSIVE";

export interface LabExperimentRecord {
  id: string;
  family: ExperimentFamily;
  flagship?: boolean;
  version: string;
  superseded_by: string | null;
  title: string;
  question: string;
  why_it_matters_for_marketers: string;
  lenses: ResearchLensId[];
  origin: string;
  date: string;
  owner: string;
  status: ExperimentStatus;
  hypothesis: string;
  competing_hypothesis: string;
  predecessor_evidence_ids: string[];
  why_proposed: string;
  intervention: string;
  comparator: string;
  population_and_materials: string;
  conditions: string;
  primary_metric: string;
  failure_criterion: string;
  human_editorial_criterion: string;
  sample_and_replications: string;
  cost_and_permission_boundary: string;
  data_provenance: string;
  results: {
    epistemic_status: ResultEpistemicStatus;
    observed: string | null;
    nulls_and_error_rates: string | null;
    uncertainty: string;
    interpretation: string | null;
    hypothesised_implication: string;
  };
  limitations: string[];
  reflection: string;
  what_would_change_our_mind: string;
  next_question: string;
  timestamps: {
    created_at: string;
    updated_at: string;
    pre_registered_at?: string;
    completed_at?: string;
  };
}

export const LAB_PROTOCOL_SCHEMA_VERSION = "1.0";

export const LAB_EXPERIMENTS: LabExperimentRecord[] = [
  {
    id: "exp-self-study-fidelity",
    family: "frontier-protocol",
    flagship: true,
    version: "1.0",
    superseded_by: null,
    title: "Self-study: Faithful machine understanding without flattening human appeal",
    question: "Can machines understand this site without making it dull?",
    why_it_matters_for_marketers:
      "Every brand publishing for AI discovery faces the same tension: make your pages easy for machines to parse without turning your brand voice into dull SEO copy. I am testing that trade-off openly on this site first.",
    lenses: ["compression", "selection", "expansion", "translation"],
    origin: "Jack Smyth personal inquiry",
    date: "2026-12-10",
    owner: "Jack Smyth",
    status: "pre-registered",
    hypothesis:
      "Publishing canonical, provenance-bounded evidence records and single-variable structural clarity improvements will raise independent model fidelity (accurate thesis, exact denominators, preserved caveats, distinction from generic GEO) and generativity (actionable, falsifiable next questions) without degrading human editorial quality.",
    competing_hypothesis:
      "Adding machine-readable structure either makes no measurable difference to independent model fidelity outside supplied-source retrieval, or induces formulaic copy that degrades human editorial delight and readability.",
    predecessor_evidence_ids: [
      "ev-smoothing-vocab",
      "ev-smoothing-functional-sharpening",
      "ev-translation-profound-named",
    ],
    why_proposed:
      "Phase 1 and Phase 2 rebuilt jacksmyth.fyi around bounded evidence and human-first prose, while live diagnostics showed the site is technically crawlable yet unindexed by external search engines. Rather than guessing whether structural changes help or hurt, the site itself serves as a transparent longitudinal case study.",
    intervention:
      "One pre-registered single-variable representation change per cycle (e.g., structured evidence metadata alone vs. metadata + visual captioning), never bundling editorial rewrites with schema changes in the same test.",
    comparator:
      "Versioned baseline snapshot of jacksmyth.fyi evaluated under identical model versions and prompt conditions, tested both WITH source supplied (isolating comprehension/fidelity) and WITHOUT source supplied (isolating external discovery/retrieval).",
    population_and_materials:
      "Versioned held-out evaluation corpus (v1.0: 12 queries spanning unbranded category questions, branded queries, all four transformation lenses, adversarial counterevidence prompts, unknown-brand boundary checks, and out-of-scope requests). Held-out set is locked against prompt or copy overfitting.",
    conditions:
      "Log exact model identifier, release/version, date, retrieval mode (source-supplied vs. open-web), temperature/default settings, and repeated independent runs (>=5 per query per condition). Blinded human rubric scoring where feasible.",
    primary_metric:
      "Three separate rubric scores tracked independently (never collapsed into traffic or clicks): (1) Fidelity (0–1: accurate thesis, exact bounded numbers, explicit limitations/provenance, clear distinction from generic GEO); (2) Generativity (0–1: concrete action, overlooked question, falsifiable next test); (3) Discovery (separate binary/rate check for external retrieval & citation without source supplied).",
    failure_criterion:
      "Any candidate change is rejected if Fidelity regresses, if any claim overstates its source denominator or drops caveats, or if it fails the Human Editorial Acceptance Criterion—even if raw Discovery rises.",
    human_editorial_criterion:
      "Mandatory human review by Jack Smyth: prose must remain readable, restrained, Australian plain English, free of SEO/GEO filler or AI clichés, and visually faithful to the warm editorial register.",
    sample_and_replications:
      "12 held-out queries × 2 retrieval modes (source-supplied vs. unassisted) × >=5 independent runs per model family across at least 2 independent model providers.",
    cost_and_permission_boundary:
      "Zero automated spend. Local structural/fixture checks run free; external multi-model evaluation runs require explicit human approval and stay within existing personal quotas. No autonomous commits, deployments, or editorial rewrites.",
    data_provenance:
      "Protocol pre-registered in repository (lab-protocol.ts). Local deterministic retrieval checks are explicitly distinguished from live external search indexation or third-party model evaluations. Zero raw PII collected; no bot/human classification inferred from User-Agent or referrer alone.",
    results: {
      epistemic_status: "NOT_YET_RUN",
      observed: null,
      nulls_and_error_rates: null,
      uncertainty:
        "Not yet measured externally. Local deterministic retrieval passes 10/10 Phase 2 corpus checks, which verifies local endpoint grounding only—not external crawler indexation or independent model comprehension.",
      interpretation: null,
      hypothesised_implication:
        "If fidelity and generativity improve under source-supplied and unassisted runs while passing human editorial review, the protocol becomes a replicable blueprint for brand publishers.",
    },
    limitations: [
      "Local retrieval fixtures do not prove external search engine indexing or unassisted discovery.",
      "Single-site longitudinal case study (N=1 domain); findings will not generalise automatically to high-authority enterprise domains.",
      "External model behaviour drifts across undocumented provider updates.",
    ],
    reflection:
      "Pre-registered and ready for baseline external capture once post-launch search indexation and explicit human approval for external model runs are in place.",
    what_would_change_our_mind:
      "If repeated independent model runs show no fidelity advantage over plain unstructured prose, or if machine-readable clarity consistently forces editorial flattening that human readers reject.",
    next_question:
      "Which single structural element—bounded evidence tables, explicit counterarguments, or visual plate captions—contributes most to faithful third-party model representation?",
    timestamps: {
      created_at: "2026-12-10T00:00:00Z",
      updated_at: "2026-12-10T00:00:00Z",
      pre_registered_at: "2026-12-10T00:00:00Z",
    },
  },
  {
    id: "exp-fractal-fragments",
    family: "frontier-protocol",
    version: "1.0",
    superseded_by: null,
    title: "Brand-fragment recognition: Testing the fractal brand equity hypothesis",
    question: "Would you recognise a brand without its logo?",
    why_it_matters_for_marketers:
      "If machines only recognise your brand when your logo or name is stamped on the asset, distinctive creative craft may be invisible to AI. If coherent meaning survives across stripped fragments, brand building compounds across formats.",
    lenses: ["compression", "expansion"],
    origin: "Jack Smyth personal inquiry",
    date: "2026-12-10",
    owner: "Jack Smyth",
    status: "proposed",
    hypothesis:
      "Brands with coherent cross-modal identity will exhibit higher blind meaning/positioning recognition from masked held-out fragments when text, image, and audiovisual cues are combined than from single-modality fragments alone, without collapsing into mere logo or name matching.",
    competing_hypothesis:
      "Once explicit brand names, logos, and trademarked slogans are masked, models rely on category clichés rather than coherent brand meaning, yielding recognition rates indistinguishable from matched category controls.",
    predecessor_evidence_ids: [
      "ev-smoothing-vocab",
      "ev-expansion-spoken-tradeoffs",
      "ev-expansion-visual-null",
    ],
    why_proposed:
      "Fractal brand equity—a coherent identity recognisable across scales, contexts, fragments, and modalities—is currently an explicitly unproven hypothesis. Before claiming it exists, we need a clean, leakage-free test that separates genuine meaning recognition from name/logo memorisation.",
    intervention:
      "Present masked held-out brand fragments under two conditions: (1) single-modality input (text excerpt alone, still frame alone, or transcript alone) vs. (2) combined cross-modal fragments from the same brand.",
    comparator:
      "Matched negative controls from competing brands in the same category with identical masking of brand names, logos, packaging wordmarks, and URLs.",
    population_and_materials:
      "Consented or public rights-safe brand assets across 6–10 brands spanning 3 categories, split into held-out fragments with all explicit logos, brand names, and distinctive URLs masked prior to inference. Documented leakage audit against training-data verbatim recall.",
    conditions:
      "Identical prompt rubric asking models to infer brand positioning, target buyer job, tonal distinctiveness, and (separately) whether two masked fragments belong to the same brand. Repeated independent runs across >=2 multimodal model families.",
    primary_metric:
      "Same-brand fragment pairing accuracy above matched-control chance baseline (50% for forced pairs) AND blind rubric score for coherent meaning/positioning alignment (distinct from raw brand-name guessing).",
    failure_criterion:
      "Combined cross-modal fragments fail to beat single-modality inputs or matched negative controls on blind meaning alignment, OR recognition collapses completely once verbatim brand cues are masked.",
    human_editorial_criterion:
      "Human reviewers verify that masking removed explicit identifiers without destroying the creative artifact itself, and score whether inferred meanings reflect real brand equity rather than generic category tropes.",
    sample_and_replications:
      "Proposed pilot: 8 brands × 4 masked fragments each (32 fragments), 20 paired trials per condition × 5 independent runs per model.",
    cost_and_permission_boundary:
      "PROPOSED ONLY. Requires rights/consent clearance for non-public assets and explicit human approval before any paid multimodal API inference.",
    data_provenance:
      "Protocol only; zero live runs executed. Fractal brand equity remains explicitly classified as HYPOTHESISED.",
    results: {
      epistemic_status: "NOT_YET_RUN",
      observed: null,
      nulls_and_error_rates: null,
      uncertainty: "Not yet run. No empirical claim is made about fractal brand equity.",
      interpretation: null,
      hypothesised_implication:
        "A positive result would justify deeper study of cross-modal brand coherence; a null result would show that machine recognition still depends primarily on explicit naming and repeated category association.",
    },
    limitations: [
      "Pretraining data leakage cannot be fully eliminated for famous global brands; pilot should include lesser-known consented brands alongside well-known controls.",
      "Small pilot sample cannot estimate population-wide effect sizes.",
    ],
    reflection:
      "Kept deliberately small and rights-safe so any CMO or research partner can replicate the masking protocol on their own consented assets.",
    what_would_change_our_mind:
      "If masked fragments across modalities produce no better coherent meaning recognition than single-modality or random-brand controls, fractal brand equity should be retired as a practical brand-building construct.",
    next_question:
      "Which modality carries the strongest residual brand meaning once logos and brand names are stripped: visual craft, tonal language, or sonic/pacing cues?",
    timestamps: {
      created_at: "2026-12-10T00:00:00Z",
      updated_at: "2026-12-10T00:00:00Z",
    },
  },
  {
    id: "exp-explicit-vs-generic",
    family: "frontier-protocol",
    version: "1.0",
    superseded_by: null,
    title: "Explicit human preference vs. generic category prompts",
    question: "What happens when shoppers ask for a brand by name?",
    why_it_matters_for_marketers:
      "Most AI visibility benchmarks only test generic prompts like 'best cordless vacuum'. Measuring how strongly real human preference overrides model defaults helps CMOs balance demand creation against technical legibility.",
    lenses: ["selection", "translation"],
    origin: "Jack Smyth personal inquiry",
    date: "2026-12-10",
    owner: "Jack Smyth",
    status: "proposed",
    hypothesis:
      "Introducing explicit human preference cues (named brand interest or specific buying-job constraints) will meaningfully alter shortlist inclusion and reduce run-to-run recommendation variance compared with generic category prompts.",
    competing_hypothesis:
      "Even when a user states a brand or buying-job preference, default popularity priors and shortlist truncation dominate, leaving inclusion and variance largely unchanged across runs.",
    predecessor_evidence_ids: [
      "ev-selection-muse-retail",
      "ev-selection-muse-instability",
      "ev-translation-profound-named",
    ],
    why_proposed:
      "Our essay argues that human desire remains primary and machines refract it. Existing studies mostly test generic unbranded prompts ('best cordless vacuum'), leaving open how strongly stated human preference shifts machine selection and routing.",
    intervention:
      "Randomised paired prompts holding budget, geography, and product constraints identical while varying only preference specificity: (A) generic category prompt vs. (B) explicit buying-job constraint vs. (C) named-brand preference.",
    comparator:
      "Matched generic category prompt run under identical model version, system context, and time window.",
    population_and_materials:
      "Heterogeneous set of 6–8 consumer and B2B categories (high-involvement considered purchases vs. low-involvement habitual categories) with both market leaders and mid-tier challenger brands.",
    conditions:
      "Randomised prompt ordering, fresh stateless sessions per run, >=20 independent runs per prompt pair per model, logging exact model version, date, and whether web search/grounding was active.",
    primary_metric:
      "Change in target-brand shortlist inclusion rate (%), run-to-run top-pick stability (agreement rate / Cohen's kappa across >=20 runs), and destination routing (direct brand site vs. retailer/review aggregator).",
    failure_criterion:
      "Explicit preference cues produce <10 percentage-point lift in shortlist inclusion or fail to improve run-to-run stability relative to matched generic controls.",
    human_editorial_criterion:
      "Prompts must reflect realistic human phrasing gathered from natural buying questions rather than artificial benchmark templates.",
    sample_and_replications:
      "Proposed pilot: 6 categories × 3 preference levels × 20 independent runs (360 stateless prompts per model family).",
    cost_and_permission_boundary:
      "PROPOSED ONLY. Zero paid spend committed; requires explicit human approval before executing API batches.",
    data_provenance:
      "Protocol only; zero live runs executed.",
    results: {
      epistemic_status: "NOT_YET_RUN",
      observed: null,
      nulls_and_error_rates: null,
      uncertainty: "Not yet run. Category heterogeneity expected to be large.",
      interpretation: null,
      hypothesised_implication:
        "Quantifying how much stated human desire overrides generic model priors helps CMOs decide where to invest in demand creation vs. structured machine legibility.",
    },
    limitations: [
      "Stateless API runs may differ from logged-in consumer chat interfaces with personal memory and web browsing.",
      "Results will vary by category familiarity and training cutoff.",
    ],
    reflection:
      "Directly tests the central claim of the Translation lens—that human desire is the origin, not a passive afterthought.",
    what_would_change_our_mind:
      "If explicit human brand preference barely moves machine recommendations or routing, machine selection priors are far more rigid than our thesis assumes.",
    next_question:
      "Does a mild human preference ('I usually like X, what else should I look at?') get reinforced or systematically diluted by comparison-assistant defaults?",
    timestamps: {
      created_at: "2026-12-10T00:00:00Z",
      updated_at: "2026-12-10T00:00:00Z",
    },
  },
  {
    id: "exp-multimodal-increment",
    family: "frontier-protocol",
    version: "1.1",
    superseded_by: null,
    title: "The Transcript Blindfold Test",
    question: "What does a model learn from watching rather than reading?",
    why_it_matters_for_marketers:
      "Before shifting creative budgets toward video for AI discovery, marketers need to know whether models genuinely read visual craft, comedy, and physical product proof—or whether they mostly scrape the spoken transcript.",
    lenses: ["expansion"],
    origin: "Jack Smyth personal inquiry",
    date: "2026-12-10",
    owner: "Jack Smyth",
    status: "proposed",
    hypothesis:
      "Native audiovisual runs on Gemini will surface verifiable non-textual brand attributes (visual comedy payoffs, craft/emotional pacing, physical product proof) that are absent from blindfolded verbatim transcripts and Share of Model text baselines, with bounded hallucination rates.",
    competing_hypothesis:
      "Multimodal models derive almost all usable brand meaning from spoken transcripts, on-screen captions, and metadata, adding fewer than 1 verifiable non-textual attribute per spot on average or generating more hallucinations than genuine audiovisual increments.",
    predecessor_evidence_ids: [
      "ev-expansion-spoken-tradeoffs",
      "ev-expansion-visual-null",
      "ev-expansion-brxnd-video",
    ],
    why_proposed:
      "Expansion is the creative frontier of the essay, but our 16-pair pilot found spoken comparison language (2.3x spoken cues per minute) while visual metrics stayed flat at pilot size. This 12-ad Transcript Blindfold Test isolates what native video ingestion actually adds over text baselines and verbatim transcripts.",
    intervention:
      "Arm B (Native Audiovisual): Feed complete short-form brand commercials (15–60s) natively to Gemini via YouTube fileData.fileUri under an identical structured extraction rubric capturing brand positioning, tonal craft, physical proof, and timestamped visual/audio cues.",
    comparator:
      "Arm A (Transcript Blindfold): Tightly matched text-only condition containing only the verbatim spoken transcript, on-screen text captions, and title/description metadata—zero video frames or audio waveform—paired with Share of Model text baselines via SoM MCP.",
    population_and_materials:
      "12 publicly available or consented short-form brand commercials split evenly across 3 creative archetypes: 4 visual comedy spots, 4 craft/emotion spots, and 4 product-proof spots—explicitly including 3 fresh 2026 leakage-control spots (one per archetype) to guard against pretraining recall. Runnable harness: artifacts/home/scripts/multimodal-blindfold-pilot.mjs.",
    conditions:
      "Identical structured extraction rubric across Arm A (blindfolded text) and Arm B (native audiovisual YouTube fileData.fileUri), paired with optional Share of Model text baselines via SoM MCP. Every extracted claim is audited by gemini-decision-1 plus blind human review into three strict buckets: (a) verbatim_from_text, (b) verifiable_audiovisual_increment (requiring a verified MM:SS timestamp and genuine brand-positioning relevance), and (c) unsupported_or_hallucinated.",
    primary_metric:
      "Net verifiable timestamped audiovisual increments surfaced in Arm B over Arm A per commercial, reported alongside hallucination rate (%), Share of Model text-baseline overlap, and fresh-2026 leakage-control parity.",
    failure_criterion:
      "Pre-registered null gate: publish a null result if native audiovisual input adds fewer than 1.0 verifiable non-textual brand attribute per asset on average, OR if total unsupported/hallucinated claims exceed total verifiable audiovisual increments.",
    human_editorial_criterion:
      "Blind human reviewers verify timestamps and confirm surfaced visual/audio cues reflect real brand meaning, comedy payoff, or product proof rather than trivial scene-description filler ('person wears blue shirt').",
    sample_and_replications:
      "Proposed pilot: 12 commercials (4 visual comedy, 4 craft/emotion, 4 product proof; including 3 fresh 2026 leakage-control spots) × 2 arms (Arm A blindfolded text vs. Arm B native audiovisual) audited by gemini-decision-1 + blind human review via artifacts/home/scripts/multimodal-blindfold-pilot.mjs.",
    cost_and_permission_boundary:
      "PROPOSED ONLY. Dry-run harness runs locally at zero cost (--dry-run); live Gemini API + SoM MCP runs require explicit human approval and GEMINI_API_KEY.",
    data_provenance:
      "Protocol and runnable zero-dependency script (artifacts/home/scripts/multimodal-blindfold-pilot.mjs) staged in repository; zero live runs executed.",
    results: {
      epistemic_status: "NOT_YET_RUN",
      observed: null,
      nulls_and_error_rates: null,
      uncertainty: "Not yet run. Expect variance across creative archetypes (visual comedy vs. product proof) and fresh 2026 leakage-control spots vs. iconic archive ads.",
      interpretation: null,
      hypothesised_implication:
        "Distinguishes genuine multimodal brand expansion from transcript-only retrieval or pretraining memorisation dressed up as video comprehension.",
    },
    limitations: [
      "12-ad pilot measures model extraction increment across input modalities, not downstream search ranking or human purchase persuasion.",
      "Different multimodal models sample frames and audio differently; findings are model- and version-specific.",
    ],
    reflection:
      "Keeps our Expansion claims honest by forcing native video runs through a blindfolded transcript control, fresh 2026 leakage controls, gemini-decision-1 auditing, and blind human review.",
    what_would_change_our_mind:
      "If native audiovisual runs add <1 verifiable non-textual brand attribute per spot on average—or hallucinate more than they genuinely see—multimodal brand expansion is overstated for current models and we publish the null.",
    next_question:
      "When a brand invests in visual comedy, craft/emotion, or physical product proof, which archetype survives cleanest into downstream category recommendations?",
    timestamps: {
      created_at: "2026-12-10T00:00:00Z",
      updated_at: "2026-12-12T00:00:00Z",
    },
  },
  {
    id: "exp-paid-cycle-01",
    family: "paid-media-trial",
    version: "1.0",
    superseded_by: null,
    title: "Paid trial archive — Cycle 01: Verdict-first benchmark vs. generic case study",
    question:
      "Does leading a B2B Demand Gen ad with a falsifiable third-party benchmark ('89% of B2B AI citations skip vendor sites') lift both upper-funnel CTR and on-site reading depth compared with generic case-study framing?",
    why_it_matters_for_marketers:
      "Offered an early directional illustration (~17 vs ~10 deep readers across 542 server arrivals; Cycle 01 paid flight: 41,584 impressions, 764 clicks) of how feed clicks can diverge from reading depth: a sharp third-party stat won +29.4% relative CTR, yet trailed the quieter control on >50% reading depth (3.8% vs. 6.3%, directional).",
    lenses: ["selection", "translation"],
    origin: "Jack Smyth personal inquiry · Living Lab A$100 media-trial instrument",
    date: "2026-11-18",
    owner: "Jack Smyth",
    status: "complete",
    hypothesis:
      "Variant A (verdict-first independent benchmark) beats Variant B (generic brand case study) by >=+15% relative CTR with >=75% Bayesian probability without sacrificing on-site >50% scroll depth.",
    competing_hypothesis:
      "A sharp curiosity-gap statistic wins clicks from casual scrollers while conventional framing attracts fewer but deeper readers.",
    predecessor_evidence_ids: ["ev-selection-creator-share"],
    why_proposed:
      "First live A$100 Living Lab media-trial instrument testing whether empirical candour outperforms generic B2B growth copy in a real auction.",
    intervention:
      "Variant A: Verdict-first independent benchmark headline on matched charcoal-and-lemon card.",
    comparator:
      "Variant B: Generic B2B brand growth case study headline on identical visual template, run simultaneously in the same AU Demand Gen campaign.",
    population_and_materials:
      "Australian Google Ads Demand Gen impressions (2026-11-18 to 2026-12-02), matched static creative cards isolating copy framing alone.",
    conditions:
      "Google Ads Demand Gen (AU), hard monthly cap A$100 (A$10/day, A$95 synced pause alert), Bayesian Beta-Binomial evaluation + server-side UTM landing telemetry.",
    primary_metric:
      "Relative CTR lift (%) with Bayesian P(A > B) and P(A > 1.15B), paired with secondary on-site >50% scroll depth rate.",
    failure_criterion:
      "Variant A fails to clear +15% relative CTR at >=75% Bayesian probability, OR wins clicks while losing on-site reading depth.",
    human_editorial_criterion:
      "Both ad variants use grounded, non-misleading claims matching the landing page content.",
    sample_and_replications:
      "41,584 total impressions, 764 clicks; frozen verdict snapshot (2026-12-03): 542 server HTML arrivals; later cumulative tracker snapshot (2026-12-10): 563 server HTML arrivals / 273 JS landing views; settled spend A$100.38 (+0.38% Google Ads auction overdelivery past the A$100 cap).",
    cost_and_permission_boundary:
      "Hard-capped A$100 Google Ads grant (settled A$100.38 due to 0.38% auction overdelivery). Closed and archived; zero ongoing spend.",
    data_provenance:
      "Observed via Google Ads API v20 (campaign 23764501130, AU) + atomic Firestore UTM telemetry. Two dated snapshots preserved without silent overwrite: frozen post-flight verdict (2026-12-03, n=542 server arrivals, /experiments/field-lab/verdicts/cycle-2026-11.md) and later cumulative tracker (2026-12-10, n=563 server / 273 JS arrivals).",
    results: {
      epistemic_status: "OBSERVED",
      observed:
        "Variant A achieved 2.20% CTR vs. Variant B 1.70% CTR (+29.4% relative lift; 99.9% Bayesian probability A > B in this single non-randomised AU Demand Gen flight). On-site >50% scroll depth inverted: frozen 2026-12-03 verdict snapshot (n=542 server arrivals) recorded 3.8% vs. 6.3% (18.8% posterior); later 2026-12-10 cumulative JS tracker (n=273 JS landings, 563 server arrivals including post-flight residual traffic) recorded 4.6% vs. 6.7%.",
      nulls_and_error_rates:
        "Mixed trade-off result: primary CTR hypothesis passed, secondary reading-depth hypothesis failed (control won >50% scroll depth). Click-to-JS-landing drop-off (~64%) showed substantial mobile/in-app drop-off before JS hydration, requiring server-side UTM arrival tracking.",
      uncertainty:
        "Single A$100 AU Demand Gen flight; small on-site scroll denominator (273 JS landing views) leaves wide credible intervals on scroll depth.",
      interpretation:
        "A provocative third-party statistic reliably buys attention in-feed, but curiosity-gap clicks do not automatically convert into deep reading.",
      hypothesised_implication:
        "Creative format and human authenticity—not just sharper statistics—may be needed to hold attention past the click, motivating Cycle 02.",
    },
    limitations: [
      "Small single-market A$100 flight; not generalisable to purchase conversions or enterprise pipeline.",
      "High click-to-JS-landing attrition on Demand Gen placements limits downstream engagement precision.",
    ],
    reflection:
      "Cycle 01 showed the value of tracking a counter-metric alongside CTR: had we looked only at clicks, we would have declared an unqualified win and missed the scroll-depth inversion.",
    what_would_change_our_mind:
      "Replicating across a higher-intent placement or video format where verdict-first framing wins both CTR and >50% reading depth.",
    next_question:
      "Does visibly human 9:16 screen craft outperform a polished generative-AI studio spot on both CTR and on-site reading depth? (See exp-paid-cycle-02.)",
    timestamps: {
      created_at: "2026-11-18T00:00:00Z",
      updated_at: "2026-12-03T06:19:02Z",
      pre_registered_at: "2026-11-18T00:00:00Z",
      completed_at: "2026-12-03T06:19:02Z",
    },
  },
  {
    id: "exp-paid-cycle-02",
    family: "paid-media-trial",
    version: "1.0",
    superseded_by: null,
    title: "Paid trial staged — Cycle 02: Human screen craft vs. generative-AI studio control",
    question:
      "Does a visibly human 22-second 9:16 desktop screen-recording with webcam PiP beat a polished generative-AI studio spot on both Demand Gen CTR and >50% on-site scroll depth?",
    why_it_matters_for_marketers:
      "Tests a live budget question for 2026 creative teams: does raw, visibly human craft hold attention past the click better than polished AI-generated video?",
    lenses: ["expansion", "translation"],
    origin: "Jack Smyth personal inquiry · Living Lab A$100 media-trial instrument",
    date: "2026-12-07",
    owner: "Jack Smyth",
    status: "pre-registered",
    hypothesis:
      "Variant A (raw human 9:16 screen craft) beats Variant B (gemini-omni-1.2-flash studio control) at >=80% Bayesian CTR probability while clearing >=50% Bayesian probability on >50% scroll depth.",
    competing_hypothesis:
      "Polished AI studio production holds feed attention better or converts equally well, showing no measurable engagement penalty against raw human craft.",
    predecessor_evidence_ids: ["ev-expansion-spoken-tradeoffs", "ev-expansion-brxnd-video"],
    why_proposed:
      "Directly follows Cycle 01's CTR-vs-scroll trade-off: tests whether visible human craft closes the gap between clicking an ad and staying to read.",
    intervention:
      "Variant A: Raw 22s 9:16 desktop screen-recording with human webcam PiP (strictly human-recorded; never AI-generated).",
    comparator:
      "Variant B: Matched 22s 9:16 studio control generated via gemini-omni-1.2-flash (staged at /lab/cycle-2026-12/variant-b.mp4).",
    population_and_materials:
      "Australian Google Ads Demand Gen 9:16 vertical placements; Team Multimodality winning pitch (87/100 Judge score).",
    conditions:
      "Dry-run v1 staged; flight waits on Jack's human recording and explicit flight activation. Hard cap A$100 unchanged.",
    primary_metric:
      "Bayesian P(A > B) on CTR (>=80% threshold) paired with Bayesian P(A > B) on >50% scroll depth (>=50% threshold).",
    failure_criterion:
      "Variant A fails to clear the 80% Bayesian CTR bar or loses >50% scroll depth against the AI studio control.",
    human_editorial_criterion:
      "Variant A must be genuinely recorded by Jack without synthetic avatar/voice substitution.",
    sample_and_replications:
      "Single A$100 Demand Gen flight (~20,000–40,000 projected impressions based on Cycle 01 CPM).",
    cost_and_permission_boundary:
      "Hard-capped A$100 monthly grant; currently staged in dry-run-v1 with zero active spend until human recording and approval.",
    data_provenance:
      "Staged in wet-lab.ts (cycle-2026-12). Zero live impressions or spend to date.",
    results: {
      epistemic_status: "NOT_YET_RUN",
      observed: null,
      nulls_and_error_rates: null,
      uncertainty: "Staged only; waiting on Variant A human recording.",
      interpretation: null,
      hypothesised_implication:
        "Tests whether visible human craft earns higher reading depth than synthetic studio polish in a real paid auction.",
    },
    limitations: [
      "Single A$100 flight cannot separate novelty of raw screen-recording from generalisable 'human vs. AI' preference.",
    ],
    reflection:
      "Preserved honestly as one instrument inside the broader Living Lab—not the defining premise of the site.",
    what_would_change_our_mind:
      "If the AI studio control beats raw human screen craft on both CTR and on-site reading depth.",
    next_question:
      "If human craft wins on-site depth, does that advantage persist when the video is ingested by multimodal AI models rather than human scrollers?",
    timestamps: {
      created_at: "2026-12-07T00:00:00Z",
      updated_at: "2026-12-10T00:00:00Z",
      pre_registered_at: "2026-12-07T00:00:00Z",
    },
  },
];

export function experimentById(id: string): LabExperimentRecord | undefined {
  return LAB_EXPERIMENTS.find((exp) => exp.id === id);
}

// ---- Loop 1: Scientific proposal derivation (deterministic, proposal-only) ----

export interface ScientificNextProposal {
  proposal_id: string;
  derived_from_experiment_id: string;
  derived_from_status: ExperimentStatus;
  auto_promoted: false;
  requires_human_approval: true;
  label: "PROPOSAL_ONLY";
  proposed_question: string;
  rationale_from_results_and_counterarguments: string;
  linked_counterarguments: Array<{ lens: ResearchLensId; counterargument: string }>;
  suggested_comparator: string;
  what_would_change_our_mind: string;
}

export function deriveNextProposal(experimentId: string): ScientificNextProposal | null {
  const exp = experimentById(experimentId);
  if (!exp) return null;
  const linkedCounterarguments = exp.lenses
    .map((lid) => LENSES.find((l) => l.id === lid))
    .filter((l): l is NonNullable<typeof l> => Boolean(l))
    .map((l) => ({ lens: l.id, counterargument: l.strongestCounterargument }));

  const evidenceSummary =
    exp.results.epistemic_status === "OBSERVED" && exp.results.observed
      ? `Completed observation: ${exp.results.observed} Null/trade-off noted: ${exp.results.nulls_and_error_rates || "none recorded"}.`
      : `Current status is "${exp.status}" (${exp.results.epistemic_status}); this proposal is a pre-registered follow-on contingency only and must wait for predecessor evidence.`;

  return {
    proposal_id: `prop-after-${exp.id}`,
    derived_from_experiment_id: exp.id,
    derived_from_status: exp.status,
    auto_promoted: false,
    requires_human_approval: true,
    label: "PROPOSAL_ONLY",
    proposed_question: exp.next_question,
    rationale_from_results_and_counterarguments: `${evidenceSummary} Reflection: ${exp.reflection}`,
    linked_counterarguments: linkedCounterarguments,
    suggested_comparator:
      "Single-variable matched comparator holding model version, prompt constraints, and creative template constant, with pre-declared failure criterion.",
    what_would_change_our_mind: exp.what_would_change_our_mind,
  };
}

// ---- Loop 2: Experiential proposal-only evaluation harness ----

export interface ExperientialRubricSnapshot {
  version: string;
  discovery_rate: number; // 0..1 (separate from fidelity; never sole objective)
  fidelity_score: number; // 0..1 (accurate thesis, bounded numbers, caveats, != generic GEO)
  generativity_score: number; // 0..1 (actionable, overlooked question, falsifiable test)
  guardrails: {
    accurate_claims_only: boolean;
    no_manipulation_or_seo_filler: boolean;
    accessibility_wcag_aa_pass: boolean;
    human_editorial_appeal_pass: boolean;
  };
}

export interface ProposalEvalInput {
  candidate_id: string;
  run_mode: "SIMULATED_FIXTURE_ONLY" | "LOCAL_HELD_OUT_EVAL";
  single_variable_change: string;
  rationale: string;
  baseline: ExperientialRubricSnapshot;
  candidate: ExperientialRubricSnapshot;
}

export interface ProposalEvalDecision {
  candidate_id: string;
  run_mode: "SIMULATED_FIXTURE_ONLY" | "LOCAL_HELD_OUT_EVAL";
  decision: "recommend_for_human_review" | "reject_guardrail_failed" | "reject_no_fidelity_or_generativity_gain";
  auto_applied: false;
  requires_human_approval: true;
  single_variable_change: string;
  rationale: string;
  deltas: {
    discovery_delta: number;
    fidelity_delta: number;
    generativity_delta: number;
  };
  failed_guardrails: string[];
  summary: string;
  rollback_plan: string;
}

export function evaluateProposalCandidate(input: ProposalEvalInput): ProposalEvalDecision {
  const g = input.candidate.guardrails;
  const failedGuardrails: string[] = [];
  if (!g.accurate_claims_only) failedGuardrails.push("accurate_claims_only");
  if (!g.no_manipulation_or_seo_filler) failedGuardrails.push("no_manipulation_or_seo_filler");
  if (!g.accessibility_wcag_aa_pass) failedGuardrails.push("accessibility_wcag_aa_pass");
  if (!g.human_editorial_appeal_pass) failedGuardrails.push("human_editorial_appeal_pass");

  const discoveryDelta = Number((input.candidate.discovery_rate - input.baseline.discovery_rate).toFixed(3));
  const fidelityDelta = Number((input.candidate.fidelity_score - input.baseline.fidelity_score).toFixed(3));
  const generativityDelta = Number((input.candidate.generativity_score - input.baseline.generativity_score).toFixed(3));

  // Hard rule: guardrails and fidelity strictly trump discovery gains.
  if (failedGuardrails.length > 0 || fidelityDelta < 0) {
    const reasons = [
      ...(failedGuardrails.length > 0 ? [`failed guardrails: ${failedGuardrails.join(", ")}`] : []),
      ...(fidelityDelta < 0 ? [`fidelity regressed (${fidelityDelta})`] : []),
    ];
    return {
      candidate_id: input.candidate_id,
      run_mode: input.run_mode,
      decision: "reject_guardrail_failed",
      auto_applied: false,
      requires_human_approval: true,
      single_variable_change: input.single_variable_change,
      rationale: input.rationale,
      deltas: {
        discovery_delta: discoveryDelta,
        fidelity_delta: fidelityDelta,
        generativity_delta: generativityDelta,
      },
      failed_guardrails: failedGuardrails,
      summary: `REJECTED (${reasons.join("; ")}). Fidelity and human editorial guardrails strictly override any discovery delta (${discoveryDelta >= 0 ? "+" : ""}${discoveryDelta}).`,
      rollback_plan: "No change applied; baseline snapshot remains active.",
    };
  }

  if (fidelityDelta <= 0 && generativityDelta <= 0) {
    return {
      candidate_id: input.candidate_id,
      run_mode: input.run_mode,
      decision: "reject_no_fidelity_or_generativity_gain",
      auto_applied: false,
      requires_human_approval: true,
      single_variable_change: input.single_variable_change,
      rationale: input.rationale,
      deltas: {
        discovery_delta: discoveryDelta,
        fidelity_delta: fidelityDelta,
        generativity_delta: generativityDelta,
      },
      failed_guardrails: [],
      summary:
        "REJECTED (no improvement on fidelity or generativity). Raw discovery alone does not justify an editorial or structural change.",
      rollback_plan: "No change applied; baseline snapshot remains active.",
    };
  }

  return {
    candidate_id: input.candidate_id,
    run_mode: input.run_mode,
    decision: "recommend_for_human_review",
    auto_applied: false,
    requires_human_approval: true,
    single_variable_change: input.single_variable_change,
    rationale: input.rationale,
    deltas: {
      discovery_delta: discoveryDelta,
      fidelity_delta: fidelityDelta,
      generativity_delta: generativityDelta,
    },
    failed_guardrails: [],
    summary: `RECOMMENDED FOR HUMAN APPROVAL (fidelity ${fidelityDelta >= 0 ? "+" : ""}${fidelityDelta}, generativity ${generativityDelta >= 0 ? "+" : ""}${generativityDelta}, discovery ${discoveryDelta >= 0 ? "+" : ""}${discoveryDelta}; all 4 guardrails passed).`,
    rollback_plan: `Revert single-variable commit for ${input.candidate_id} to baseline ${input.baseline.version} if post-review human or held-out checks regress.`,
  };
}

const SIMULATED_BASELINE: ExperientialRubricSnapshot = {
  version: "baseline-phase2-fixture",
  discovery_rate: 0.42,
  fidelity_score: 0.74,
  generativity_score: 0.68,
  guardrails: {
    accurate_claims_only: true,
    no_manipulation_or_seo_filler: true,
    accessibility_wcag_aa_pass: true,
    human_editorial_appeal_pass: true,
  },
};

// Explicitly labelled SIMULATED_FIXTURE_ONLY examples showing how the proposal-only loop
// evaluates both a valid improvement and a guardrail-failing discovery hack.
export const EXPERIENTIAL_EVAL_FIXTURES: ProposalEvalDecision[] = [
  evaluateProposalCandidate({
    candidate_id: "cand-fix-01-counterarg-summaries",
    run_mode: "SIMULATED_FIXTURE_ONLY",
    single_variable_change:
      "Add concise per-lens 'What would change our mind' lines to /research.md without altering homepage prose.",
    rationale:
      "Tests whether surfacing falsification criteria directly in Markdown improves independent model fidelity and counterargument retrieval.",
    baseline: SIMULATED_BASELINE,
    candidate: {
      version: "cand-fix-01",
      discovery_rate: 0.44,
      fidelity_score: 0.9,
      generativity_score: 0.81,
      guardrails: {
        accurate_claims_only: true,
        no_manipulation_or_seo_filler: true,
        accessibility_wcag_aa_pass: true,
        human_editorial_appeal_pass: true,
      },
    },
  }),
  evaluateProposalCandidate({
    candidate_id: "cand-fix-02-keyword-stuffed-headings",
    run_mode: "SIMULATED_FIXTURE_ONLY",
    single_variable_change:
      "Replace understated essay headings with keyword-dense 'AI SEO / GEO Brand Optimization' headings.",
    rationale:
      "Adversarial guardrail test: verifies that a change boosting raw discovery at the expense of fidelity and editorial integrity is automatically rejected.",
    baseline: SIMULATED_BASELINE,
    candidate: {
      version: "cand-fix-02",
      discovery_rate: 0.64,
      fidelity_score: 0.6,
      generativity_score: 0.65,
      guardrails: {
        accurate_claims_only: true,
        no_manipulation_or_seo_filler: false,
        accessibility_wcag_aa_pass: true,
        human_editorial_appeal_pass: false,
      },
    },
  }),
];

// ---- Verified Telemetry & Automation State (Read-Only Audit Snapshot) ----

export const TELEMETRY_AND_AUTOMATION_AUDIT = {
  audited_at: "2026-12-10",
  what_runs_today: [
    "Zero-PII aggregate counters live on Cloud Firestore (/api/self-opt/summary): 180 page views, 118 Core Web Vitals samples, and 38 historical interface view toggles (retired UI control) in Dec 2026. Those counters log aggregate clicks only and do NOT identify human vs. AI agent visitors.",
    "Cycle 01 paid media trial (cycle-2026-11) completed on AU Google Ads Demand Gen at A$100.38 (+0.38% auction overdelivery past A$100 cap). Its post-flight verdict summary (/experiments/field-lab/verdicts/cycle-2026-11.md) was auto-published as generated synthesis (notJackSpeaking: true)—separate from editorial site changes, which are strictly proposal-only.",
    "Cycle 02 paid media trial (cycle-2026-12) staged in dry-run-v1 awaiting Jack’s human recording of Variant A; zero active ad spend.",
    "Weekly reflection workflow (.github/workflows/monthly-self-opt.yml) opens proposal-only pull requests on schedule; automated merging is disabled on main for all tiers (including Tier 0 and Tier 1), and editorial, claim, schema, experiment, and governance files are denied from auto-apply.",
  ],
  what_is_not_measured_yet: [
    "External unassisted model discovery rate across third-party LLM providers (prospective baseline not yet run; requires explicit human approval after launch).",
    "External search engine indexation status (requires Google Search Console / Bing Webmaster verification post-launch; local retrieval does not prove indexation).",
    "Blinded human editorial appeal rubric scores on candidate single-variable changes (protocol pre-registered; zero live runs yet).",
    "Prompt text, visitor identities, or bot-vs-human classification from User-Agent or UI clicks (intentionally NOT collected under data-minimisation policy).",
  ],
  governance_gaps_flagged: [
    "Closed on main: gh pr merge auto-merge removed from .github/workflows/monthly-self-opt.yml and ALLOWED_TIER1_FILES restricted to telemetry-client.ts with a defense-in-depth deny list. Note distinction: completed paid-trial verdicts auto-publish with notJackSpeaking provenance, whereas site/editorial changes remain strictly proposal-only.",
    "Last Google Ads sync was 2026-12-03T06:19:02Z (expected while no paid flight is live).",
  ],
  data_minimisation:
    "Aggregate counters and referrer hostnames only. No prompts, visitor IDs, cookies, IP addresses, or personal details are stored in telemetry.",
};

export function buildLabProtocolPayload(base: string) {
  return {
    schema_version: LAB_PROTOCOL_SCHEMA_VERSION,
    lab_url: `${base}/experiments/field-lab`,
    protocol_markdown_url: `${base}/experiments/field-lab/protocol.md`,
    research_catalogue_url: `${base}/research`,
    research_loop: ["Question", "Test", "Evidence", "Reflection", "Next question"],
    governance: {
      human_editor: "Jack Smyth",
      auto_merge_enabled: false,
      autonomous_editorial_rewrites: false,
      autonomous_budget_changes: false,
      auto_publish_submissions: false,
      fidelity_trumps_discovery: true,
    },
    prelaunch_baseline: {
      baseline_id: prelaunchBaseline.baseline_id,
      captured_at: prelaunchBaseline.captured_at,
      production_git_main_sha: prelaunchBaseline.production_git_main_sha,
      surfaces_archived: prelaunchBaseline.production_surfaces.length,
      mcp_tools_archived: prelaunchBaseline.production_mcp_manifest?.tool_count ?? 0,
      frozen_held_out_corpus_version: prelaunchBaseline.frozen_held_out_corpus.corpus_version,
      frozen_held_out_query_count: prelaunchBaseline.frozen_held_out_corpus.queries.length,
      methodological_distinction: prelaunchBaseline.methodological_distinction,
    },
    counts: {
      total_experiments: LAB_EXPERIMENTS.length,
      frontier_protocols: LAB_EXPERIMENTS.filter((e) => e.family === "frontier-protocol").length,
      paid_media_trials: LAB_EXPERIMENTS.filter((e) => e.family === "paid-media-trial").length,
      complete: LAB_EXPERIMENTS.filter((e) => e.status === "complete").length,
      pre_registered: LAB_EXPERIMENTS.filter((e) => e.status === "pre-registered").length,
      proposed: LAB_EXPERIMENTS.filter((e) => e.status === "proposed").length,
    },
    experiments: LAB_EXPERIMENTS.map((exp) => ({
      ...exp,
      predecessor_evidence: exp.predecessor_evidence_ids
        .map((id) => EVIDENCE.find((ev) => ev.id === id))
        .filter(Boolean)
        .map((ev) => ({
          id: ev!.id,
          epistemic_status: ev!.epistemic_status,
          statement: ev!.statement,
          source_url: ev!.source_url.startsWith("/") ? `${base}${ev!.source_url}` : ev!.source_url,
        })),
    })),
    scientific_next_proposals: [
      deriveNextProposal("exp-paid-cycle-01"),
      deriveNextProposal("exp-self-study-fidelity"),
    ].filter(Boolean),
    experiential_loop_fixtures: {
      warning:
        "SIMULATED_FIXTURE_ONLY — synthetic guardrail walkthroughs testing our safety rules locally; NOT empirical findings or live external measurements.",
      decisions: EXPERIENTIAL_EVAL_FIXTURES,
    },
    telemetry_and_automation_audit: TELEMETRY_AND_AUTOMATION_AUDIT,
    observed_discovery_fidelity_incidents: [
      {
        id: "inc-2026-12-11-claude-prefill-url-provenance",
        observed_at: "2026-12-11T07:53:00Z",
        local_time: "2026-12-11 18:53 AEDT",
        client: "Claude.ai Opus (consumer web chat)",
        axis: ["discovery", "fidelity"],
        incident_summary:
          "Clicking the homepage 'Open in Claude' link for the then-default skincare example prefilled four punctuation-wrapped .md URLs via https://claude.ai/new?q=... without explicit link-opening approval. Claude rejected all four URLs with: 'Claude can only open links from the conversation or ones you approve, so this link wasn't opened.' Web search for jacksmyth.fyi also returned no discovery fallback.",
        retest_outcome:
          "Confirmed twice: (1) in the same Claude chat, sending a manual message stating 'I approve opening each of them' with the homepage and all four .md URLs bare on separate lines succeeded for 5/5 URLs; (2) in an independent fresh incognito Claude Opus 5.5 session (no chat history or memory), manually sending 'I approve opening these public sources. Please read them before answering:' plus the four bare .md URLs on individual lines succeeded for 4/4 pages, cited ai-smoothing.md, and kept external research distinct from unmeasured brand outcomes.",
        fidelity_observation:
          "Claude explicitly reported that its fetch layer summarizes retrieved pages using a smaller model—creating a numerical and caveat compression risk separate from HTTP reachability.",
        server_diagnostics:
          "All HTML and .md routes returned HTTP 200 directly (zero redirects) with text/markdown or text/html content types to Claude-User/1.0, ClaudeBot/1.0, and Claude-SearchBot/1.0; /robots.txt allows all crawlers. Cloud Run access logs for 07:53Z could not be read by myna-deployer (PERMISSION_DENIED); server-side log hit count at 07:53Z remains unverified.",
        open_verification:
          "Manual bare-URL approval mechanism is independently validated; a fresh live click of the actual site 'Open in Claude' ?q= prefill button still requires live validation to confirm whether ?q= prefill provenance passes or requires the one-click self-contained brief / manual copy fallback.",
      },
    ],
  };
}

export function renderLabProtocolMarkdown(base: string): string {
  const frontier = LAB_EXPERIMENTS.filter((e) => e.family === "frontier-protocol");
  const paid = LAB_EXPERIMENTS.filter((e) => e.family === "paid-media-trial");
  const lines: string[] = [
    "# Living Lab Research Protocol — jacksmyth.fyi",
    "",
    `> Schema version: ${LAB_PROTOCOL_SCHEMA_VERSION} · Human editor: Jack Smyth · Proposal-only learning loops (zero autonomous deploys, editorial rewrites, or budget changes).`,
    `> Canonical HTML: ${base}/experiments/field-lab · JSON: ${base}/api/experiments/field-lab/protocol · Evidence catalogue: ${base}/research.md`,
    "",
    "## The Research Loop",
    "",
    "Question -> Test -> Evidence (including nulls) -> Reflection -> Next question",
    "",
    "## Frontier Research Protocols (Not Yet Run Externally)",
    "",
  ];

  for (const exp of frontier) {
    lines.push(
      `### ${exp.id}: ${exp.title}`,
      `- **Status:** \`${exp.status}\` · **Results:** \`${exp.results.epistemic_status}\` · **Lenses:** ${exp.lenses.join(", ")} · **Version:** ${exp.version}`,
      `- **Question:** ${exp.question}`,
      `- **Hypothesis:** ${exp.hypothesis}`,
      `- **Competing hypothesis:** ${exp.competing_hypothesis}`,
      `- **Intervention:** ${exp.intervention}`,
      `- **Comparator:** ${exp.comparator}`,
      `- **Materials & sampling:** ${exp.population_and_materials}`,
      `- **Conditions:** ${exp.conditions}`,
      `- **Primary metric:** ${exp.primary_metric}`,
      `- **Failure criterion:** ${exp.failure_criterion}`,
      `- **Human editorial criterion:** ${exp.human_editorial_criterion}`,
      `- **Cost & permission boundary:** ${exp.cost_and_permission_boundary}`,
      `- **Predecessor evidence IDs:** ${exp.predecessor_evidence_ids.join(", ")}`,
      `- **Uncertainty:** ${exp.results.uncertainty}`,
      `- **What would change our mind:** ${exp.what_would_change_our_mind}`,
      `- **Next question:** ${exp.next_question}`,
      "",
    );
  }

  lines.push("## Paid Media-Trial Instrument (Archived & Staged Cycles)", "");
  for (const exp of paid) {
    lines.push(
      `### ${exp.id}: ${exp.title}`,
      `- **Status:** \`${exp.status}\` · **Results:** \`${exp.results.epistemic_status}\` · **Cost boundary:** ${exp.cost_and_permission_boundary}`,
      `- **Question:** ${exp.question}`,
      `- **Observed result:** ${exp.results.observed ?? "Not yet run."}`,
      `- **Nulls / trade-offs:** ${exp.results.nulls_and_error_rates ?? "Not yet run."}`,
      `- **Interpretation:** ${exp.results.interpretation ?? "Not yet run."}`,
      `- **Next question:** ${exp.next_question}`,
      "",
    );
  }

  lines.push(
    "## Proposal-Only Evaluation Harness (Simulated Fixture Examples)",
    "",
    "> **SIMULATED_FIXTURE_ONLY** — not live external measurements. Demonstrates that fidelity and human editorial guardrails strictly trump raw discovery gains.",
    "",
  );
  for (const d of EXPERIENTIAL_EVAL_FIXTURES) {
    lines.push(
      `- **${d.candidate_id}** (\`${d.decision}\`, \`auto_applied: false\`, \`requires_human_approval: true\`): ${d.single_variable_change} — ${d.summary}`,
    );
  }

  lines.push(
    "",
    "## Current Telemetry & Automation Audit (Verified Read-Only)",
    "",
    "### Running today",
    ...TELEMETRY_AND_AUTOMATION_AUDIT.what_runs_today.map((s) => `- ${s}`),
    "",
    "### Not measured yet (honest gaps)",
    ...TELEMETRY_AND_AUTOMATION_AUDIT.what_is_not_measured_yet.map((s) => `- ${s}`),
    "",
    "### Governance gaps flagged for human review",
    ...TELEMETRY_AND_AUTOMATION_AUDIT.governance_gaps_flagged.map((s) => `- ${s}`),
    "",
  );

  const payload = buildLabProtocolPayload(base);
  if (payload.observed_discovery_fidelity_incidents.length > 0) {
    lines.push("## Observed Discovery & Fidelity Incidents", "");
    for (const inc of payload.observed_discovery_fidelity_incidents) {
      lines.push(
        `### ${inc.id} (${inc.local_time} / ${inc.observed_at})`,
        `- **Client:** ${inc.client} · **Axis:** ${inc.axis.join(", ")}`,
        `- **Incident:** ${inc.incident_summary}`,
        `- **Retest outcome:** ${inc.retest_outcome}`,
        `- **Fidelity observation:** ${inc.fidelity_observation}`,
        `- **Server diagnostics:** ${inc.server_diagnostics}`,
        `- **Open verification:** ${inc.open_verification}`,
        "",
      );
    }
  }

  return lines.join("\n");
}
