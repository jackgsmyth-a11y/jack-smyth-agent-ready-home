import type { Express, Request, Response } from "express";
import { createHash, timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { page } from "./site.js";
import { wetLabClientScript } from "./wet-lab-client.js";
import { isFirestoreEnabled, loadWetLabSnapshot, saveWetLabSnapshot } from "./wet-lab-store.js";
import {
  buildSydneyCycleIdentity,
  runAutonomousPitchSwarm,
  runPostFlightVerdictWriter,
  type PublishedVerdict,
  type VerdictMetricsInput,
} from "./wet-lab-swarm.js";
import {
  buildTelemetrySummary,
  getAtomicCampaignCounter,
  recordServerCampaignLanding,
  refreshAtomicCampaignCounters,
} from "./telemetry.js";
import {
  EXPERIENTIAL_EVAL_FIXTURES,
  LAB_EXPERIMENTS,
  TELEMETRY_AND_AUTOMATION_AUDIT,
  buildLabProtocolPayload,
  deriveNextProposal,
  renderLabProtocolMarkdown,
  type LabExperimentRecord,
} from "./lab-protocol.js";

const FIELD_LAB_JS_VER = createHash("sha256").update(wetLabClientScript).digest("hex").slice(0, 8);
const FIRESTORE_READ_TTL_MS = 60_000;
const STALE_SYNC_THRESHOLD_HOURS = 26;
let lastFirestoreReadAt = 0;
let inflightRefresh: Promise<void> | null = null;

export interface CreativeVariant {
  id: string;
  label: string;
  hook: string;
  format: string;
  cta: string;
}

export interface JudgeScorecard {
  cmoActionability: number;
  statisticalFeasibility: number;
  noveltyAndRigour: number;
  policyAndBrandSafety: number;
  total: number;
  verdict: string;
}

export interface LabPitch {
  id: string;
  team: "Team Differentiation" | "Team Multimodality" | "Team Anticipation";
  bet: "differentiation" | "multimodality" | "anticipation";
  title: string;
  hypothesis: string;
  cmoRelevance: string;
  channel: string;
  targeting: string;
  budgetAud: number;
  primaryMetric: string;
  expectedSampleSize: string;
  falsificationCondition: string;
  variants: CreativeVariant[];
  judge: JudgeScorecard;
  votes: number;
}

export interface LabQuestionSubmission {
  id: string;
  question: string;
  submittedBy: string;
  submittedAt: string;
}

export interface LabCycle {
  id: string;
  month: string;
  status: "open-for-voting" | "running" | "published";
  mode: "dry-run-v1" | "live-google-ads";
  scoutSource: string;
  researchQuestion: string;
  context: string;
  budgetCapAud: number;
  tokenBudgetNote: string;
  pitches: LabPitch[];
  youtubeVideoBrief: {
    title: string;
    chapters: string[];
    verdictPrompt: string;
  };
}

export const SPEND_GUARDRAILS = {
  hardCapMonthlyAud: 100,
  hardCapDailyAud: 10,
  autoPauseAtSpendAud: 95,
  capEnforcementNote: "Google Ads campaign budget capped at A$100 AUD with a synced A$95 alert/sync threshold (executes a guarded campaigns:mutate PAUSED call when write credentials exist, or surfaces an alert threshold when read-only); Google Ads auction overdelivery and sync lag can settle within ~1% of cap (e.g. A$100.38 on Cycle 01).",
  funnelIntegrityGuardrail: "Skeptic Agent halts/alerts if JS click-to-landing rate falls below 35% after 20+ paid clicks (prevents burning the A$100 cap on broken tracking or WebView drop-off).",
  statisticalFramework: "Exact Bayesian probability of superiority (deterministic 1D Beta-Binomial numerical quadrature with uniform Beta(1,1) prior)",
  minimumSignalPolicy: "Upper/mid-funnel high-volume signals only (impressions, 3s hold, CTR, micro-conversions). Down-funnel CPA tests rejected at A$100 scale.",
  googleAdsMcp: {
    server: "googleads/google-ads-mcp",
    mode: "propose-and-confirm",
    capabilities: ["GAQL reporting queries", "Text/image/YouTube asset creation (validate_only dry-run)", "Experiment label management"],
    campaignMutationBoundary: "Tier 1: human launches campaign from agent checklist with Google Ads A$100 budget cap. Tier 2: Cloud Run sync monitors spend against the A$95 alert/sync threshold (issuing a guarded campaigns:mutate PAUSED call when write credentials are configured, or alerting on read-only/manual sync).",
  },
  modelStack: {
    scoutAndSwarm: "gemini-4-hydrogen + Google Search Grounding",
    judgeRubric: "gemini-decision-1 (calibrated rubric scoring)",
    imageCreative: "gemini-nano-banana-2.1",
    videoShorts: "gemini-omni-1.2-flash",
  },
  selectionGovernance: "Autonomous by default: Industry Pulse (Google Search Grounding + Trends) + Judge Agent select the winning experiment without waiting on vote volume. Human & agent votes act as an optional community signal.",
  allowedDestinationDomains: ["jacksmyth.fyi", "jack-smyth-agent-ready-home", "youtube.com", "thebrandtechgroup.com"],
} as const;

const INITIAL_CYCLE: LabCycle = {
  id: "cycle-2026-12",
  month: "December 2026",
  status: "open-for-voting",
  mode: "dry-run-v1",
  scoutSource: "gemini-4-hydrogen + Google Search Grounding (3 live signals)",
  researchQuestion: "Does visibly human-crafted, unpolished B2B creative outperform slick generative-AI creative on Demand Gen CTR and >50% on-site scroll depth?",
  context: "With growing marketer concern over AI ads resembling competitors and rising buyer scepticism of suspected synthetic creative, CMOs are debating whether visibly human craft beats automated polish. Advancing beyond Cycle 01—where third-party stats won Demand Gen CTR (+29.4%) but lost on-site scroll depth (3.8% vs 6.3% in the frozen 2026-12-03 verdict)—this test shifts to creative origin to see if human distinctiveness earns both clicks and sustained page attention.",
  budgetCapAud: 100,
  tokenBudgetNote: "Autonomous run via gemini-4-hydrogen (3 parallel teams) + gemini-decision-1 (calibrated 100-pt rubric). Autonomous winner: Team Multimodality (87/100).",
  pitches: [
    {
      id: "pitch-multimodality",
      team: "Team Multimodality",
      bet: "multimodality",
      title: "Raw Screen-Recorded Human Craft vs. Generative-AI Studio Polish on Demand Gen Video",
      hypothesis: "Across identical B2B value propositions driving to jacksmyth.fyi, Variant A (visibly human, unpolished 9:16 live screen-recording with cursor friction, real-time margin notes, and webcam PiP) will outperform Variant B (slick generative-AI studio video synthesized with gemini-omni-1.2-flash) by >=15% relative Demand Gen CTR and achieve higher >50% on-site scroll depth by avoiding AI-ad skepticism while pre-qualifying visitor intent.",
      cmoRelevance: "Cycle 01 showed third-party stats won feed clicks (+29.4% CTR in a single non-randomised AU flight) but leaked attention on-site (3.8% vs. 6.3% >50% scroll in the frozen 2026-12-03 verdict). With growing marketer concern over AI creative sameness and buyer scepticism of synthetic ads, CMOs need empirical evidence on whether visibly human, low-production screen craft simultaneously earns upper-funnel attention and sustains post-click verification depth on a tight budget.",
      channel: "Google Ads Demand Gen (YouTube Shorts, YouTube In-Feed, and Discover video placements via verified youtube.com assets) — Australia",
      targeting: "Australian B2B marketing & growth decision-makers: Custom Intent segments (Google Ads, marketing attribution, AI marketing workflow, CMO benchmarks) + In-Market (Advertising & Marketing Services, Enterprise Software), excluding existing site visitors.",
      budgetAud: 100,
      primaryMetric: "Demand Gen Link CTR (clicks / impressions) as primary upper-funnel gate, paired with post-click >50% scroll depth rate on jacksmyth.fyi to test whether creative authenticity resolves Cycle 01's click-versus-scroll trade-off.",
      expectedSampleSize: "At A$100 AUD total spend (~A$2.50–3.20 CPM on AU Demand Gen video), expect 30,000–40,000 total impressions (15,000–20,000 per variant), 400–620 link clicks (~1.3%–1.6% blended CTR), and 280–430 verified landing page sessions on jacksmyth.fyi (~70% click-to-land rate).",
      falsificationCondition: "Using independent Beta(1,1) conjugate priors on both Link CTR and post-click >50% scroll depth, the hypothesis is falsified if Variant A achieves <80% posterior probability of beating Variant B by >=15% relative CTR lift (P(CTR_A >= 1.15 * CTR_B) < 0.80) OR if Variant A achieves <50% posterior probability of exceeding Variant B's >50% scroll depth rate (P(Scroll_A > Scroll_B) < 0.50) after budget exhaustion.",
      variants: [
        {
          id: "v-a",
          label: "Variant A (Human-Crafted Raw Screen-Recording)",
          hook: "Silent-first 0–3s visual hook: raw desktop screen-recording opens on a live Google Ads Demand Gen experiment sheet with an imperfect hand-drawn red circle, cursor hesitation, and a candid webcam corner PiP saying 'Here is the exact A$100 test AI creative keeps failing.'",
          format: "22-second 9:16 unpolished screen-capture + webcam PiP (hosted on youtube.com), natural room audio, zero motion-graphics templates, manual highlighter markups, leading directly to jacksmyth.fyi.",
          cta: "See the raw test notes on jacksmyth.fyi",
        },
        {
          id: "v-b",
          label: "Variant B (Generative-AI Studio Spot Control)",
          hook: "Silent-first 0–3s visual hook: ultra-clean generative-AI studio presenter generated via gemini-omni-1.2-flash with seamless kinetic typography, symmetrical studio lighting, and slick 3D UI mockups stating 'Discover how autonomous ad testing upgrades B2B Demand Gen.'",
          format: "22-second 9:16 polished synthetic video spot (produced with gemini-omni-1.2-flash and hosted on youtube.com), studio-grade synthetic voiceover, auto-synced kinetic captions, high-gloss transitions, identical landing URL jacksmyth.fyi.",
          cta: "Explore the live lab results on jacksmyth.fyi",
        },
      ],
      judge: {
        cmoActionability: 25,
        statisticalFeasibility: 26,
        noveltyAndRigour: 18,
        policyAndBrandSafety: 18,
        total: 87,
        verdict: "Calibrated by gemini-decision-1 (mean rubric confidence 53%). Ranked on A$100 sample-size feasibility, CMO actionability, rigour, and policy safety.",
      },
      votes: 0,
    },
    {
      id: "pitch-differentiation",
      team: "Team Differentiation",
      bet: "differentiation",
      title: "Human Craft vs. AI Gloss: Named Sketch Card vs. Slick Generative Polish",
      hypothesis: "With equalised landing content on jacksmyth.fyi, visibly human-crafted editorial creative featuring a named B2B framework sketch and handwritten margin annotations (Variant A) will outperform slick generative-AI-style creative (Variant B) by >=10% relative Demand Gen CTR AND achieve higher >50% on-site scroll depth by filtering for high-intent B2B readers rather than curiosity clicks.",
      cmoRelevance: "Cycle 01 showed third-party stats won CTR (+29.4%) but lost on-site scroll depth (3.8% vs 6.3% in the frozen 2026-12-03 verdict), leaving CMOs with a CTR-versus-attention dilemma. With marketers reporting AI creative sameness and buyer scepticism of synthetic ads, this test isolates creative origin and anti-sameness craft as an independent lever—showing whether visibly human methodology artifacts can earn both feed clicks and post-click reading depth.",
      channel: "Google Ads Demand Gen (Discover, Gmail, and YouTube In-Feed) — Australia",
      targeting: "B2B Marketing & Strategy Decision-Makers in Australia (Custom Intent keywords: 'B2B demand generation', 'marketing attribution', 'AI marketing creative', 'CMO benchmark' + In-Market Advertising & Marketing Services)",
      budgetAud: 100,
      primaryMetric: "Co-primary upper/mid-funnel signals: Demand Gen CTR (clicks / impressions) and post-click >50% page scroll depth rate on jacksmyth.fyi (server-verified landing views)",
      expectedSampleSize: "At A$100 AUD (~A$0.14–0.20 CPC), ~30,000–42,000 impressions, 500–700 ad clicks, and 350–500 verified landing views (~175–250 per variant) over 14 days.",
      falsificationCondition: "Using independent Beta(1,1) priors, the hypothesis is falsified if Variant A achieves <80% Bayesian posterior probability of clearing +10% relative CTR lift over Variant B (P(CTR_A > 1.10 * CTR_B) < 0.80) OR <80% posterior probability of beating Variant B on >50% on-site scroll depth (P(Scroll_A > Scroll_B) < 0.80).",
      variants: [
        {
          id: "v-a",
          label: "Variant A (Visibly Human-Crafted Methodology Card)",
          hook: "Hand-annotated notebook sketch of 'The 3-Layer Proof Audit' with visible pen underlines, named author stamp, and unpolished paper texture: 'Why buyers scroll past slick AI ads—and the 3-layer proof check we actually run.'",
          format: "gemini-nano-banana-2.1 editorial creative card (1200x628 & 1080x1080) styled as an authentic photographed/scanned strategist notepad with handwritten margin notes and ad-to-page visual continuity to jacksmyth.fyi",
          cta: "Read the field notes",
        },
        {
          id: "v-b",
          label: "Variant B (Slick Generative-AI Editorial Card — Control)",
          hook: "Hyper-polished symmetrical 3D gradient abstract visual with flawless studio lighting and generic agency typography: 'Transform B2B Engagement: Next-Gen Creative Performance Today.'",
          format: "gemini-nano-banana-2.1 editorial creative card (1200x628 & 1080x1080) rendered in slick, glossy generative-AI corporate aesthetic pointing to the identical jacksmyth.fyi landing page",
          cta: "Explore the framework",
        },
      ],
      judge: {
        cmoActionability: 24,
        statisticalFeasibility: 26,
        noveltyAndRigour: 17,
        policyAndBrandSafety: 19,
        total: 86,
        verdict: "Calibrated by gemini-decision-1 (mean rubric confidence 52%). Ranked on A$100 sample-size feasibility, CMO actionability, rigour, and policy safety.",
      },
      votes: 0,
    },
    {
      id: "pitch-anticipation",
      team: "Team Anticipation",
      bet: "anticipation",
      title: "Human-Sketched Agent Utility vs. Slick Gen-AI Editorial on Demand Gen",
      hypothesis: "On Australian B2B Demand Gen, visibly human-crafted, unpolished creative paired with an interactive agent-era utility hook (a raw, hand-annotated field-note offering a copyable Call-to-Agent / machine-readable brand spec and 60-second AI-readiness audit on jacksmyth.fyi) will outperform slick generative-AI creative paired with standard B2B editorial copy on both feed CTR (>=15% relative lift) and >50% on-site scroll depth.",
      cmoRelevance: "Cycle 01 proved that third-party benchmarks win Demand Gen CTR (+29.4%) yet lose on >50% scroll depth (3.8% vs. 6.3%), exposing a costly attention-to-engagement leak. CMOs need to know whether visibly imperfect human craft plus a functional 'try-it-yourself' agent utility bridges the feed-to-page gap.",
      channel: "Google Ads Demand Gen (YouTube In-Feed, Discover, Gmail) — Australia",
      targeting: "Australian B2B marketing & digital decision-makers (In-Market: Advertising & Marketing Services, Business Technology; Custom Segments around 'B2B creative fatigue', 'AI marketing tools', 'MCP brand context'), 50/50 even ad rotation, excluding existing site visitors.",
      budgetAud: 100,
      primaryMetric: "Co-primary Bayesian Beta-Binomial upper/mid-funnel rates: (1) Demand Gen CTR and (2) >50% on-site scroll depth per server landing view on jacksmyth.fyi.",
      expectedSampleSize: "At A$100 AUD (~A$0.14–A$0.20 CPC in AU B2B Demand Gen): ~32,000–45,000 impressions, ~500–700 total clicks (~250–350 per variant), and ~350–500 server-verified landing views on jacksmyth.fyi.",
      falsificationCondition: "Using a Beta(2, 98) prior for CTR and Beta(2, 30) prior for >50% scroll depth after A$100 spend (>=450 clicks total): the hypothesis is falsified if Variant A achieves <85% Bayesian posterior probability of beating Variant B on CTR by >=10% relative lift, OR if Variant A achieves <80% Bayesian posterior probability of beating Variant B on >50% on-site scroll depth.",
      variants: [
        {
          id: "v-a",
          label: "Variant A (Human-Crafted Craft + Agent Utility Hook)",
          hook: "Stop shipping slick AI ad slop. Grab our hand-built Call-to-Agent (CTAi) & MCP brand-context spec—plus run a 60-second human-vs-AI creative audit directly on jacksmyth.fyi.",
          format: "Visibly human-crafted Demand Gen single image (1200x628 & 1080x1080): high-contrast photo of a real marked-up notebook sketch and messy terminal diff with handwritten red-pen annotations ('Built by a human, readable by agents'), zero AI polish.",
          cta: "Open Live Spec",
        },
        {
          id: "v-b",
          label: "Variant B (Slick Gen-AI Creative + Standard B2B Editorial Control)",
          hook: "Elevate your B2B demand strategy in the AI era. Read our editorial breakdown on modern creative performance, brand consistency, and automated campaign workflows on jacksmyth.fyi.",
          format: "Slick generative-AI Demand Gen single image (1200x628 & 1080x1080): studio-smooth, hyper-polished 3D isometric glassmorphism aesthetic with symmetrical lighting and clean gradient typography typical of AI-generated B2B SaaS ads.",
          cta: "Read Guide",
        },
      ],
      judge: {
        cmoActionability: 25,
        statisticalFeasibility: 25,
        noveltyAndRigour: 17,
        policyAndBrandSafety: 17,
        total: 84,
        verdict: "Calibrated by gemini-decision-1 (mean rubric confidence 46%). Ranked on A$100 sample-size feasibility, CMO actionability, rigour, and policy safety.",
      },
      votes: 0,
    },
  ],
  youtubeVideoBrief: {
    title: "Can AI Agents Run a Real A$100 Google Ads Test? (December 2026: Raw Screen-Recorded Human Craft vs. Generative-AI Studio Polish on Demand Gen Video)",
    chapters: [
      "00:00 — The December 2026 industry pulse & CMO question",
      "00:45 — Three competing agent pitches (Differentiation vs. Multimodality vs. Anticipation)",
      "01:30 — Why gemini-decision-1 selected Team Multimodality (87/100)",
      "02:15 — Hard-coded A$100 Google Ads guardrails & Bayesian CMO verdict",
    ],
    verdictPrompt: "Open with Team Multimodality's primary metric (Demand Gen Link CTR paired with >50% on-site scroll depth) and exact Bayesian posterior probabilities before explaining the setup.",
  },
};

// In-memory state for v1 dry-run & local dev; structured cleanly to swap to Firestore when FIRESTORE_ENABLED=true.
let activeCycle: LabCycle = structuredClone(INITIAL_CYCLE);
const submittedQuestions: LabQuestionSubmission[] = [
  {
    id: "q-seed-1",
    question: "Does mentioning 'independent benchmark' vs. 'brand case study' change CTR for B2B CMOs on Demand Gen?",
    submittedBy: "Seed prompt (Field Lab v1)",
    submittedAt: "2026-11-22T00:00:00.000Z",
  },
];

const e = (x: unknown) => String(x ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export interface CampaignSnapshot {
  cycleId: string;
  campaignId?: string;
  accountId: string;
  campaignName: string;
  channel: string;
  winningTeam: string;
  winningPitchId: string;
  winningScore: number;
  flightStart: string;
  flightEnd: string;
  budgetCapAud: number;
  autoPauseAud: number;
  variantALabel?: string;
  variantBLabel?: string;
  ctrProbThresholdPct?: number;
  scrollProbThresholdPct?: number;
  stage: "draft-ready" | "live" | "paused-at-cap" | "completed";
  spendAud: number;
  variantA: { impressions: number; clicks: number };
  variantB: { impressions: number; clicks: number };
  lastSyncedAt: string;
  syncSource: string;
}

function sanitizePublicSyncSource(src: string): string {
  return src.replace(/\b\d{3}-\d{3}-\d{4}\b/g, "AU account").replace(/\(\s*AU account\s*\)/g, "(AU)");
}

let campaignSnapshot: CampaignSnapshot = {
  cycleId: "cycle-2026-11",
  campaignId: "24532355985",
  accountId: "google-ads-au",
  campaignName: "Field Lab Cycle 01 - Benchmark vs Case Study",
  channel: "Google Ads Demand Gen (AU)",
  winningTeam: "Team Differentiation",
  winningPitchId: "pitch-differentiation",
  winningScore: 81,
  flightStart: "2026-11-23",
  flightEnd: "2026-12-02",
  budgetCapAud: 100,
  autoPauseAud: 95,
  stage: "completed",
  spendAud: 100.38,
  variantA: { impressions: 11617, clicks: 255 },
  variantB: { impressions: 29967, clicks: 509 },
  lastSyncedAt: "2026-12-03T06:19:02.673Z",
  syncSource: "google-ads-mcp (AU) + atomic Firestore UTM telemetry",
};

const INITIAL_CYCLE01_VERDICT: PublishedVerdict = {
  cycleId: "cycle-2026-11",
  month: "November 2026",
  publishedAt: "2026-12-03T06:19:27.005Z",
  provenance: "generated-synthesis",
  notJackSpeaking: true,
  model: "gemini-4-hydrogen",
  verdictStatus: "mixed",
  headline: "Independent benchmark ad beat vendor case study by +29.4% on CTR, but lost on-site scroll depth",
  executiveSummary:
    "On Google Ads Demand Gen in Australia, an independent third-party benchmark ad beat a traditional vendor case study by +29.4% relative CTR with a 94.5% Bayesian probability of clearing the +15% lift hurdle. However, once visitors reached the page, >50% scroll depth flipped in favour of the case-study control at 6.3% versus 3.8%. For CMOs, third-party stats earn cheaper attention in the feed, but landing pages must quickly pay off that curiosity or engagement leaks away.",
  cmoTakeaways: [
    "What we found (frozen 2026-12-03 verdict snapshot): Variant A (Independent Benchmark) delivered a 2.2% CTR versus 1.7% for Variant B (Brand Case Study), clearing the +15% relative lift threshold at 94.5% Bayesian probability (+29.4% lift, 99.9% probability of beating control) across A$100.38 settled spend (+0.38% Google Ads auction overdelivery past the A$100 cap). -> So what: In this single non-randomised AU Demand Gen flight, leading with a falsifiable third-party stat won more initial clicks than conventional vendor proof.",
    "What we found (frozen 2026-12-03 verdict snapshot): Across 542 server landing views (a 70.9% click-to-landing rate from 764 clicks), >50% scroll depth favoured the control at 6.3% versus 3.8% for Variant A (18.8% posterior probability on scroll). Later cumulative tracker counts (563 server / 273 JS landing views, 4.6% vs 6.7%) include residual post-flight arrivals and are reported separately below without overwriting this frozen verdict. -> So what: Never call a creative winner on CTR alone; cheap curiosity clicks can underperform intent-filtered clicks once people hit the page.",
    "What we found: The entire field test ran between 2026-11-23 and 2026-12-02 for A$100.38 AUD across 41,584 impressions, yet still surfaced a sharp split between ad click and page depth. -> So what: Pair high-CTR benchmark hooks with an immediate, proof-rich first screen on the landing page before scaling media budget.",
  ],
  limitations: [
    "Uneven delivery and small Australian sample: On a A$100.38 AUD spend against a A$100 budget cap from 2026-11-23 to 2026-12-02, Google Ads Demand Gen served 11,617 impressions to Variant A versus 29,967 impressions to Variant B.",
    "Thin post-click sample and landing drop-off: Only 542 server landing views were recorded from 764 clicks (a 70.9% click-to-landing rate), so the 3.8% versus 6.3% >50% scroll depth result (18.8% posterior probability) is a directional warning rather than settled proof.",
  ],
  articleMarkdown:
    "Between 23 November and 2 December 2026, the Field Lab ran its first live ad test on Google Ads Demand Gen in Australia. On a A$100.38 AUD spend against a A$100 budget cap, the campaign served 41,584 impressions and generated 764 clicks. Variant A (Independent Benchmark) delivered 2.20% CTR versus 1.70% for Variant B (Brand Case Study), clearing +29.4% relative CTR lift (94.5% probability of >=+15% lift), while >50% on-site scroll depth favoured the case-study control at 6.3% versus 3.8%.",
  youtubeScript: {
    title: "A$100 Live AI Ad Test: +29.4% CTR vs. On-Site Scroll Depth (Cycle 01)",
    durationTarget: "1:20",
    scriptMarkdown:
      "### 00:00 — The Verdict First\nAcross 41,584 impressions and A$100.38 AUD on Google Ads Demand Gen in Australia, Variant A (Independent Benchmark) lifted CTR by +29.4% (2.20% vs 1.70%), while >50% scroll depth flipped to 6.3% vs 3.8% in favour of the Brand Case Study control.",
  },
  linkedinPost:
    "Cycle 01 of the Agentic Field Lab finished on Google Ads Demand Gen in Australia: Variant A lifted CTR by +29.4% (2.2% vs 1.7%) on A$100.38 AUD, while >50% scroll depth favoured control (6.3% vs 3.8%). https://jacksmyth.fyi/experiments/field-lab",
  metrics: {
    cycleId: "cycle-2026-11",
    month: "November 2026",
    campaignName: "Field Lab Cycle 01 - Benchmark vs Case Study",
    channel: "Google Ads Demand Gen (AU)",
    winningTeam: "Team Differentiation",
    winningPitchTitle: "Independent benchmark vs. vendor case study",
    hypothesis: "Demand Gen ad cards that lead with a falsifiable third-party statistic ('89% of B2B AI citations skip vendor sites') will outperform conventional vendor case-study framing on CTR and post-click scroll depth.",
    falsificationCondition: "If Independent Benchmark fails to beat Brand Case Study by at least +15% relative CTR with >=75% Bayesian posterior probability.",
    flightStart: "2026-11-23",
    flightEnd: "2026-12-02",
    spendAud: 100.38,
    budgetCapAud: 100,
    variantALabel: "Variant A · Independent Benchmark",
    variantBLabel: "Variant B · Brand Case Study (Control)",
    variantAImpressions: 11617,
    variantAClicks: 255,
    variantACtrPct: 2.2,
    variantBImpressions: 29967,
    variantBClicks: 509,
    variantBCtrPct: 1.7,
    totalImpressions: 41584,
    totalClicks: 764,
    relativeCtrLiftPct: 29.4,
    ctrProbABeatsB: 99.9,
    ctrProbABeatsBBy15Pct: 94.5,
    ctrProbThresholdPct: 75,
    ctrVerdict: "CTR threshold cleared: Variant A leads by +29.4% relative CTR (P(A > B) = 99.9%, P(A >= +15% lift) = 94.5%).",
    scrollReady: true,
    scrollARatePct: 3.8,
    scrollBRatePct: 6.3,
    scrollProbABeatsB: 18.8,
    scrollProbThresholdPct: 75,
    scrollVerdict: "Directional signal: Variant B (control) leads — Variant A posterior is 18.8%.",
    clickToLandingPct: 70.9,
    serverLandingViews: 542,
  },
  eicGate: {
    reviewedAt: "2026-12-03T06:19:27.005Z",
    verdict: "passed",
    violationsCaught: [],
  },
};

let publishedVerdicts: PublishedVerdict[] = [INITIAL_CYCLE01_VERDICT];

export async function refreshWetLabStateIfStale(force = false): Promise<void> {
  if (!isFirestoreEnabled()) return;
  const now = Date.now();
  if (!force && now - lastFirestoreReadAt < FIRESTORE_READ_TTL_MS) return;
  if (inflightRefresh) {
    await inflightRefresh;
    return;
  }
  inflightRefresh = (async () => {
    try {
      const [savedCycle, savedSnap, savedVerdicts] = await Promise.all([
        loadWetLabSnapshot<LabCycle>("active-cycle"),
        loadWetLabSnapshot<CampaignSnapshot>("campaign-snapshot"),
        loadWetLabSnapshot<PublishedVerdict[]>("verdicts"),
        refreshAtomicCampaignCounters(force),
      ]);
      let hydratedAny = false;
      if (savedCycle && Array.isArray(savedCycle.pitches) && savedCycle.pitches.length > 0) {
        activeCycle = savedCycle;
        hydratedAny = true;
      }
      if (savedSnap && typeof savedSnap.campaignName === "string") {
        const savedTs = Date.parse(savedSnap.lastSyncedAt || "");
        const localTs = Date.parse(campaignSnapshot.lastSyncedAt || "");
        if (!Number.isFinite(localTs) || (Number.isFinite(savedTs) && savedTs >= localTs)) {
          campaignSnapshot = {
            ...campaignSnapshot,
            ...savedSnap,
            accountId: "google-ads-au",
            syncSource: sanitizePublicSyncSource(savedSnap.syncSource || campaignSnapshot.syncSource),
          };
        }
        hydratedAny = true;
      }
      if (Array.isArray(savedVerdicts) && savedVerdicts.length > 0) {
        publishedVerdicts = savedVerdicts;
        hydratedAny = true;
      }
      if (hydratedAny) {
        lastFirestoreReadAt = Date.now();
      }
    } finally {
      inflightRefresh = null;
    }
  })();
  await inflightRefresh;
}

// Lanczos log-gamma approximation (accurate to ~1e-12)
function logGamma(z: number): number {
  const g = 7;
  const p = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const zm = z - 1;
  let x = p[0];
  for (let i = 1; i < p.length; i++) {
    x += p[i] / (zm + i);
  }
  const t = zm + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (zm + 0.5) * Math.log(t) - t + Math.log(x);
}

// Regularized incomplete beta I_x(a, b) via Lentz continued fraction
function betacf(a: number, b: number, x: number): number {
  const MAX_ITER = 200;
  const EPS = 3e-12;
  const FPMIN = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAX_ITER; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

function regularizedBetaCdf(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const lnBt = logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x);
  const bt = Math.exp(lnBt);
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a;
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

// Exact deterministic 1D numerical quadrature (Simpson's rule over support window) for P(Beta(a1,b1) > k * Beta(a2,b2))
function betaSuperiorityProbPct(a1: number, b1: number, a2: number, b2: number, multiplier = 1): number {
  const mu2 = a2 / (a2 + b2);
  const sd2 = Math.sqrt((a2 * b2) / (((a2 + b2) ** 2) * (a2 + b2 + 1)));
  const maxX = Math.min(1, 1 / multiplier);
  const lo = Math.max(0, mu2 - 8 * sd2);
  const hi = Math.min(maxX, mu2 + 8 * sd2);
  if (hi <= lo) {
    return mu2 * multiplier >= 1 ? 0 : 100;
  }
  const lnB2 = logGamma(a2) + logGamma(b2) - logGamma(a2 + b2);
  const steps = 400; // even for Simpson's rule
  const h = (hi - lo) / steps;
  const integrand = (x: number): number => {
    if (x <= 0 || x >= 1) return 0;
    const pdf2 = Math.exp((a2 - 1) * Math.log(x) + (b2 - 1) * Math.log(1 - x) - lnB2);
    const surv1 = 1 - regularizedBetaCdf(multiplier * x, a1, b1);
    return pdf2 * surv1;
  };
  let sum = integrand(lo) + integrand(hi);
  for (let i = 1; i < steps; i++) {
    const x = lo + i * h;
    sum += (i % 2 === 0 ? 2 : 4) * integrand(x);
  }
  const prob = Math.max(0, Math.min(1, (sum * h) / 3));
  return Number((prob * 100).toFixed(1));
}

// Exact Beta-Binomial numerical check (uniform Beta(1,1) prior) for P(p_A > p_B)
// Returns null probability when sample is too small so the glass box never fakes certainty.
export function computeBayesianScrollLift(
  aViews: number,
  aScroll50: number,
  bViews: number,
  bScroll50: number,
  thresholdPct = 75,
) {
  const totalViews = aViews + bViews;
  const totalScroll50 = aScroll50 + bScroll50;
  const aRate = aViews > 0 ? Number(((aScroll50 / aViews) * 100).toFixed(1)) : null;
  const bRate = bViews > 0 ? Number(((bScroll50 / bViews) * 100).toFixed(1)) : null;
  if (totalViews < 20 || aViews < 5 || bViews < 5) {
    return {
      ready: false,
      probABeatsB: null as number | null,
      thresholdPct,
      aRatePct: aRate,
      bRatePct: bRate,
      verdict: `Awaiting sample (n=${totalViews} landing views; requires ≥20 total and ≥5 per variant before computing posterior; threshold ≥${thresholdPct}%).`,
    };
  }
  const a1 = aScroll50 + 1;
  const b1 = Math.max(0, aViews - aScroll50) + 1;
  const a2 = bScroll50 + 1;
  const b2 = Math.max(0, bViews - bScroll50) + 1;
  const pct = betaSuperiorityProbPct(a1, b1, a2, b2, 1);
  const scrollSampleNote = `n=${totalScroll50} >50% scroll events (${aScroll50} vs ${bScroll50})`;
  return {
    ready: true,
    probABeatsB: pct,
    thresholdPct,
    aRatePct: aRate,
    bRatePct: bRate,
    verdict: pct >= thresholdPct
      ? `Scroll threshold cleared: Variant A leads with ${pct}% exact Beta(1,1) posterior probability on >50% scroll depth (threshold ≥${thresholdPct}%, ${scrollSampleNote}).`
      : pct <= 25
        ? `Directional signal: Variant B (control) leads — Variant A exact Beta(1,1) posterior is ${pct}% (threshold ≥${thresholdPct}%, ${scrollSampleNote}).`
        : `Below ${thresholdPct}% scroll threshold (${pct}% exact Beta(1,1) posterior; ${scrollSampleNote}) — continuing flight under A$100 cap.`,
  };
}

// Exact deterministic Beta-Binomial CTR posterior for P(p_A > p_B) and P(p_A >= 1.15 * p_B)
export function computeBayesianCtrLift(
  aImpressions: number,
  aClicks: number,
  bImpressions: number,
  bClicks: number,
  thresholdPct = 75,
) {
  const totalClicks = aClicks + bClicks;
  const aRate = aImpressions > 0 ? Number(((aClicks / aImpressions) * 100).toFixed(2)) : 0;
  const bRate = bImpressions > 0 ? Number(((bClicks / bImpressions) * 100).toFixed(2)) : 0;
  const relativeLiftPct = bRate > 0 ? Number((((aRate - bRate) / bRate) * 100).toFixed(1)) : null;
  if (totalClicks < 30 || aImpressions < 200 || bImpressions < 200) {
    return {
      ready: false,
      probABeatsB: null as number | null,
      probABeatsBBy15Pct: null as number | null,
      thresholdPct,
      relativeLiftPct,
      verdict: `Awaiting CTR sample (n=${totalClicks} clicks; requires >=30 clicks; bar ≥${thresholdPct}%).`,
    };
  }
  const a1 = aClicks + 1;
  const b1 = Math.max(0, aImpressions - aClicks) + 1;
  const a2 = bClicks + 1;
  const b2 = Math.max(0, bImpressions - bClicks) + 1;
  const probABeatsB = betaSuperiorityProbPct(a1, b1, a2, b2, 1);
  const probABeatsBBy15Pct = betaSuperiorityProbPct(a1, b1, a2, b2, 1.15);
  const liftStr = relativeLiftPct !== null ? `${relativeLiftPct >= 0 ? "+" : ""}${relativeLiftPct}%` : "n/a";
  const verdict = probABeatsBBy15Pct >= thresholdPct
    ? `CTR threshold cleared: Variant A leads by ${liftStr} relative CTR (P(A > B) = ${probABeatsB}%, P(A >= +15% lift) = ${probABeatsBBy15Pct}%, bar ≥${thresholdPct}%).`
    : probABeatsB >= thresholdPct
      ? `Directional CTR lift (${liftStr}): Variant A leads (P(A > B) = ${probABeatsB}%), below the +15% lift bar (${probABeatsBBy15Pct}% vs ≥${thresholdPct}% bar).`
      : `No clear Variant A CTR advantage (${liftStr}; P(A > B) = ${probABeatsB}%, P(A >= +15% lift) = ${probABeatsBBy15Pct}% vs ≥${thresholdPct}% bar).`;
  return {
    ready: true,
    probABeatsB,
    probABeatsBBy15Pct,
    thresholdPct,
    relativeLiftPct,
    verdict,
  };
}

function formatCycleLabel(cycleId: string): string {
  if (cycleId === "cycle-2026-11") return "Cycle 01";
  if (cycleId === "cycle-2026-12") return "Cycle 02";
  const m = /^cycle-(\d{4})-(\d{2})$/.exec(cycleId);
  if (!m) return cycleId;
  const months = (Number(m[1]) - 2026) * 12 + (Number(m[2]) - 10);
  if (months >= 1 && months <= 99) return `Cycle ${String(months).padStart(2, "0")}`;
  return cycleId;
}

function formatNextSwarmWindow(cycleId: string): { label: string; window: string } {
  const m = /^cycle-(\d{4})-(\d{2})$/.exec(cycleId);
  if (!m) return { label: "Next Autonomous Swarm", window: "1st of next month · 09:00 AEST" };
  let year = Number(m[1]);
  let month = Number(m[2]) + 1;
  if (month > 12) {
    month = 1;
    year += 1;
  }
  const shortMonth = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month - 1];
  const nextCycleLabel = formatCycleLabel(`cycle-${year}-${String(month).padStart(2, "0")}`);
  return { label: `${nextCycleLabel} Autonomous Swarm`, window: `${shortMonth} 1 · 09:00 AEST` };
}

function formatVariantDisplayLabel(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  const parenMatch = /^(Variant [AB])\s*\((.+)\)$/i.exec(trimmed);
  if (parenMatch) return `${parenMatch[1]} · ${parenMatch[2]}`;
  return trimmed;
}

function resolveCycleVariantLabels(cycleId: string, winningPitchId: string): { a: string; b: string } {
  if (activeCycle.id === cycleId) {
    const pitch = activeCycle.pitches.find((p) => p.id === winningPitchId) ?? activeCycle.pitches[0];
    if (pitch?.variants?.length === 2) {
      return {
        a: formatVariantDisplayLabel(pitch.variants[0]?.label, "Variant A"),
        b: formatVariantDisplayLabel(pitch.variants[1]?.label, "Variant B (Control)"),
      };
    }
  }
  if (cycleId === "cycle-2026-11") {
    return {
      a: "Variant A · Independent Benchmark",
      b: "Variant B · Brand Case Study (Control)",
    };
  }
  if (cycleId === "cycle-2026-12") {
    return {
      a: "Variant A · Human-Crafted Raw Screen-Recording",
      b: "Variant B · Generative-AI Studio Spot Control",
    };
  }
  return { a: "Variant A", b: "Variant B (Control)" };
}

export function getLiveCampaignTracker() {
  const telemetry = buildTelemetrySummary();
  const variants = telemetry.human.campaignVariants ?? {};
  const mergeVariant = (utmKey: string) => {
    const mem = variants[utmKey] ?? { pageViews: 0, serverLandingViews: 0, scroll25: 0, scroll50: 0, scroll75: 0, scroll100: 0 };
    return {
      pageViews: Math.max(mem.pageViews || 0, getAtomicCampaignCounter(utmKey, "pageViews")),
      serverLandingViews: Math.max(mem.serverLandingViews || 0, getAtomicCampaignCounter(utmKey, "serverLandingViews")),
      scroll25: Math.max(mem.scroll25 || 0, getAtomicCampaignCounter(utmKey, "scroll25")),
      scroll50: Math.max(mem.scroll50 || 0, getAtomicCampaignCounter(utmKey, "scroll50")),
      scroll75: Math.max(mem.scroll75 || 0, getAtomicCampaignCounter(utmKey, "scroll75")),
      scroll100: Math.max(mem.scroll100 || 0, getAtomicCampaignCounter(utmKey, "scroll100")),
    };
  };
  const cycleId = campaignSnapshot.cycleId || "cycle-2026-11";
  const utmPrefix = cycleId.replace(/-/g, "_");
  const utmKeyA = `${utmPrefix}:variant_a`;
  const utmKeyB = `${utmPrefix}:variant_b`;
  const utmA = mergeVariant(utmKeyA);
  const utmB = mergeVariant(utmKeyB);
  const defaultLabels = resolveCycleVariantLabels(cycleId, campaignSnapshot.winningPitchId);
  const variantALabel = campaignSnapshot.variantALabel || defaultLabels.a;
  const variantBLabel = campaignSnapshot.variantBLabel || defaultLabels.b;
  const ctrProbThresholdPct =
    campaignSnapshot.ctrProbThresholdPct ?? (cycleId === "cycle-2026-11" ? 75 : 80);
  const scrollProbThresholdPct =
    campaignSnapshot.scrollProbThresholdPct ?? (cycleId === "cycle-2026-11" ? 75 : 50);

  const totalImpressions = campaignSnapshot.variantA.impressions + campaignSnapshot.variantB.impressions;
  const totalClicks = campaignSnapshot.variantA.clicks + campaignSnapshot.variantB.clicks;
  const totalJsLandingViews = (utmA.pageViews || 0) + (utmB.pageViews || 0);
  const totalServerLandingViews = (utmA.serverLandingViews || 0) + (utmB.serverLandingViews || 0);
  const jsClickToLandingPct = totalClicks > 0 ? Number(((totalJsLandingViews / totalClicks) * 100).toFixed(1)) : null;
  const serverClickToLandingPct = totalClicks > 0 ? Number(((totalServerLandingViews / totalClicks) * 100).toFixed(1)) : null;
  // Report both HTML arrival and JS execution honestly; Skeptic flags JS execution drop-off below 35%.
  const clickToLandingPct = serverClickToLandingPct ?? jsClickToLandingPct;
  const funnelAlert = totalClicks >= 20 && (jsClickToLandingPct ?? 0) < 35;
  const syncedMs = Date.parse(campaignSnapshot.lastSyncedAt || "");
  const syncAgeHours = Number.isFinite(syncedMs)
    ? Number(Math.max(0, (Date.now() - syncedMs) / 3_600_000).toFixed(1))
    : null;
  const syncStatus: "fresh" | "stale" =
    campaignSnapshot.stage === "live" && syncAgeHours !== null && syncAgeHours > STALE_SYNC_THRESHOLD_HOURS
      ? "stale"
      : "fresh";
  const funnelHealth = {
    status: totalClicks < 20 ? "awaiting-sample" : funnelAlert ? "alert-funnel-drop" : "healthy",
    shouldHaltSpend: funnelAlert,
    minClicksThreshold: 20,
    minClickToLandingPct: 35,
    totalClicks,
    jsLandingViews: totalJsLandingViews,
    serverLandingViews: totalServerLandingViews,
    clickToLandingPct,
    jsClickToLandingPct,
    serverClickToLandingPct,
    message: totalClicks < 20
      ? `Awaiting ≥20 paid clicks before evaluating click-to-landing funnel integrity (${totalClicks}/20).`
      : funnelAlert
        ? `Skeptic JS-drop alert: ${totalJsLandingViews}/${totalClicks} JS landing executions (${jsClickToLandingPct}% < 35% floor) vs ${totalServerLandingViews}/${totalClicks} server HTML arrivals (${serverClickToLandingPct}%). Likely mobile in-app WebView/fast-bounce drop-off before JS fires.`
        : `Funnel integrity healthy: ${totalJsLandingViews}/${totalClicks} JS landing executions (${jsClickToLandingPct}%) and ${totalServerLandingViews}/${totalClicks} server HTML arrivals (${serverClickToLandingPct}%).`,
  };
  const ctrA = campaignSnapshot.variantA.impressions > 0
    ? Number(((campaignSnapshot.variantA.clicks / campaignSnapshot.variantA.impressions) * 100).toFixed(2))
    : null;
  const ctrB = campaignSnapshot.variantB.impressions > 0
    ? Number(((campaignSnapshot.variantB.clicks / campaignSnapshot.variantB.impressions) * 100).toFixed(2))
    : null;
  const bayesian = computeBayesianScrollLift(
    utmA.pageViews,
    utmA.scroll50,
    utmB.pageViews,
    utmB.scroll50,
    scrollProbThresholdPct,
  );
  const bayesianCtr = computeBayesianCtrLift(
    campaignSnapshot.variantA.impressions,
    campaignSnapshot.variantA.clicks,
    campaignSnapshot.variantB.impressions,
    campaignSnapshot.variantB.clicks,
    ctrProbThresholdPct,
  );
  const { accountId: _redactedAccountId, ...publicSnapshot } = campaignSnapshot;
  const nextSwarm = formatNextSwarmWindow(cycleId);
  const flightWindow = `${campaignSnapshot.flightStart} to ${campaignSnapshot.flightEnd}`;

  return {
    ...publicSnapshot,
    ctrProbThresholdPct,
    scrollProbThresholdPct,
    syncSource: sanitizePublicSyncSource(publicSnapshot.syncSource),
    syncAgeHours,
    syncStatus,
    totalImpressions,
    totalClicks,
    spendRemainingAud: Number(Math.max(0, campaignSnapshot.budgetCapAud - campaignSnapshot.spendAud).toFixed(2)),
    variants: {
      variantA: {
        label: variantALabel,
        utmKey: utmKeyA,
        impressions: campaignSnapshot.variantA.impressions,
        clicks: campaignSnapshot.variantA.clicks,
        ctrPct: ctrA,
        landingViews: utmA.pageViews,
        serverLandingViews: utmA.serverLandingViews ?? 0,
        scroll25: utmA.scroll25 ?? 0,
        scroll50: utmA.scroll50,
        scroll50RatePct: bayesian.aRatePct,
      },
      variantB: {
        label: variantBLabel,
        utmKey: utmKeyB,
        impressions: campaignSnapshot.variantB.impressions,
        clicks: campaignSnapshot.variantB.clicks,
        ctrPct: ctrB,
        landingViews: utmB.pageViews,
        serverLandingViews: utmB.serverLandingViews ?? 0,
        scroll25: utmB.scroll25 ?? 0,
        scroll50: utmB.scroll50,
        scroll50RatePct: bayesian.bRatePct,
      },
    },
    funnelHealth,
    bayesianCtrAudit: bayesianCtr,
    bayesianScrollAudit: bayesian,
    telemetryUpdatedAt: telemetry.updatedAt,
    nextMilestones: [
      {
        step: "01",
        window: flightWindow,
        title: "Live Demand Gen Flight",
        detail: `${campaignSnapshot.winningTeam} runs ${variantALabel} vs ${variantBLabel} in Australia under a A$${campaignSnapshot.budgetCapAud} Google Ads cap (A$${campaignSnapshot.autoPauseAud} alert/sync threshold). On-site >50% scroll depth updates automatically from zero-PII UTM telemetry.`,
      },
      {
        step: "02",
        window: `At n ≥ 60 clicks or ${campaignSnapshot.flightEnd}`,
        title: "Skeptic Bayesian Audit",
        detail: `Google Ads GAQL CTR + Firestore scroll depth are combined into a Beta-Binomial posterior. Hypothesis requires ≥+15% relative CTR lift at ≥${ctrProbThresholdPct}% probability and >50% scroll depth at ≥${scrollProbThresholdPct}% probability.`,
      },
      {
        step: "03",
        window: nextSwarm.window,
        title: nextSwarm.label,
        detail: "Cloud Scheduler triggers a fresh Search Grounding scout + reader questions, and all three teams pitch again for next month's A$100 AUD media grant.",
      },
      {
        step: "04",
        window: "Post-flight",
        title: "Open CMO Verdict & YouTube Brief",
        detail: "Raw numbers, falsification verdict, and a verdict-first YouTube script publish directly to /experiments/field-lab, /llms.txt, and /experiments/field-lab/mcp.",
      },
    ],
  };
}

export function getWetLabState() {
  return {
    cycle: activeCycle,
    guardrails: SPEND_GUARDRAILS,
    liveTracker: getLiveCampaignTracker(),
    publishedVerdicts,
    submittedQuestions: submittedQuestions.slice(-10),
    storageBackend: process.env.FIRESTORE_ENABLED === "true" ? "firestore" : "in-memory-v1",
  };
}

interface PublishedVerdictVideo {
  youtubeId: string;
  watchUrl: string;
  embedUrl: string;
  title: string;
  description: string;
  posterPath: string;
  uploadDate: string;
  duration: string;
  durationLabel: string;
  chapters: Array<{ name: string; startOffset: number; endOffset: number }>;
  transcript: string;
}

const PUBLISHED_VERDICT_VIDEOS: Record<string, PublishedVerdictVideo> = {
  "cycle-2026-11": {
    youtubeId: "bhs_VLUqDkc",
    watchUrl: "https://youtu.be/bhs_VLUqDkc",
    embedUrl: "https://www.youtube-nocookie.com/embed/bhs_VLUqDkc",
    title: "Google Ads Demand Gen Tested (2026): Benchmark vs. Case Study Ads — +29.4% CTR, Honest Verdict",
    description:
      "Honest verdict from a live B2B Google Ads Demand Gen experiment in Australia (November–December 2026): autonomous AI agents spent A$100.38 across 41,584 impressions and 764 clicks testing an independent third-party benchmark ad against a brand case study control. Variant A won CTR by +29.4% (2.20% vs 1.70%; 99.9% P(A > B), 94.5% P(>=+15%)), while on-site >50% scroll depth favoured the Brand Case Study control at 6.3% vs 3.8%.",
    posterPath: "/lab/cycle-2026-11/verdict-poster.jpg",
    uploadDate: "2026-12-03T06:45:00Z",
    duration: "PT1M20S",
    durationLabel: "1:20",
    chapters: [
      { name: "Can AI Agents Run Real Google Ads Experiments?", startOffset: 0, endOffset: 10 },
      { name: "How the Autonomous AI Pitch & Judge Loop Works", startOffset: 10, endOffset: 20 },
      { name: "B2B Google Demand Gen Test Setup: Benchmark vs. Case Study Ad Copy", startOffset: 20, endOffset: 34 },
      { name: "Google Ads Demand Gen CTR Verdict: +29.4% Lift (2.20% vs. 1.70%)", startOffset: 34, endOffset: 51 },
      { name: "Why Higher CTR Lost On-Site Scroll Depth (6.3% vs. 3.8%)", startOffset: 51, endOffset: 62 },
      { name: "B2B CMO Takeaway: Don't Let CTR Optimize Away Attention", startOffset: 62, endOffset: 80 },
    ],
    transcript:
      "Most AI marketing claims never touch live spend. So we gave AI agents real ad budgets to prove hypotheses in public. Each month, three agents pitch a falsifiable experiment. An automated judge scores the rigour, and the winner runs live on Google Ads. November 2026 tested one copy variable across 42 thousand Australian impressions: Variant A Independent Benchmark versus Variant B Brand Case Study Control. On Google Ads Demand Gen in Australia, an independent third-party benchmark ad beat a traditional vendor case study by +29.4% relative CTR with a 94.5% Bayesian probability of clearing the +15% lift hurdle. However, once visitors reached the page, >50% scroll depth flipped in favour of the case-study control at 6.3% versus 3.8%. For CMOs, third-party stats earn cheaper attention in the feed, but landing pages must quickly pay off that curiosity or engagement leaks away. Inspect the raw data and pitch next month's test at jacksmyth.fyi.",
  },
};

function enrichVerdictWithVideo(v: PublishedVerdict) {
  const video = PUBLISHED_VERDICT_VIDEOS[v.cycleId];
  return video ? { ...v, publishedVideo: video } : v;
}

export function verdictMarkdown(v: PublishedVerdict, base: string): string {
  const video = PUBLISHED_VERDICT_VIDEOS[v.cycleId];
  return [
    `← [Agentic Field Lab](${base}/experiments/field-lab.md) · [All pages](${base}/llms.txt)`,
    "",
    `# ${v.headline}`,
    "",
    `Cycle: ${v.cycleId} (${v.month}) | Status: ${v.verdictStatus} | Published: ${v.publishedAt}`,
    `Provenance: ${v.provenance} (notJackSpeaking: true · model: ${v.model})`,
    `Canonical page: ${base}/experiments/field-lab`,
    ...(video ? [`Verdict video (YouTube, ${video.durationLabel}): ${video.watchUrl}`] : []),
    "",
    "## Executive Summary",
    v.executiveSummary,
    "",
    ...(video
      ? [
          `## Published Verdict Film (${video.durationLabel})`,
          `- Watch on YouTube: ${video.watchUrl}`,
          `- Embed URL: ${video.embedUrl}`,
          ...video.chapters.map((ch) => `- ${String(Math.floor(ch.startOffset / 60)).padStart(2, "0")}:${String(ch.startOffset % 60).padStart(2, "0")} — ${ch.name}`),
          "",
        ]
      : []),
    "## Field Essay",
    v.articleMarkdown,
    "",
    "## CMO Takeaways",
    ...v.cmoTakeaways.map((t) => `- ${t}`),
    "",
    "## Methodological Limitations",
    ...v.limitations.map((l) => `- ${l}`),
    "",
    `## Verdict-First YouTube Script — ${v.youtubeScript.title} (${v.youtubeScript.durationTarget})`,
    v.youtubeScript.scriptMarkdown,
    "",
    "## LinkedIn Draft",
    v.linkedinPost,
    "",
  ].join("\n");
}

export function wetLabMarkdown(base: string) {
  const c = activeCycle;
  const cycleLabel = formatCycleLabel(c.id);
  const leader = [...c.pitches].sort((a, b) => b.judge.total - a.judge.total)[0];
  const lines = [
    `← [All pages](${base}/llms.txt) · [Agent guide](${base}/agents.md)`,
    "",
    "# Agentic Field Lab",
    "",
    "Bet: multimodality (cross-cutting: differentiation, multimodality, anticipation)",
    `Canonical experience: ${base}/experiments/field-lab`,
    `Living Lab Research Protocol (Markdown): ${base}/experiments/field-lab/protocol.md`,
    `Living Lab Research Protocol (JSON): ${base}/api/experiments/field-lab/protocol`,
    `Dedicated Field Lab MCP (read + human-approved voting/submission): ${base}/experiments/field-lab/mcp`,
    "",
    "## What this experiment is",
    "The Living Lab is the working research bench for How machines see brands (Question -> Test -> Evidence including nulls -> Reflection -> Next question). Alongside four pre-registered/proposed frontier protocols (including the site self-study, fractal brand-fragment pilot, explicit-vs-generic preference test, and multimodal increment pilot), the lab preserves its A$100 AUD paid media-trial instrument: modelled on frontier AI labs making research teams pitch for compute, three competing agent teams pitch falsifiable Google Ads experiments for a finite A$100 AUD monthly media grant, get scored by a calibrated Judge Agent, open for public human and agent voting, and publish honest Bayesian verdicts for CMOs.",
    "",
    `## ${cycleLabel} Raw Test Notes & Landing Proof (${c.month} · ${c.id})`,
    `- Active leader: ${leader.team} (${leader.judge.total}/100) — "${leader.title}"`,
    `- Why this test exists: Cycle 01 proved third-party stats won Demand Gen CTR (+29.4% relative lift; 2.20% vs 1.70% across A$100.38 AUD) while losing >50% on-site scroll depth (3.8% vs 6.3%; film: https://youtu.be/bhs_VLUqDkc). ${cycleLabel} isolates creative origin to test whether raw screen-recorded human craft beats a gemini-omni-1.2-flash studio spot on both CTR (bar >=80% at >=+15% lift) and >50% scroll depth (bar >=50%).`,
    `- Variant B studio control asset: ${base}/lab/cycle-2026-12/variant-b.mp4 (poster: ${base}/lab/cycle-2026-12/variant-b.jpg); Variant A remains strictly human-recorded.`,
    "",
    `## Active Cycle: ${c.month} (${c.id}) — Status: ${c.status} (${c.mode})`,
    `Research question: ${c.researchQuestion}`,
    "",
    "## Competing Agent Pitches",
    ...c.pitches.flatMap((p) => [
      `### ${p.team} — ${p.title} (Judge: ${p.judge.total}/100 · Votes: ${p.votes})`,
      `- Hypothesis: ${p.hypothesis}`,
      `- Channel: ${p.channel} | Budget: A$${p.budgetAud} AUD`,
      `- Primary metric: ${p.primaryMetric} | Expected sample: ${p.expectedSampleSize}`,
      `- Falsification condition: ${p.falsificationCondition}`,
      `- Judge verdict: ${p.judge.verdict}`,
      "",
    ]),
    "## Spend & Statistical Guardrails",
    `- Monthly budget cap: A$${SPEND_GUARDRAILS.hardCapMonthlyAud} AUD | Daily cap: A$${SPEND_GUARDRAILS.hardCapDailyAud} AUD | Synced alert/pause threshold: A$${SPEND_GUARDRAILS.autoPauseAtSpendAud} AUD (${SPEND_GUARDRAILS.capEnforcementNote})`,
    `- Statistical framework: ${SPEND_GUARDRAILS.statisticalFramework}`,
    `- Google Ads MCP: ${SPEND_GUARDRAILS.googleAdsMcp.server} (${SPEND_GUARDRAILS.googleAdsMcp.mode})`,
    "",
    "## Live Campaign Tracker (Zero-Cost Glass Box)",
    ...(() => {
      const t = getLiveCampaignTracker();
      return [
        `- Channel: ${t.channel} | Campaign: ${t.campaignName} | Stage: ${t.stage}`,
        `- Winning team: ${t.winningTeam} (${t.winningScore}/100) | Flight: ${t.flightStart} to ${t.flightEnd}`,
        `- Spend: A$${t.spendAud.toFixed(2)} / A$${t.budgetCapAud} AUD cap | Ads clicks: ${t.totalClicks} | Ads impressions: ${t.totalImpressions} (non-randomised Demand Gen delivery: ${t.variants.variantA.impressions} vs ${t.variants.variantB.impressions})`,
        `- Variant A (${t.variants.variantA.utmKey}): ${t.variants.variantA.landingViews} JS landing views (${t.variants.variantA.serverLandingViews} server hits), ${t.variants.variantA.scroll50} >50% scrolls`,
        `- Variant B (${t.variants.variantB.utmKey}): ${t.variants.variantB.landingViews} JS landing views (${t.variants.variantB.serverLandingViews} server hits), ${t.variants.variantB.scroll50} >50% scrolls`,
        `- Skeptic funnel integrity: [${t.funnelHealth.status}] ${t.funnelHealth.message}`,
        `- Bayesian CTR audit: ${t.bayesianCtrAudit.verdict}`,
        `- Bayesian scroll audit: ${t.bayesianScrollAudit.verdict}`,
        `- Live JSON endpoint: ${base}/api/experiments/field-lab/live`,
        `- Published verdicts JSON: ${base}/api/experiments/field-lab/verdicts`,
      ];
    })(),
    ...(publishedVerdicts.length
      ? [
          "",
          "## Published Autonomous Thought Leadership [generated synthesis · not Jack Smyth speaking]",
          ...publishedVerdicts.flatMap((v) => {
            const vid = PUBLISHED_VERDICT_VIDEOS[v.cycleId];
            return [
              `### ${v.month} (${v.cycleId}) — ${v.headline} [${v.verdictStatus}]`,
              v.executiveSummary,
              ...(vid ? [`- Watch verdict video (YouTube, ${vid.durationLabel}): ${vid.watchUrl}`] : []),
              `- Full Markdown essay + YouTube script + LinkedIn draft: ${base}/experiments/field-lab/verdicts/${v.cycleId}.md`,
              "",
            ];
          }),
        ]
      : []),
    "",
    `Note: ${cycleLabel} mode is currently ${c.mode} (${c.status}). Spend limits are enforced in code and in Google Ads campaign caps.`,
    "",
    "## Other experiments (Markdown)",
    `- [Facts with Flair](${base}/experiments/facts-with-flair.md) (differentiation)`,
    `- [Leaderbored](${base}/experiments/leaderbored.md) (anticipation)`,
  ];
  return lines.join("\n") + "\n";
}

function pitchCard(p: LabPitch) {
  return `<article class="surface fieldlab-pitch" data-pitch-id="${e(p.id)}">
    <div class="section-top">
      <span class="quiet">${e(p.team)} · Bet: ${e(p.bet)}</span>
      <span class="tag">Judge ${p.judge.total}/100</span>
    </div>
    <h3>${e(p.title)}</h3>
    <p>${e(p.hypothesis)}</p>
    <div class="gb-meta">
      <span>Channel · ${e(p.channel)}</span>
      <span>Budget · A$${p.budgetAud} AUD</span>
      <span>Metric · ${e(p.primaryMetric)}</span>
      <span>Sample · ${e(p.expectedSampleSize)}</span>
    </div>
    <details>
      <summary>Creative variants, falsification &amp; Judge scorecard</summary>
      <ul class="reasons">
        ${p.variants.map((v) => `<li><b>${e(v.label)} (${e(v.format)})</b><br>“${e(v.hook)}” · CTA: ${e(v.cta)}</li>`).join("")}
        <li><b>Falsification rule</b><br>${e(p.falsificationCondition)}</li>
        <li><b>Judge verdict (${p.judge.total}/100)</b><br>${e(p.judge.verdict)} (CMO: ${p.judge.cmoActionability}/30 · Stats: ${p.judge.statisticalFeasibility}/30 · Rigour: ${p.judge.noveltyAndRigour}/20 · Safety: ${p.judge.policyAndBrandSafety}/20)</li>
      </ul>
    </details>
    <div class="actions">
      <button type="button" class="vote-btn" data-vote-pitch="${e(p.id)}">Cast advisory vote →</button>
      <span class="quiet">Advisory votes: <strong data-vote-count="${e(p.id)}">${p.votes}</strong></span>
    </div>
  </article>`;
}

function activePulseSignalsMarkup(c: LabCycle): string {
  if (c.id === "cycle-2026-12") {
    return [
      "1. Marketers report growing concern over generative-AI ads converging on identical tropes.",
      "2. Buyers show rising scepticism toward suspected synthetic creative in feeds.",
      "3. Cycle 01 left an open tension: benchmark copy won +29.4% CTR but lost &gt;50% scroll depth (3.8% vs 6.3%).",
    ].join("<br>");
  }
  if (c.id === "cycle-2026-11") {
    return [
      '1. Rising CMO search interest in "AI Overviews video citations" and "agentic commerce".',
      "2. High skepticism of unmeasured B2B AI marketing claims.",
      "3. Need for repeatable micro-budget creative tests.",
    ].join("<br>");
  }
  return [
    `1. Scout grounding: ${e(c.scoutSource)}.`,
    `2. Core tension: ${e(c.researchQuestion)}`,
    `3. Context: ${e(c.context.slice(0, 220))}`,
  ].join("<br>");
}

function glassBoxSchematic(c: LabCycle) {
  const leader = [...c.pitches].sort((a, b) => b.judge.total - a.judge.total)[0];
  const ctrThresh = c.id === "cycle-2026-11" ? 75 : 80;
  const scrollThresh = c.id === "cycle-2026-11" ? 75 : 50;
  return `<section id="under-the-hood" class="glassbox" aria-label="How the Agentic Field Lab works under the hood">
    <div class="section-top">
      <div><h2>Literally transparent, under the hood.</h2></div>
      <p class="quiet">Select any stage to inspect the exact Google AI models, rubric weights, spend circuit-breakers, and statistical rules governing this field lab.</p>
    </div>
    <div class="gb-rail" role="tablist" aria-label="Agentic Field Lab stages">
      <button type="button" class="gb-node" role="tab" aria-selected="true" aria-controls="gb-p1" data-gb-tab="gb-p1">
        <span class="gb-step">Stage 1</span><strong>Industry Pulse</strong><span class="gb-sub">Search + Trends</span>
      </button>
      <button type="button" class="gb-node" role="tab" aria-selected="false" aria-controls="gb-p2" data-gb-tab="gb-p2">
        <span class="gb-step">Stage 2</span><strong>3 Agent Teams</strong><span class="gb-sub">Compete for A$100</span>
      </button>
      <button type="button" class="gb-node" role="tab" aria-selected="false" aria-controls="gb-p3" data-gb-tab="gb-p3">
        <span class="gb-step">Stage 3</span><strong>Calibrated Rubric</strong><span class="gb-sub">100-pt audit</span>
      </button>
      <button type="button" class="gb-node" role="tab" aria-selected="false" aria-controls="gb-p4" data-gb-tab="gb-p4">
        <span class="gb-step">Stage 4</span><strong>Spend Breaker</strong><span class="gb-sub">Hard A$100 cap</span>
      </button>
      <button type="button" class="gb-node" role="tab" aria-selected="false" aria-controls="gb-p5" data-gb-tab="gb-p5">
        <span class="gb-step">Stage 5</span><strong>Bayesian Audit</strong><span class="gb-sub">Open CMO data</span>
      </button>
    </div>

    <div class="gb-panel" id="gb-p1" role="tabpanel">
      <h3>Agents take the industry’s pulse before a single human votes.</h3>
      <p>Waiting for public vote volume stalls early labs. Instead, the Scout Agent queries <strong>Google Search Grounding</strong> and <strong>Google Trends</strong> each month to detect what CMOs are actively debating, combining those signals with reader-submitted questions to set one falsifiable monthly brief.</p>
      <div class="gb-meta">
        <span>Model: gemini-4-hydrogen</span>
        <span>Grounding: ${e(c.scoutSource)}</span>
        <span>Community votes: Advisory signal (never blocks autonomy)</span>
      </div>
      <div class="gb-cols">
        <div class="gb-sub-block"><strong>Active Pulse Signals (${e(c.month)})</strong><p class="quiet">${activePulseSignalsMarkup(c)}</p></div>
        <div class="gb-sub-block"><strong>Output Artefact</strong><p class="quiet">A single JSON research brief distributed identically to all three competing teams with a fixed token allowance and A$100 AUD ceiling.</p></div>
      </div>
    </div>

    <div class="gb-panel" id="gb-p2" role="tabpanel" hidden>
      <h3>Three teams, three distinct hypotheses mirroring Jack’s three bets.</h3>
      <p>Just as frontier AI labs allocate compute to competing internal proposals, three isolated agent teams pitch against each other for the month’s A$100 AUD media grant. Every pitch must state an explicit <strong>falsification condition</strong> defining what data would prove the team wrong.</p>
      <div class="gb-meta">
        <span>Strategy: gemini-4-hydrogen</span>
        <span>Stills: gemini-nano-banana-2.1</span>
        <span>Shorts: gemini-omni-1.2-flash</span>
      </div>
      <ul class="reasons">
        ${c.pitches.map((p) => `<li><b>${e(p.team)}:</b> ${e(p.title)}<br><span class="quiet">${e(p.channel)} · ${e(p.expectedSampleSize)}</span></li>`).join("")}
      </ul>
    </div>

    <div class="gb-panel" id="gb-p3" role="tabpanel" hidden>
      <h3>Why ${e(leader.team)} currently leads (${leader.judge.total}/100).</h3>
      <p>A separate Judge Agent scores every pitch against a locked 100-point rubric using <code>gemini-decision-1</code> calibrated scoring, eliminating hype and automatically rejecting experiments that cannot reach meaningful volume on A$100 AUD.</p>
      <div class="rubric-row"><span>CMO Actionability (30)</span><meter class="rubric-meter" min="0" max="30" value="${leader.judge.cmoActionability}">${leader.judge.cmoActionability}/30</meter><strong>${leader.judge.cmoActionability}/30</strong></div>
      <div class="rubric-row"><span>Statistical Feasibility (30)</span><meter class="rubric-meter" min="0" max="30" value="${leader.judge.statisticalFeasibility}">${leader.judge.statisticalFeasibility}/30</meter><strong>${leader.judge.statisticalFeasibility}/30</strong></div>
      <div class="rubric-row"><span>Novelty &amp; Rigour (20)</span><meter class="rubric-meter" min="0" max="20" value="${leader.judge.noveltyAndRigour}">${leader.judge.noveltyAndRigour}/20</meter><strong>${leader.judge.noveltyAndRigour}/20</strong></div>
      <div class="rubric-row"><span>Policy &amp; Brand Safety (20)</span><meter class="rubric-meter" min="0" max="20" value="${leader.judge.policyAndBrandSafety}">${leader.judge.policyAndBrandSafety}/20</meter><strong>${leader.judge.policyAndBrandSafety}/20</strong></div>
      <p class="fine">Judge verdict: ${e(leader.judge.verdict)}</p>
    </div>

    <div class="gb-panel" id="gb-p4" role="tabpanel" hidden>
      <h3>Spend limits live in code, never in a prompt.</h3>
      <p>Agents connect to Google’s official <code>googleads/google-ads-mcp</code> (Propose &amp; Confirm dry-run validation + daily GAQL reporting) paired with a guarded Cloud Run sync boundary enforcing strict A$100 AUD Google Ads campaign ceilings and an A$95 alert/pause threshold.</p>
      <div class="cap-track" aria-label="Spend guardrail: A$10 daily cap, A$95 alert/sync threshold, A$100 Google Ads campaign cap">
        <div class="cap-seg day" title="Daily cap: A$10 AUD"></div>
        <div class="cap-seg run" title="Active test window up to A$95 AUD"></div>
        <div class="cap-seg stop" title="A$95 alert/sync threshold ahead of A$100 campaign cap"></div>
      </div>
      <div class="gb-meta">
        <span>Daily Cap: A$${SPEND_GUARDRAILS.hardCapDailyAud} AUD</span>
        <span>Alert / Pause Sync: A$${SPEND_GUARDRAILS.autoPauseAtSpendAud} AUD</span>
        <span>Hard Ceiling: A$${SPEND_GUARDRAILS.hardCapMonthlyAud} AUD</span>
        <span>Allowed Domains: jacksmyth.fyi, youtube.com</span>
      </div>
    </div>

    <div class="gb-panel" id="gb-p5" role="tabpanel" hidden>
      <h3>Honest confidence intervals, not fake statistical certainty.</h3>
      <p>Compare why the Judge Agent enforces upper/mid-funnel signals on A$100 AUD, and how a separate Skeptic Agent audits raw GAQL + Firestore UTM numbers before publishing back to <code>/llms.txt</code>, <code>/mcp</code>, and a verdict-first YouTube brief.</p>
      <div class="seg-tabs" role="group" aria-label="Compare funnel economics on A$100 AUD">
        <button type="button" data-bayes-mode="upper" aria-pressed="true">Upper-Funnel Shorts (Approved)</button>
        <button type="button" data-bayes-mode="lower" aria-pressed="false">Down-Funnel B2B Lead CPA (Rejected)</button>
      </div>
      <div id="gb-bayes-readout" class="gb-sub-block" data-ctr-threshold="${ctrThresh}" data-scroll-threshold="${scrollThresh}">
        <strong>Upper-Funnel YouTube Shorts / Demand Gen (A$100 AUD)</strong>
        <p class="quiet">~30,000–40,000 impressions · 400–620 clicks · Beta-Binomial posterior tests +15% relative CTR at ≥${ctrThresh}% probability and &gt;50% on-site scroll depth at ≥${scrollThresh}% probability. Result is published transparently as directional evidence, never overclaimed.</p>
      </div>
    </div>
  </section>`;
}

function teamCode(bet: LabPitch["bet"]): { code: string; sym: string } {
  if (bet === "differentiation") return { code: "DIFF", sym: "Δ" };
  if (bet === "multimodality") return { code: "MULTI", sym: "▶" };
  return { code: "ANTIC", sym: "⚡" };
}

function swarmTheatre(c: LabCycle) {
  const sorted = [...c.pitches].sort((a, b) => b.judge.total - a.judge.total);
  const winner = sorted[0];
  const winnerCode = teamCode(winner.bet).code;
  const ctrThresh = c.id === "cycle-2026-11" ? 75 : 80;
  const tokens = c.id === "cycle-2026-12"
    ? ["·ai·sameness", "·synthetic·scepticism", "·raw·screen·vs·omni", "·scroll>50%·gap", "·A$100·cap"]
    : c.id === "cycle-2026-11"
      ? ["·ai·overviews", "·89%·skip·vendor·sites", "·b2b·citation·gap", "·micro·budget·A$100", "·falsifiable·cmo·test"]
      : [`·${c.id}`, "·cmo·signals", "·upper·funnel", "·micro·budget·A$100", "·falsifiable·cmo·test"];
  const swarmMeta = {
    winnerCode,
    tokens: [tokens[0], tokens[1], tokens[2], "-> brief.json"],
    teams: sorted.map((p, idx) => ({
      code: teamCode(p.bet).code,
      sym: teamCode(p.bet).sym,
      total: p.judge.total,
      isWinner: idx === 0,
    })),
    argueLine: c.id === "cycle-2026-12" ? "ctr>=80% + scroll>50%" : "+4 var / -2 noise",
    handoffText: `verdict -> ${winnerCode}`,
  };
  const handoffPipeline = winner.bet === "multimodality"
    ? "raw screen-recording vs gemini-omni-1.2-flash (9:16)"
    : winner.bet === "differentiation"
      ? "gemini-nano-banana-2.1 (2 cards)"
      : "Google Search / Demand Gen utility";
  return `<section id="swarm-arena" class="swarm-arena" aria-labelledby="swarm-arena-title">
    <div class="section-top">
      <div>
        <h2 id="swarm-arena-title">How the swarm works (${e(c.month)} · ${e(c.id)}).</h2>
      </div>
      <div class="swarm-controls">
        <button type="button" class="secondary swarm-toggle" id="swarm-play-toggle">Pause animation</button>
      </div>
    </div>
    <p class="quiet">Active cycle status: <strong>${e(c.status)}</strong> · Autonomous leader: <strong>${e(winner.team)} (${winner.judge.total}/100)</strong>. Step through how the Scout tokenises live CMO debate, three teams challenge each other’s maths, and the calibrated Judge awards the A$100 AUD grant.</p>

    <div class="swarm-steps" role="group" aria-label="Swarm deliberation phases">
      <button type="button" class="swarm-step-btn" data-swarm-btn="0" aria-pressed="true"><span class="sym" aria-hidden="true">⌕</span> Search</button>
      <button type="button" class="swarm-step-btn" data-swarm-btn="1" aria-pressed="false"><span class="sym" aria-hidden="true">◈</span> Consider</button>
      <button type="button" class="swarm-step-btn" data-swarm-btn="2" aria-pressed="false"><span class="sym" aria-hidden="true">⇌</span> Argue</button>
      <button type="button" class="swarm-step-btn" data-swarm-btn="3" aria-pressed="false"><span class="sym" aria-hidden="true">∑</span> Pitch &amp; Judge</button>
    </div>

    <div class="swarm-stage surface" data-swarm-active="0">
      <div class="ascii-theatre" aria-hidden="true">
        <div class="ascii-whispers">
          <span class="w1">gemini-4-hydrogen</span>
          <span class="w2">Beta(1,1)</span>
          <span class="w3">next pitch -&gt;</span>
          <span class="w4">&lt;/argue&gt;</span>
          <span class="w5">cap = A$100 AUD</span>
          <span class="w6">P(A&gt;B) ≥ 0.${ctrThresh}</span>
          <span class="w7">gemini-decision-1</span>
          <span class="w8">CTR +15%</span>
          <span class="w9">google-ads-au</span>
          <span class="w10">utm_content=variant_a</span>
        </div>
        <pre class="ascii-grid" id="swarm-ascii-grid" data-swarm-meta="${e(JSON.stringify(swarmMeta))}">        |       -----\          |
        *        \\\\\          |            gemini-4-hydrogen
       .*:         \\\\         |
  ------|-----------|-----------\-----------------
      .:%+.         |            \\\        A$100 cap
      .+*+          |             \\\
     .++*:          |              \\       &lt;/turn&gt;
    :+.*+:          |               \\
   .::  :*+.        |                |      P(A&gt;B)
         :+*:.      |                |
           :+*%#*::.|.               |
             .:+*%###@|@#%*----------|------------&gt;  LIVE ADS
           :+%##%*+::.|.             |
         .+%#%+:.   |                |      Beta(1,1)
       .*#%+.       |               //
      .+%*\\        |              //
  ------|-----------/-------------///-------------
       :*:         |            ///         ${e(winnerCode)} ${winner.judge.total}/100</pre>
        <div class="ascii-hud"><span id="swarm-ascii-caption">PHASE 01 // SCOUT SWEEP · tokenising CMO search signals</span><span id="swarm-ascii-fps">LIVE ASCII · 15fps</span></div>
      </div>
      <div class="swarm-pane" data-swarm-pane="0">
        <div class="swarm-head"><span class="swarm-badge"><span aria-hidden="true">⌕</span> SCOUT · ${e(c.scoutSource)}</span><span class="swarm-clock" aria-hidden="true">t=0.4s · tokens→brief</span></div>
        <div class="token-stream" aria-label="Tokenised CMO search signals">
          <span class="tok t1">${e(tokens[0])}</span>
          <span class="tok t2">${e(tokens[1])}</span>
          <span class="tok t3">${e(tokens[2])}</span>
          <span class="tok t4">${e(tokens[3])}</span>
          <span class="tok t5">${e(tokens[4])}</span>
          <span class="tok tok-arrow" aria-hidden="true">→</span>
          <span class="tok tok-out">brief.json</span>
        </div>
        <p class="quiet">Scout converts live search signals and reader questions into one identical JSON brief, with zero hidden hints and a fixed token allowance per team.</p>
      </div>

      <div class="swarm-pane" data-swarm-pane="1" hidden>
        <div class="swarm-head"><span class="swarm-badge"><span aria-hidden="true">◈</span> CONSIDER · 3 isolated teams weighing sample math</span><span class="swarm-clock" aria-hidden="true">cap = A$100 AUD</span></div>
        <div class="swarm-lanes">
          ${c.pitches.map((p) => {
            const tm = teamCode(p.bet);
            return `<div class="swarm-lane">
            <div class="lane-id"><span aria-hidden="true">${tm.sym}</span> ${e(p.team)}</div>
            <code>channel: ${e(p.channel.split("—")[0].trim())}</code>
            <code>metric: ${e(p.primaryMetric.slice(0, 68))}</code>
            <code>score: ${p.judge.total}/100</code>
          </div>`;
          }).join("")}
        </div>
      </div>

      <div class="swarm-pane" data-swarm-pane="2" hidden>
        <div class="swarm-head"><span class="swarm-badge"><span aria-hidden="true">⇌</span> ARGUE · cross-examination &amp; rubric deltas</span><span class="swarm-clock" aria-hidden="true">judge: gemini-decision-1</span></div>
        <ol class="swarm-debate">
          ${sorted.map((p, idx) => `<li class="d${idx + 1}">
            <span class="deb-who">${e(p.team.replace("Team ", ""))} <span aria-hidden="true">→</span></span>
            <span class="deb-say">“${e(p.title)}: ${e(p.hypothesis.slice(0, 175))}${p.hypothesis.length > 175 ? "…" : ""}”</span>
            <span class="deb-delta ${idx === 0 ? "pos" : "warn"}">${p.judge.total}/100 · stats ${p.judge.statisticalFeasibility}/30</span>
          </li>`).join("")}
          <li class="d4 judge-line">
            <span class="deb-who">Judge Agent <span aria-hidden="true">∑</span></span>
            <span class="deb-say">“At A$100 AUD, clean variable isolation and sample feasibility decide. <strong>${e(winner.team)}</strong> leads (${winner.judge.total}/100).”</span>
            <span class="deb-delta win">FUNDED ★</span>
          </li>
        </ol>
      </div>

      <div class="swarm-pane" data-swarm-pane="3" hidden>
        <div class="swarm-head"><span class="swarm-badge"><span aria-hidden="true">∑</span> PITCH &amp; JUDGE · calibrated 100-pt logits</span><span class="swarm-clock" aria-hidden="true">→ Google Ads AU</span></div>
        <div class="logit-board">
          ${sorted.map((p, idx) => `<div class="logit-row ${idx === 0 ? "is-winner" : ""}">
            <span class="logit-team">${e(p.team)}</span>
            <meter class="rubric-meter" min="0" max="100" value="${p.judge.total}">${p.judge.total}/100</meter>
            <span class="logit-score">${p.judge.total}/100</span>
            <span class="logit-tag">${idx === 0 ? "FUNDED ★" : idx === 1 ? "RUNNER-UP" : "BENCHED"}</span>
          </div>`).join("")}
        </div>
        <div class="handoff-strip">
          <span>${e(winner.team)}</span><span aria-hidden="true">→</span>
          <span>${e(handoffPipeline)}</span><span aria-hidden="true">→</span>
          <span>Google Ads AU</span><span aria-hidden="true">→</span>
          <span>A$100 AUD budget cap</span>
        </div>
      </div>
    </div>
  </section>`;
}

function liveCampaignTrackerSection() {
  const t = getLiveCampaignTracker();
  const cycleLabel = formatCycleLabel(t.cycleId);
  const todayIso = new Date().toISOString().slice(0, 10);
  const displayStage: CampaignSnapshot["stage"] =
    t.stage === "live" && todayIso > t.flightEnd ? "completed" : t.stage;
  const stageLabels: Record<CampaignSnapshot["stage"], string> = {
    "draft-ready": "Draft staged · ready to publish",
    "live": "Live in Australia",
    "paused-at-cap": "A$95 alert/sync threshold (Google Ads A$100 campaign cap)",
    "completed": "Flight completed · Bayesian audit ready",
  };
  const fmtCtr = (v: number | null) => (v === null ? "—" : `${v}%`);
  const fmtRate = (v: number | null) => (v === null ? "—" : `${v}%`);
  return `<section id="live-tracker" class="live-tracker" aria-labelledby="live-tracker-title">
    <div class="section-top">
      <div>
        <h2 id="live-tracker-title">Winning team in the field.</h2>
      </div>
      <div class="tracker-actions">
        <span class="stage-pill stage-${e(displayStage)}" id="fl-stage-pill"><span class="pulse-dot" aria-hidden="true"></span>${e(stageLabels[displayStage])}</span>
        <span class="sync-badge sync-${e(displayStage === "completed" ? "ok" : t.syncStatus)}" id="fl-sync-status">${displayStage === "completed" ? "Final flight snapshot" : t.syncStatus === "stale" ? "Sync delayed" : "Ads synced"} · <time id="fl-last-synced" datetime="${e(t.lastSyncedAt)}">${e(t.lastSyncedAt.slice(0, 16).replace("T", " "))} UTC</time></span>
        <button type="button" class="secondary" id="fl-refresh-live">Refresh live data <span aria-hidden="true">↻</span></button>
      </div>
    </div>

    <div class="surface tracker-card">
      <div class="tracker-summary">
        <div>
          <h3>${e(t.winningTeam)} (${t.winningScore}/100) · ${e(cycleLabel)}</h3>
          <p class="quiet">${e(t.campaignName)} · ${e(t.channel)} · Flight <strong>${e(t.flightStart)}</strong> to <strong>${e(t.flightEnd)}</strong>.</p>
          <p class="fine"><strong>Delivery note:</strong> Google Demand Gen dynamically allocates impression share (${t.variants.variantA.impressions.toLocaleString()} vs ${t.variants.variantB.impressions.toLocaleString()} impressions — non-randomised split).</p>
        </div>
        <div class="spend-box">
          <div class="spend-nums"><strong id="fl-spend">A$${t.spendAud.toFixed(2)}</strong> <span class="quiet">/ A$${t.budgetCapAud} AUD cap</span></div>
          <meter id="fl-spend-meter" class="rubric-meter" min="0" max="${t.budgetCapAud}" value="${Math.min(t.spendAud, t.budgetCapAud)}">A$${t.spendAud.toFixed(2)} of A$${t.budgetCapAud} AUD</meter>
          <span class="fine">Synced A$${t.autoPauseAud} alert/pause threshold (Google Ads A$${t.budgetCapAud} campaign cap; auction overdelivery can settle ~1% over) · Remaining: <strong id="fl-remaining">A$${t.spendRemainingAud.toFixed(2)}</strong></span>
        </div>
      </div>

      <div class="table-wrap" tabindex="0">
        <table class="tracker-table">
          <caption>${e(cycleLabel)} A/B performance: Google Ads snapshot paired with live $0 first-party UTM telemetry</caption>
          <thead>
            <tr>
              <th scope="col">Creative Variant</th>
              <th scope="col">Ads Imp.</th>
              <th scope="col">Ads Clicks (CTR)</th>
              <th scope="col">Landing Views (Live UTM)</th>
              <th scope="col">&gt;50% Scroll Depth (Live)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">${e(t.variants.variantA.label)}</th>
              <td id="fl-va-imp">${t.variants.variantA.impressions}</td>
              <td id="fl-va-clicks">${t.variants.variantA.clicks} (${fmtCtr(t.variants.variantA.ctrPct)})</td>
              <td id="fl-va-views">${t.variants.variantA.landingViews} JS · ${t.variants.variantA.serverLandingViews} server</td>
              <td id="fl-va-scroll">${t.variants.variantA.scroll50} (${fmtRate(t.variants.variantA.scroll50RatePct)}) · ${t.variants.variantA.scroll25} at 25%</td>
            </tr>
            <tr>
              <th scope="row">${e(t.variants.variantB.label)}</th>
              <td id="fl-vb-imp">${t.variants.variantB.impressions}</td>
              <td id="fl-vb-clicks">${t.variants.variantB.clicks} (${fmtCtr(t.variants.variantB.ctrPct)})</td>
              <td id="fl-vb-views">${t.variants.variantB.landingViews} JS · ${t.variants.variantB.serverLandingViews} server</td>
              <td id="fl-vb-scroll">${t.variants.variantB.scroll50} (${fmtRate(t.variants.variantB.scroll50RatePct)}) · ${t.variants.variantB.scroll25} at 25%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="bayes-banner">
        <strong>Bayesian audits (CTR &amp; &gt;50% scroll — cumulative tracker snapshot)</strong>
        <p id="fl-bayes-ctr">${e(t.bayesianCtrAudit.verdict)}</p>
        <p id="fl-bayes-verdict">${e(t.bayesianScrollAudit.verdict)}</p>
        <p class="fine"><strong>Snapshot note:</strong> Cumulative tracker counts above include post-flight residual UTM arrivals (e.g., 563 server / 273 JS landings, 4.6% vs 6.7% on JS landings) and therefore differ slightly in denominator and posterior from the frozen 2026-12-03 verdict snapshot above (542 server arrivals, 3.8% vs 6.3%, 18.8% posterior). Neither overwrites the other. Spend settled at A$100.38 (+0.38% Google Ads auction overdelivery past the A$100 cap).</p>
        <details class="agent-box">
          <summary>Telemetry &amp; statistical methodology</summary>
          <p id="fl-funnel-health" class="fine"><strong>Funnel telemetry check (${e(t.funnelHealth.status)}):</strong> ${e(t.funnelHealth.message)}</p>
          <p class="fine">Prior: Beta(1,1) uniform prior over first-party zero-PII Firestore UTM telemetry paired with cached <code>google-ads-mcp</code> snapshots. Live JSON: <a href="/api/experiments/field-lab/live">/api/experiments/field-lab/live</a>.</p>
        </details>
      </div>
    </div>

    <div class="next-roadmap">
      <h3>${t.stage === "completed" || t.stage === "paused-at-cap" ? "Completed flight timeline (archived)" : "What happens next"}</h3>
      <ol class="next-chain">
        ${t.nextMilestones.map((m) => `<li>
          <span class="next-step">${e(m.step)} · ${e(m.window)}</span>
          <strong>${e(m.title)}</strong>
          <p class="quiet">${e(m.detail)}</p>
        </li>`).join("")}
      </ol>
    </div>
  </section>`;
}

function publishedVerdictsSection(base: string): string {
  if (!publishedVerdicts.length) return "";
  return `<section id="verdicts">
    <div class="section-top">
      <div><h2>Published field verdicts.</h2></div>
      <p class="quiet">Auto-published when a flight completes or hits its A$${SPEND_GUARDRAILS.autoPauseAtSpendAud} cap. Generated synthesis from verified GAQL + Firestore telemetry (not Jack Smyth speaking).</p>
    </div>
    ${publishedVerdicts.map((v) => {
      const vid = PUBLISHED_VERDICT_VIDEOS[v.cycleId];
      const videoJsonLd = vid
        ? `<script type="application/ld+json">${JSON.stringify({
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: vid.title,
            description: vid.description,
            thumbnailUrl: [`${base}${vid.posterPath}`],
            uploadDate: vid.uploadDate,
            duration: vid.duration,
            contentUrl: vid.watchUrl,
            embedUrl: vid.embedUrl,
            transcript: vid.transcript,
            publisher: { "@type": "Person", name: "Jack Smyth", url: base },
            hasPart: vid.chapters.map((ch) => ({
              "@type": "Clip",
              name: ch.name,
              startOffset: ch.startOffset,
              endOffset: ch.endOffset,
              url: `${vid.watchUrl}?t=${ch.startOffset}`,
            })),
          }).replace(/</g, "\\u003c")}</script>`
        : "";
      const videoBlock = vid
        ? `<figure class="verdict-video">
        <div class="yt-facade">
          <img src="${e(vid.posterPath)}" width="1920" height="1080" loading="lazy" alt="${e(vid.title)} — video poster showing +29.4% relative CTR for Variant A and directional scroll depth twist">
          <button type="button" class="yt-play" data-yt-embed="${e(vid.embedUrl)}?autoplay=1&amp;rel=0" data-yt-title="${e(vid.title)}">▶ Play verdict film (${e(vid.durationLabel)})</button>
        </div>
        <figcaption>
          <span>Published on YouTube · ${e(vid.durationLabel)} · privacy-enhanced embed</span>
          <a href="${e(vid.watchUrl)}" rel="noopener">Watch on YouTube →</a>
        </figcaption>
      </figure>
      ${videoJsonLd}`
        : "";
      const cycle01CreativesArchive = v.cycleId === "cycle-2026-11"
        ? `<details class="agent-box">
        <summary>Cycle 01 matched A/B ad cards (archived evidence)</summary>
        <div class="split">
          <figure class="surface creative-card">
            <img src="/lab/cycle-2026-11/variant-a.jpg" alt="Cycle 01 Variant A Demand Gen ad card: 89% of B2B AI citations skip vendor sites. Independent 2026 Channel Benchmark." width="1376" height="768" loading="lazy" decoding="async">
            <figcaption><strong>Variant A · Independent Benchmark</strong><br><span class="quiet">2.20% CTR (+29.4% lift) · 3.8% &gt;50% scroll depth.</span></figcaption>
          </figure>
          <figure class="surface creative-card">
            <img src="/lab/cycle-2026-11/variant-b.jpg" alt="Cycle 01 Variant B Demand Gen ad card: How B2B marketing leaders grow pipeline smarter. Brand Growth Case Study." width="1376" height="768" loading="lazy" decoding="async">
            <figcaption><strong>Variant B · Brand Case Study (Control)</strong><br><span class="quiet">1.70% CTR · 6.3% &gt;50% scroll depth.</span></figcaption>
          </figure>
        </div>
      </details>`
        : "";
      return `<article class="surface" data-verdict-cycle="${e(v.cycleId)}">
      <div class="gb-meta">
        <span>${e(v.month)} · ${e(v.cycleId)}</span>
        <span>Verdict: ${e(v.verdictStatus)}</span>
        ${v.eicGate ? `<span>EIC gate: ${e(v.eicGate.verdict)}</span>` : ""}
        <span>A$${v.metrics.spendAud.toFixed(2)} spent · ${v.metrics.totalImpressions.toLocaleString()} imp · ${v.metrics.totalClicks.toLocaleString()} clicks</span>
        <span><a href="/experiments/field-lab/verdicts/${e(v.cycleId)}.md">Read full Markdown essay →</a></span>
      </div>
      <h3>${e(v.headline)}</h3>
      <p>${e(v.executiveSummary)}</p>
      ${videoBlock}
      <ul>${v.cmoTakeaways.map((t) => `<li>${e(t)}</li>`).join("")}</ul>
      ${cycle01CreativesArchive}
      <details class="agent-box">
        <summary>Verdict-first YouTube script &amp; LinkedIn draft (${e(v.youtubeScript.durationTarget)})</summary>
        <p class="quiet"><strong>YouTube title:</strong> ${e(v.youtubeScript.title)}</p>
        <pre tabindex="0"><code>${e(v.youtubeScript.scriptMarkdown)}</code></pre>
        <p class="quiet"><strong>LinkedIn draft:</strong></p>
        <pre tabindex="0"><code>${e(v.linkedinPost)}</code></pre>
        <p class="quiet"><strong>Limitations:</strong> ${v.limitations.map((l) => e(l)).join(" · ")}</p>
      </details>
    </article>`;
    }).join("\n")}
  </section>`;
}

function renderCreativesSection(c: LabCycle): string {
  const leader = [...c.pitches].sort((a, b) => b.judge.total - a.judge.total)[0];
  if (c.id === "cycle-2026-12") {
    const varA = leader.variants[0];
    const varB = leader.variants[1];
    return `<section id="creatives">
    <div class="section-top">
      <div><h2>Cycle 02 creatives: Human Screen Craft vs. Generative-AI Studio Polish.</h2></div>
      <p class="quiet">${e(leader.team)} (${leader.judge.total}/100) tests whether visibly human 9:16 screen craft beats a polished <code>gemini-omni-1.2-flash</code> studio spot on both Demand Gen CTR and &gt;50% on-site scroll depth.</p>
    </div>
    <div class="split">
      <article class="surface creative-card creative-stage">
        <div class="gb-meta">
          <span>Variant A · Treatment</span>
          <span>9:16 Human Screen-Recording + PiP</span>
          <span>Staging: Human recording required</span>
        </div>
        <h3>${e(varA?.label || "Variant A (Human-Crafted Raw Screen-Recording)")}</h3>
        <p>${e(varA?.hook || "")}</p>
        <p class="quiet"><strong>Format:</strong> ${e(varA?.format || "")}</p>
        <p class="notice"><strong>External prerequisite (strictly human):</strong> Variant A is never AI-generated. Launch waits on Jack’s raw 22s 9:16 desktop screen-recording with webcam PiP and YouTube upload before Google Ads flight activation.</p>
      </article>
      <figure class="surface creative-card">
        <video class="creative-video" controls preload="metadata" playsinline poster="/lab/cycle-2026-12/variant-b.jpg" width="720" height="1280">
          <source src="/lab/cycle-2026-12/variant-b.mp4" type="video/mp4">
        </video>
        <figcaption>
          <strong>${e(varB?.label || "Variant B · Generative-AI Studio Spot Control")}</strong><br>
          <span class="quiet">22s 9:16 studio control generated via <code>gemini-omni-1.2-flash</code>. CTA: ${e(varB?.cta || "Explore the live lab results on jacksmyth.fyi")}.</span>
        </figcaption>
      </figure>
    </div>
  </section>`;
  }
  return `<section id="creatives">
    <div class="section-top">
      <div><h2>Matched A/B ad creatives isolating copy alone.</h2></div>
      <p class="quiet">Identical visual palette, layout, and typography, isolating copy framing alone so A$100 AUD measures message truth rather than design noise.</p>
    </div>
    <div class="split">
      <figure class="surface creative-card">
        <img src="/lab/cycle-2026-11/variant-a.jpg" alt="Variant A Demand Gen ad card: 89% of B2B AI citations skip vendor sites. Independent 2026 Channel Benchmark." width="1376" height="768" loading="lazy" decoding="async">
        <figcaption><strong>Variant A · Verdict-First Independent Benchmark</strong><br><span class="quiet">Tests whether leading with a falsifiable third-party statistic lifts upper-funnel CTR.</span></figcaption>
      </figure>
      <figure class="surface creative-card">
        <img src="/lab/cycle-2026-11/variant-b.jpg" alt="Variant B Demand Gen ad card: How B2B marketing leaders grow pipeline smarter. Brand Growth Case Study." width="1376" height="768" loading="lazy" decoding="async">
        <figcaption><strong>Variant B · Generic Brand Case Study (Control)</strong><br><span class="quiet">Matched charcoal-and-lemon editorial design with conventional B2B case-study framing.</span></figcaption>
      </figure>
    </div>
  </section>`;
}

function fieldLabInlineStyles(nonce?: string): string {
  return `<style nonce="${e(nonce || "")}">
.lab-loop{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:24px 0 28px;padding:14px 16px;border:1px solid var(--line);border-top:3px solid var(--fg);background:var(--plate);border-radius:2px}
.lab-loop-step{min-width:0;display:flex;flex-direction:column;gap:2px}
.lab-loop-num{font:700 11px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--vermilion)}
.lab-loop-label{font:700 var(--text-sm) var(--sans);color:var(--fg)}
.lab-loop-note{font-size:12px;color:var(--muted);line-height:1.4}
.lab-bench-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin:18px 0 28px}
.lab-card{min-width:0;padding:20px 22px;border:1px solid var(--line);border-radius:2px;background:var(--plate);display:flex;flex-direction:column;gap:10px}
.lab-card-flagship{border-color:var(--fg);border-left:4px solid var(--vermilion)}
.lab-card-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px}
.lab-id{font:600 11px var(--mono);letter-spacing:.04em;color:var(--muted)}
.lab-status{font:700 11px var(--mono);letter-spacing:.06em;text-transform:uppercase;padding:3px 8px;border:1px solid var(--fg);border-radius:2px;color:var(--fg);background:var(--paper)}
.lab-status-complete{border-color:var(--cobalt);color:var(--cobalt)}
.lab-status-prereg{border-color:var(--vermilion);color:var(--vermilion)}
.lab-card h3{margin:0;font-size:18px;line-height:1.3;color:var(--fg)}
.lab-card p{margin:0;font-size:var(--text-sm);line-height:1.58;color:var(--body-ink)}
.lab-dl{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin:6px 0 0;padding-top:10px;border-top:1px solid var(--line);font-size:13px;line-height:1.5}
.lab-dl dt{font:700 11px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.lab-dl dd{margin:0;color:var(--body-ink);overflow-wrap:anywhere}
.lab-flagship-box{margin:20px 0 32px;padding:24px 26px;border:1px solid var(--fg);border-top:4px solid var(--vermilion);background:var(--plate);border-radius:2px}
.lab-flagship-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:16px}
.lab-flagship-col{min-width:0;padding:14px 16px;border:1px solid var(--line);background:var(--paper);border-radius:2px}
.lab-flagship-col h3{margin:0 0 8px;font:700 12px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--fg)}
.lab-flagship-col p,.lab-flagship-col li{font-size:13px;line-height:1.55;color:var(--body-ink)}
.lab-flagship-col ul{margin:0;padding-left:18px}
.lab-eval-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:16px 0 24px}
.lab-eval-card{min-width:0;padding:18px 20px;border:1px solid var(--line);border-radius:2px;background:var(--plate)}
.lab-eval-reject{border-left:4px solid var(--vermilion)}
.lab-eval-pass{border-left:4px solid var(--cobalt)}
.lab-audit-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:16px 0 24px}
.lab-audit-box{min-width:0;padding:18px 20px;border:1px solid var(--line);background:var(--paper);border-radius:2px}
.lab-audit-box h3{margin:0 0 10px;font:700 12px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--fg)}
.lab-audit-box ul{margin:0;padding-left:18px;font-size:13px;line-height:1.55;color:var(--body-ink)}
.lab-audit-box li+li{margin-top:6px}
.lab-template-pre{margin:10px 0 0;padding:14px;border:1px solid var(--line);background:var(--paper);font:400 12px/1.5 var(--mono);color:var(--fg);white-space:pre-wrap;overflow-wrap:anywhere;border-radius:2px}
.lab-divider{margin:40px 0 24px;padding-top:24px;border-top:2px solid var(--fg)}
.fl-proof-callout{margin:20px 0 28px;padding:22px 24px;border:1px solid var(--fg);border-left:4px solid var(--vermilion-plate);border-radius:2px;background:var(--plate)}
.fl-proof-callout h2{font-size:var(--text-body);font-weight:700;margin:0 0 8px;color:var(--fg)}
.fl-proof-callout p{margin:0 0 12px;color:var(--body-ink);font-size:var(--text-body);line-height:1.6}
.fl-proof-callout p strong{color:var(--fg)}
.fl-proof-links{display:flex;flex-wrap:wrap;gap:14px;font:600 var(--text-sm) var(--mono)}
.fl-proof-links a{color:var(--fg);text-decoration:none;border-bottom:1px solid var(--line);padding-bottom:2px}
.fl-proof-links a:hover{border-bottom-color:var(--vermilion)}
.creative-video{width:100%;max-height:460px;height:auto;border-radius:2px;display:block;margin-bottom:14px;border:1px solid var(--fg);background:#161513;object-fit:contain}
.creative-stage h3{margin:10px 0}
@media (max-width: 760px){
  .lab-loop{grid-template-columns:1fr;gap:10px}
  .lab-bench-grid,.lab-flagship-grid,.lab-eval-grid,.lab-audit-grid{grid-template-columns:1fr}
  .lab-flagship-box,.lab-card{padding:16px}
}
</style>`;
}

function statusBadgeClass(status: LabExperimentRecord["status"]): string {
  if (status === "complete") return "lab-status lab-status-complete";
  if (status === "pre-registered" || status === "running") return "lab-status lab-status-prereg";
  return "lab-status";
}

function humanStatusLabel(exp: LabExperimentRecord): string {
  if (exp.status === "complete") return "Complete · Mixed result";
  if (exp.status === "pre-registered") return "Pre-registered · Not yet run";
  if (exp.status === "proposed") return "Proposed · Not yet run";
  return exp.status;
}

function renderExperimentCard(exp: LabExperimentRecord): string {
  const resultSummary =
    exp.results.epistemic_status === "OBSERVED" && exp.results.observed
      ? exp.results.observed
      : exp.results.uncertainty;
  const lensLabels = exp.lenses.map((l) => l.charAt(0).toUpperCase() + l.slice(1)).join(" · ");
  return `<article class="lab-card${exp.flagship ? " lab-card-flagship" : ""}" id="${e(exp.id)}">
    <div class="lab-card-top">
      <span class="lab-id">${e(lensLabels)}</span>
      <span class="${statusBadgeClass(exp.status)}">${e(humanStatusLabel(exp))}</span>
    </div>
    <h3>${e(exp.question)}</h3>
    <p>${e(exp.why_it_matters_for_marketers)}</p>
    <dl class="lab-dl">
      <div><dt>Where it stands</dt><dd>${e(resultSummary)}</dd></div>
      <div><dt>What would prove it wrong</dt><dd>${e(exp.failure_criterion)}</dd></div>
    </dl>
    <details class="agent-box">
      <summary>Protocol details (${e(exp.id)} · v${e(exp.version)}): method, comparator &amp; boundaries</summary>
      <dl class="lab-dl">
        <div><dt>Why proposed</dt><dd>${e(exp.why_proposed)}</dd></div>
        <div><dt>Hypothesis</dt><dd>${e(exp.hypothesis)}</dd></div>
        <div><dt>Competing hypothesis</dt><dd>${e(exp.competing_hypothesis)}</dd></div>
        <div><dt>Intervention &amp; comparator</dt><dd>${e(exp.intervention)} Comparator: ${e(exp.comparator)}</dd></div>
        <div><dt>Primary metric</dt><dd>${e(exp.primary_metric)}</dd></div>
        <div><dt>Materials &amp; conditions</dt><dd>${e(exp.population_and_materials)} ${e(exp.conditions)}</dd></div>
        <div><dt>Human editorial criterion</dt><dd>${e(exp.human_editorial_criterion)}</dd></div>
        <div><dt>Cost &amp; permission boundary</dt><dd>${e(exp.cost_and_permission_boundary)}</dd></div>
        <div><dt>Limitations</dt><dd>${exp.limitations.map((l) => e(l)).join(" · ")}</dd></div>
        <div><dt>What would change our mind</dt><dd>${e(exp.what_would_change_our_mind)}</dd></div>
        <div><dt>Next question</dt><dd>${e(exp.next_question)}</dd></div>
      </dl>
    </details>
  </article>`;
}

function renderLivingLabBench(): string {
  const flagship = LAB_EXPERIMENTS.find((x) => x.flagship) ?? LAB_EXPERIMENTS[0];
  const frontier = LAB_EXPERIMENTS.filter((x) => x.family === "frontier-protocol");
  const paidArchive = LAB_EXPERIMENTS.filter((x) => x.family === "paid-media-trial");
  const nextAfterCycle01 = deriveNextProposal("exp-paid-cycle-01");

  const replicationTemplate = [
    "RESEARCH QUESTION OR REPLICATION PROPOSAL (for Jack Smyth editorial review)",
    "Lens (compression / selection / expansion / translation):",
    "Question:",
    "Hypothesis:",
    "Competing hypothesis (what would prove it wrong):",
    "Single-variable intervention & matched comparator:",
    "Primary metric & failure criterion:",
    "Public / consented materials (do NOT include confidential client data or PII):",
    "Attribution preference (named with consent / anonymous):",
  ].join("\n");

  return `
  <section id="research-loop" aria-label="Living Lab research loop">
    <div class="lab-loop">
      <div class="lab-loop-step"><span class="lab-loop-num">01</span><span class="lab-loop-label">Question</span><span class="lab-loop-note">Named before any test or spend</span></div>
      <div class="lab-loop-step"><span class="lab-loop-num">02</span><span class="lab-loop-label">Pre-registered Test</span><span class="lab-loop-note">Single variable, matched comparator</span></div>
      <div class="lab-loop-step"><span class="lab-loop-num">03</span><span class="lab-loop-label">Evidence &amp; Nulls</span><span class="lab-loop-note">Observed separated from interpretation</span></div>
      <div class="lab-loop-step"><span class="lab-loop-num">04</span><span class="lab-loop-label">Reflection</span><span class="lab-loop-note">Changes of mind logged transparently</span></div>
      <div class="lab-loop-step"><span class="lab-loop-num">05</span><span class="lab-loop-label">Next Proposal</span><span class="lab-loop-note">Proposal-only; human approves</span></div>
    </div>
  </section>

  <section id="frontier-questions">
    <div class="section-top">
      <div><h2>Four open questions worth testing.</h2></div>
      <p class="quiet">Each question starts with why it matters to marketers, what would prove it wrong, and where the evidence actually stands—none of the four frontier tests have been run externally yet. Full specifications: <a href="/experiments/field-lab/protocol.md">Protocol Markdown</a> · <a href="/api/experiments/field-lab/protocol">JSON</a> · <a href="/research">Evidence catalogue</a>.</p>
    </div>
    <div class="lab-bench-grid">
      ${frontier.map(renderExperimentCard).join("\n")}
    </div>
  </section>

  <section id="flagship-protocol" class="lab-flagship-box" aria-label="Flagship self-study protocol">
    <div class="lab-card-top">
      <span class="lab-id">Flagship self-study · Pre-launch baseline archived</span>
      <span class="lab-status lab-status-prereg">Pre-registered · Not yet run</span>
    </div>
    <h2>${e(flagship.question)}</h2>
    <p class="quiet">Before recommending how brands should adapt for AI discovery, we are testing the trade-off on this site first. We archived a timestamped pre-launch baseline of live production before deployment and froze a 12-question held-out rubric. Retrospective snapshot comparisons check comprehension only—they cannot prove causality across a bundled launch. Unassisted external discovery is a separate prospective test after launch.</p>
    <div class="lab-flagship-grid">
      <div class="lab-flagship-col">
        <h3>How we test it</h3>
        <ul>
          <li><strong>One change at a time:</strong> ${e(flagship.intervention)}</li>
          <li><strong>Fair comparison:</strong> ${e(flagship.comparator)}</li>
          <li><strong>Locked evaluation set:</strong> ${e(flagship.population_and_materials)}</li>
          <li><strong>Repeated runs:</strong> ${e(flagship.sample_and_replications)}</li>
        </ul>
      </div>
      <div class="lab-flagship-col">
        <h3>Guardrails &amp; honest current state</h3>
        <ul>
          <li><strong>Three separate scores:</strong> Fidelity, Generativity, and external Discovery (never collapsed into clicks).</li>
          <li><strong>Hard failure rule:</strong> ${e(flagship.failure_criterion)}</li>
          <li><strong>Human editorial gate:</strong> ${e(flagship.human_editorial_criterion)}</li>
          <li><strong>Current state:</strong> ${e(flagship.results.uncertainty)}</li>
        </ul>
      </div>
    </div>
  </section>

  <section id="learning-loops">
    <div class="section-top">
      <div><h2>How the lab learns—without auto-rewriting itself.</h2></div>
      <p class="quiet">Automated merging is disabled for every tier. Every reflection or candidate change stays proposal-only until Jack Smyth reviews and approves it.</p>
    </div>

    <div class="lab-eval-grid">
      ${EXPERIENTIAL_EVAL_FIXTURES.map((d) => {
        const isReject = d.decision !== "recommend_for_human_review";
        const badge = isReject ? "Rejected by guardrails" : "Recommended for human review";
        return `<article class="lab-eval-card ${isReject ? "lab-eval-reject" : "lab-eval-pass"}">
          <div class="lab-card-top">
            <span class="lab-id">Simulated guardrail walkthrough · ${e(d.run_mode)}</span>
            <span class="lab-status">${e(badge)}</span>
          </div>
          <h3>${e(d.single_variable_change)}</h3>
          <p class="quiet">${e(d.summary)}</p>
          <p class="quiet"><strong>Synthetic walkthrough deltas (not empirical findings):</strong> Fidelity ${d.deltas.fidelity_delta >= 0 ? "+" : ""}${d.deltas.fidelity_delta} · Generativity ${d.deltas.generativity_delta >= 0 ? "+" : ""}${d.deltas.generativity_delta} · Discovery ${d.deltas.discovery_delta >= 0 ? "+" : ""}${d.deltas.discovery_delta}. Never auto-applied.</p>
        </article>`;
      }).join("\n")}
    </div>

    ${nextAfterCycle01 ? `<article class="surface">
      <div class="lab-card-top">
        <span class="lab-id">Structured editorial prompt · Not autonomous scientific discovery</span>
        <span class="lab-status">Proposal only · Human approval required</span>
      </div>
      <h3>Follow-on question queued from Cycle 01’s mixed result</h3>
      <p>${e(nextAfterCycle01.proposed_question)}</p>
      <p class="quiet">Assembled deterministically from Cycle 01’s recorded trade-off (+29.4% CTR vs. 3.8% vs. 6.3% reading depth) and linked counterarguments as a starting prompt for Jack’s review—not an autonomous conclusion.</p>
    </article>` : ""}

    <div class="lab-audit-grid">
      <div class="lab-audit-box">
        <h3>What runs today (verified ${e(TELEMETRY_AND_AUTOMATION_AUDIT.audited_at)})</h3>
        <ul>
          ${TELEMETRY_AND_AUTOMATION_AUDIT.what_runs_today.map((item) => `<li>${e(item)}</li>`).join("")}
        </ul>
      </div>
      <div class="lab-audit-box">
        <h3>Not measured yet &amp; governance status</h3>
        <ul>
          ${TELEMETRY_AND_AUTOMATION_AUDIT.what_is_not_measured_yet.map((item) => `<li><strong>Not measured:</strong> ${e(item)}</li>`).join("")}
          ${TELEMETRY_AND_AUTOMATION_AUDIT.governance_gaps_flagged.map((item) => `<li><strong>Governance:</strong> ${e(item)}</li>`).join("")}
        </ul>
      </div>
    </div>
  </section>

  <section id="contribute">
    <div class="section-top">
      <div><h2>Contribute a question or replication.</h2></div>
      <p class="quiet">Not a forum or social feed. Fellow travellers—CMOs, researchers, or their agents—can propose a falsifiable question or replication method. Nothing auto-publishes or triggers spend; Jack reviews every submission privately.</p>
    </div>
    <form id="fieldlab-question-form" class="surface">
      <label class="field" for="fieldlab-question">Research question, hypothesis, or replication idea (15–500 characters)</label>
      <textarea id="fieldlab-question" minlength="15" maxlength="500" required placeholder="e.g. Does masking brand names in 15-second vertical product demos reduce model positioning accuracy compared with text descriptions?"></textarea>
      <label class="field" for="fieldlab-submitter">Optional name, role, or handle (only published if approved with your consent)</label>
      <input id="fieldlab-submitter" type="text" maxlength="80" placeholder="e.g. Strategy Director, Retail · or Anonymous">
      <p class="quiet"><strong>Privacy &amp; moderation notice:</strong> Do not submit confidential client data, personal details, or private URLs. Submissions are rate-limited, sanitised, stored privately for moderation, and never auto-published or converted into paid spend.</p>
      <div class="actions">
        <button type="submit" id="fieldlab-submit-btn">Submit for editorial review →</button>
        <span class="quiet">No login required · Zero auto-publish.</span>
      </div>
      <div id="fieldlab-question-status" role="status" aria-live="polite"></div>
    </form>
    <details class="agent-box">
      <summary>Copyable structured replication template (for offline notes or your own agent)</summary>
      <pre class="lab-template-pre" tabindex="0"><code>${e(replicationTemplate)}</code></pre>
    </details>
  </section>

  <section id="paid-trials-archive" class="lab-divider">
    <div class="section-top">
      <div><h2>One instrument among several: A$100 paid media trials.</h2></div>
      <p class="quiet">Modelled on frontier AI labs making researchers pitch for compute, these bounded A$100 Google Ads trials are one empirical instrument inside the Living Lab—not its whole identity. Cycle 01 completed with a mixed trade-off; Cycle 02 is staged awaiting human recording.</p>
    </div>
    <div class="lab-bench-grid">
      ${paidArchive.map(renderExperimentCard).join("\n")}
    </div>
  </section>`;
}

function wetLabBody(base: string, nonce?: string) {
  const c = activeCycle;
  const leader = [...c.pitches].sort((a, b) => b.judge.total - a.judge.total)[0];
  const cycleLabel = formatCycleLabel(c.id);
  return `${fieldLabInlineStyles(nonce)}<div class="experiment" data-experiment="field-lab" data-agent-spec="PROTOCOL: /api/experiments/field-lab/protocol · PROTOCOL_MD: /experiments/field-lab/protocol.md · MCP: /experiments/field-lab/mcp · API: /api/experiments/field-lab/cycle · LIVE: /api/experiments/field-lab/live · VERDICTS: /api/experiments/field-lab/verdicts · MODELS: gemini-4-hydrogen + gemini-decision-1 + gemini-omni-1.2-flash · CAP: A$100 AUD">
  <div class="crumb"><a href="/">Jack Smyth</a><span>/</span><a href="/research">Research</a><span>/</span><span>Living Lab</span></div>
  <h1>What are we trying to find out?</h1>
  <p class="deck">The Living Lab is the working research bench for <em>How machines see brands</em>. Questions become pre-registered tests; nulls and trade-offs sit beside wins; every reflection stays proposal-only until a human editor approves it. Bounded A$100 paid media trials—where three AI teams pitch for compute applied to real media spend—sit below as one instrument among several.</p>

  <div class="fl-jump-nav" role="navigation" aria-label="Living Lab sections">
    <a href="#frontier-questions">Frontier Questions</a>
    <a href="#flagship-protocol">Flagship Self-Study</a>
    <a href="#learning-loops">Learning Loops</a>
    <a href="#contribute">Contribute</a>
    <a href="#cycle-02-proof">Paid Trials</a>
    <a href="#under-the-hood">Under the Hood</a>
  </div>

  ${renderLivingLabBench()}

  <aside class="fl-proof-callout" id="cycle-02-proof" aria-label="Cycle 02 raw test notes and Cycle 01 proof">
    <h2>${e(cycleLabel)} (Paid Trial Instrument) · ${e(leader.team)} leads (${leader.judge.total}/100) · ${e(c.month)}</h2>
    <p><strong>Cycle 01 result (mixed):</strong> third-party benchmark copy lifted CTR by <strong>+29.4%</strong> (A$100.38 settled spend) but lost on-site scroll depth (3.8% vs. 6.3% on the frozen 2026-12-03 snapshot; 4.6% vs. 6.7% on cumulative JS landings). <strong>${e(cycleLabel)} tests</strong> whether visibly human 9:16 screen craft beats a <code>gemini-omni-1.2-flash</code> studio control on both CTR (≥80% bar) and &gt;50% scroll depth.</p>
    <div class="fl-proof-links">
      <a href="#creatives">Watch ${e(cycleLabel)} creatives →</a>
      <a href="#pitches">Inspect &amp; vote on pitches →</a>
      <a href="#verdicts">Cycle 01 verdict film &amp; essay →</a>
      <a href="#live-tracker">Cumulative telemetry table →</a>
      <a href="#under-the-hood">Under the hood →</a>
    </div>
  </aside>

  ${renderCreativesSection(c)}

  <details class="fl-drawer" id="drawer-pitches">
    <summary>Cycle 02 competing agent pitches, Judge scorecards &amp; advisory voting (3 pitches)</summary>
    <section id="pitches">
      <div class="section-top">
        <div><h2>Three competing agent pitches (Cycle 02 paid trial).</h2></div>
        <p class="quiet">Scored by the Judge Agent on CMO actionability, statistical feasibility at A$100, and policy safety. Votes below are advisory signals of CMO interest—they do not directly allocate funds or trigger live spend.</p>
      </div>
      <div id="fieldlab-vote-status" role="status" aria-live="polite"></div>
      <div class="fieldlab-grid">
        ${c.pitches.map(pitchCard).join("\n")}
      </div>
    </section>
  </details>

  <details class="fl-drawer" id="drawer-verdicts">
    <summary>Cycle 01 published verdict film, frozen snapshot (2026-12-03) &amp; scripts</summary>
    ${publishedVerdictsSection(base)}
  </details>

  <details class="fl-drawer" id="drawer-live-tracker">
    <summary>Cycle 01 cumulative tracker &amp; live UTM telemetry</summary>
    ${liveCampaignTrackerSection()}
  </details>

  <details class="fl-drawer" id="drawer-under-the-hood">
    <summary>Under the hood: models, 100-point rubric, spend breaker &amp; Bayesian audit</summary>
    ${glassBoxSchematic(c)}
  </details>

  <details class="fl-drawer">
    <summary>Legacy paid-trial brief &amp; ASCII swarm replay</summary>
    <section id="brief">
      <div class="section-top">
        <div><h2>Active cycle brief (${e(c.month)}).</h2></div>
        <span class="quiet">${e(c.id)} · ${e(c.status)}</span>
      </div>
      <div class="surface">
        <h3>${e(c.researchQuestion)}</h3>
        <p class="quiet">${e(c.context)}</p>
        <div class="gb-meta">
          <span>Scout · ${e(c.scoutSource)}</span>
          <span>Hard Cap · A$${SPEND_GUARDRAILS.hardCapMonthlyAud}/mo</span>
          <span>Alert / Pause Sync · A$${SPEND_GUARDRAILS.autoPauseAtSpendAud}</span>
          <span>Stats · Bayesian Beta-Binomial</span>
        </div>
      </div>
    </section>

    ${swarmTheatre(c)}
  </details>

  <details class="fl-drawer" id="guardrails">
    <summary>Spend guardrails, Bayesian methodology &amp; Living Lab MCP</summary>
    <section class="method">
      <h2>Google-native stack &amp; spend guardrails.</h2>
      <p><strong>Why A$100 works:</strong> At A$100/month, down-funnel purchase conversions have too little sample size. The Judge Agent rejects low-volume CPA tests and restricts v1 experiments to high-volume upper/mid-funnel signals (impressions, 3-second hold, CTR, on-site micro-conversions), reported with Bayesian probability of superiority rather than overclaimed p-values.</p>
      <p><strong>Google Ads MCP + Guarded Execution (v1):</strong> Agents use Google's official <code>googleads/google-ads-mcp</code> for GAQL performance queries and dry-run asset creation (Propose &amp; Confirm). Google Ads campaign budgets are capped at <code>A$100/mo</code> (<code>A$10/day</code>) with a synced <code>A$95</code> pause/alert threshold monitored in code (Google Ads auction overdelivery and sync lag can settle ~1% over cap, e.g. <code>A$100.38</code> on Cycle 01).</p>
      <p><strong>YouTube-in-AI Flywheel:</strong> Every completed cycle auto-generates a verdict-first YouTube video brief (<code>${e(c.youtubeVideoBrief.title)}</code>) so the empirical findings feed directly back into multimodal AI citations.</p>
      <p class="quiet">Dedicated Living Lab MCP endpoint (separate from the read-only identity MCP): <code>/experiments/field-lab/mcp</code> · <a href="/experiments/field-lab/protocol.md">Research protocol (Markdown)</a> · <a href="/api/experiments/field-lab/protocol">Protocol JSON</a> · <a href="/experiments/field-lab.md">Legacy guide</a> · <a href="/api/experiments/field-lab/cycle">Live cycle JSON</a>.</p>
    </section>
  </details>

  <div class="next">
    <div><a href="/research">Read the evidence catalogue →</a></div>
    <div><a href="/experiments/leaderbored">Try Leaderbored →</a></div>
  </div>
</div>`;
}

function buildWetLabMcpServer() {
  const server = new McpServer(
    { name: "jack-smyth-field-lab", version: "0.2.0" },
    {
      instructions: "Agentic Field Lab MCP. Modelled on frontier AI research teams pitching for compute—here competing for an A$100 AUD monthly Google Ads media grant. Read the active grant cycle, inspect hard-coded spend guardrails, submit CMO research questions, or cast an explicitly approved vote.",
    },
  );

  server.registerTool(
    "field_lab_get_cycle",
    {
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      title: "Get active Agentic Field Lab grant cycle",
      description: "Returns the current monthly CMO research question, the 3 competing agent pitches, Judge scorecards, live vote tallies, and YouTube video brief.",
      inputSchema: {},
    },
    async () => ({
      content: [{ type: "text" as const, text: JSON.stringify(getWetLabState(), null, 2) }],
    }),
  );

  server.registerTool(
    "field_lab_get_guardrails",
    {
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      title: "Get spend and statistical guardrails",
      description: "Returns the hard-coded A$100 AUD monthly media-grant cap, Bayesian statistical policy, and Google Ads MCP integration boundaries.",
      inputSchema: {},
    },
    async () => ({
      content: [{ type: "text" as const, text: JSON.stringify(SPEND_GUARDRAILS, null, 2) }],
    }),
  );

  server.registerTool(
    "field_lab_get_verdicts",
    {
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      title: "Get published post-flight verdicts & thought leadership",
      description: "Returns all auto-published Field Lab post-flight verdicts, Bayesian CTR & scroll audits, CMO essays, verdict-first YouTube scripts, and LinkedIn drafts (generated synthesis; not Jack Smyth speaking).",
      inputSchema: {},
    },
    async () => ({
      content: [{ type: "text" as const, text: JSON.stringify({ count: publishedVerdicts.length, verdicts: publishedVerdicts.map(enrichVerdictWithVideo) }, null, 2) }],
    }),
  );

  server.registerTool(
    "field_lab_cast_vote",
    {
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
      title: "Cast a vote for a Field Lab pitch",
      description: "Casts one vote for a competing agent pitch in the active Agentic Field Lab cycle. Requires explicit approved=true attestation.",
      inputSchema: {
        pitchId: z.string().min(3).max(60),
        approved: z.literal(true).describe("Must be true to confirm intentional vote."),
      },
    },
    async ({ pitchId }) => {
      const pitch = activeCycle.pitches.find((p) => p.id === pitchId);
      if (!pitch) {
        return { isError: true, content: [{ type: "text" as const, text: `Unknown pitchId "${pitchId}". Call field_lab_get_cycle for valid ids.` }] };
      }
      pitch.votes += 1;
      void saveWetLabSnapshot("active-cycle", activeCycle).catch(() => {});
      return {
        content: [{ type: "text" as const, text: JSON.stringify({ ok: true, pitchId: pitch.id, team: pitch.team, votes: pitch.votes }, null, 2) }],
      };
    },
  );

  server.registerTool(
    "field_lab_submit_question",
    {
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
      title: "Submit a CMO research question for next month",
      description: "Submits a marketing research question to the Scout Agent queue for future A$100 AUD media-grant cycles.",
      inputSchema: {
        question: z.string().min(15).max(500),
        submittedBy: z.string().max(80).optional(),
      },
    },
    async ({ question, submittedBy }) => {
      const entry: LabQuestionSubmission = {
        id: `q-${Date.now()}`,
        question: question.trim(),
        submittedBy: (submittedBy || "External Agent").trim() || "External Agent",
        submittedAt: new Date().toISOString(),
      };
      submittedQuestions.push(entry);
      void saveWetLabSnapshot("questions", submittedQuestions.slice(-50)).catch(() => {});
      return {
        content: [{ type: "text" as const, text: JSON.stringify({ ok: true, submission: entry }, null, 2) }],
      };
    },
  );

  return server;
}

const voteSchema = z.object({ pitchId: z.string().min(3).max(60) });
const questionSchema = z.object({
  question: z.string().trim().min(15).max(500),
  submittedBy: z.string().trim().max(80).optional(),
});

async function fetchLiveGoogleAdsSnapshot(): Promise<Partial<CampaignSnapshot>> {
  const clientId = process.env.GOOGLE_ADS_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_ADS_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_ADS_REFRESH_TOKEN;
  const devToken = process.env.GOOGLE_ADS_DEVELOPER_TOKEN;
  const missing = [
    !clientId && "GOOGLE_ADS_CLIENT_ID",
    !clientSecret && "GOOGLE_ADS_CLIENT_SECRET",
    !refreshToken && "GOOGLE_ADS_REFRESH_TOKEN",
    !devToken && "GOOGLE_ADS_DEVELOPER_TOKEN",
  ].filter(Boolean);
  if (missing.length > 0) {
    throw new Error(`Google Ads API sync not configured (missing: ${missing.join(", ")}).`);
  }
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId!,
      client_secret: clientSecret!,
      refresh_token: refreshToken!,
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!tokenRes.ok) {
    throw new Error(`Google OAuth token exchange failed (HTTP ${tokenRes.status}).`);
  }
  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenJson.access_token) throw new Error("Google OAuth token response missing access_token.");

  const cid = (process.env.GOOGLE_ADS_CUSTOMER_ID || "").replace(/[^0-9]/g, "");
  if (!cid) {
    throw new Error("Google Ads API sync not configured (missing: GOOGLE_ADS_CUSTOMER_ID).");
  }
  const loginCid = (process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID || "").replace(/[^0-9]/g, "");
  const targetCampaignId = (campaignSnapshot.campaignId || process.env.GOOGLE_ADS_CAMPAIGN_ID || "").replace(/[^0-9]/g, "");
  if (!targetCampaignId) {
    throw new Error("Google Ads API sync requires campaignSnapshot.campaignId or GOOGLE_ADS_CAMPAIGN_ID (refusing unfiltered query across cycles).");
  }
  const campaignFilter = `WHERE campaign.id = ${targetCampaignId}`;
  const query = [
    "SELECT campaign.id, campaign.status, ad_group_ad.ad.name, ad_group_ad.ad.final_urls, ad_group_ad.ad.final_url_suffix, metrics.impressions, metrics.clicks, metrics.cost_micros",
    "FROM ad_group_ad",
    campaignFilter,
  ].join(" ");

  const headers: Record<string, string> = {
    Authorization: `Bearer ${tokenJson.access_token}`,
    "developer-token": devToken!,
    "Content-Type": "application/json",
  };
  if (loginCid) headers["login-customer-id"] = loginCid;

  const adsRes = await fetch(`https://googleads.googleapis.com/v20/customers/${cid}/googleAds:searchStream`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(12000),
  });
  if (!adsRes.ok) {
    throw new Error(`Google Ads GAQL query failed (HTTP ${adsRes.status}).`);
  }
  const chunks = (await adsRes.json()) as Array<{
    results?: Array<{
      campaign?: { id?: string; status?: string };
      adGroupAd?: { ad?: { name?: string; finalUrls?: string[]; finalUrlSuffix?: string } };
      metrics?: { impressions?: string | number; clicks?: string | number; costMicros?: string | number };
    }>;
  }>;

  let spendMicros = 0;
  const va = { impressions: 0, clicks: 0 };
  const vb = { impressions: 0, clicks: 0 };
  let sawPaused = false;
  let sawEnabled = false;

  for (const chunk of chunks) {
    for (const row of chunk.results || []) {
      const imp = Number(row.metrics?.impressions || 0);
      const clk = Number(row.metrics?.clicks || 0);
      const cost = Number(row.metrics?.costMicros || 0);
      spendMicros += cost;
      const ad = row.adGroupAd?.ad;
      const matchStr = [
        ...(ad?.finalUrls || []),
        ad?.finalUrlSuffix || "",
        ad?.name || "",
      ]
        .join(" ")
        .toLowerCase();
      if (matchStr.includes("variant_a") || matchStr.includes("variant a")) {
        va.impressions += imp;
        va.clicks += clk;
      } else if (matchStr.includes("variant_b") || matchStr.includes("variant b")) {
        vb.impressions += imp;
        vb.clicks += clk;
      }
      if (row.campaign?.status === "ENABLED") sawEnabled = true;
      else if (row.campaign?.status === "PAUSED") sawPaused = true;
    }
  }

  const spendAud = Number((spendMicros / 1_000_000).toFixed(2));
  let pauseMutationNote = "";
  if (spendAud >= campaignSnapshot.autoPauseAud && sawEnabled) {
    try {
      const mutateRes = await fetch(`https://googleads.googleapis.com/v20/customers/${cid}/campaigns:mutate`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          operations: [
            {
              update: {
                resourceName: `customers/${cid}/campaigns/${targetCampaignId}`,
                status: "PAUSED",
              },
              updateMask: "status",
            },
          ],
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (mutateRes.ok) {
        sawPaused = true;
        sawEnabled = false;
        pauseMutationNote = " · PAUSED mutation sent at A$95 threshold";
      } else {
        pauseMutationNote = ` · A$95 alert threshold reached (mutate HTTP ${mutateRes.status}; Google Ads A$${campaignSnapshot.budgetCapAud} cap governs)`;
      }
    } catch {
      pauseMutationNote = ` · A$95 alert threshold reached (read-only fallback; Google Ads A$${campaignSnapshot.budgetCapAud} cap governs)`;
    }
  }

  const stage: CampaignSnapshot["stage"] =
    spendAud >= campaignSnapshot.autoPauseAud
      ? "paused-at-cap"
      : sawEnabled
        ? "live"
        : sawPaused
          ? "completed"
          : campaignSnapshot.stage;

  return {
    campaignId: targetCampaignId,
    stage,
    spendAud,
    variantA: va,
    variantB: vb,
    syncSource: `google-ads-api-v20 (AU · campaign ${targetCampaignId}${pauseMutationNote}) + atomic Firestore UTM telemetry`,
  };
}

const MONTH_NAMES = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

function extractDistinctiveTerms(label: string): string[] {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !["variant", "control", "crafted", "card", "spot"].includes(w));
}

export function buildFieldLabHealth() {
  const live = getLiveCampaignTracker();
  const idMatch = /^cycle-(\d{4})-(\d{2})$/.exec(activeCycle.id || "");
  const expectedMonth =
    idMatch && Number(idMatch[2]) >= 1 && Number(idMatch[2]) <= 12
      ? `${MONTH_NAMES[Number(idMatch[2]) - 1]} ${idMatch[1]}`
      : null;
  const cycleIdMatchesMonth = Boolean(
    expectedMonth && (activeCycle.month || "").trim().toLowerCase() === expectedMonth,
  );

  const isLiveStage = live.stage === "live";
  const statusMatchesCampaignStage = !isLiveStage || (
    activeCycle.status === "running" &&
    activeCycle.mode === "live-google-ads" &&
    activeCycle.id === live.cycleId
  );

  const sameCycleActive = activeCycle.id === live.cycleId;
  const winningPitch = sameCycleActive
    ? (activeCycle.pitches.find((p) => p.id === live.winningPitchId) ?? activeCycle.pitches[0])
    : undefined;
  let variantsAligned = true;
  let variantsDetail = `Active cycle ${activeCycle.id} is staged independently of ${live.cycleId} tracker (${live.variants.variantA.label} vs ${live.variants.variantB.label})`;
  if (sameCycleActive) {
    const pitchVarA = (winningPitch?.variants?.[0]?.label || "").toLowerCase();
    const pitchVarB = (winningPitch?.variants?.[1]?.label || "").toLowerCase();
    const trackerVarA = (live.variants.variantA.label || "").toLowerCase();
    const trackerVarB = (live.variants.variantB.label || "").toLowerCase();
    const aTerms = extractDistinctiveTerms(pitchVarA);
    const bTerms = extractDistinctiveTerms(pitchVarB);
    const aHitsInA = aTerms.filter((t) => trackerVarA.includes(t)).length;
    const bHitsInA = bTerms.filter((t) => trackerVarA.includes(t)).length;
    const bHitsInB = bTerms.filter((t) => trackerVarB.includes(t)).length;
    const aHitsInB = aTerms.filter((t) => trackerVarB.includes(t)).length;
    const controlInverted =
      (trackerVarA.includes("control") && !pitchVarA.includes("control")) ||
      (!trackerVarB.includes("control") && pitchVarB.includes("control") && aHitsInB > bHitsInB);
    const termsInverted =
      (bTerms.length > 0 && bHitsInA > aHitsInA) ||
      (aTerms.length > 0 && aHitsInB > bHitsInB);
    const variantsInverted = controlInverted || termsInverted;
    variantsAligned = Boolean(winningPitch && winningPitch.variants.length === 2 && !variantsInverted);
    variantsDetail = variantsAligned
      ? `Winning pitch variants align with live tracker (${live.variants.variantA.label} vs ${live.variants.variantB.label})`
      : `Winning pitch Variant A/B labels conflict with live tracker ("${winningPitch?.variants?.[0]?.label}" vs "${live.variants.variantA.label}")`;
  }

  const adsSyncFresh = !isLiveStage || live.syncStatus === "fresh";
  const funnelHealthy = !isLiveStage || !live.funnelHealth.shouldHaltSpend;
  const { sydneyDate } = buildSydneyCycleIdentity();
  const flightEnded =
    sydneyDate > live.flightEnd ||
    live.stage === "completed" ||
    live.stage === "paused-at-cap";
  const hasPublishedVerdict = publishedVerdicts.some((v) => v.cycleId === live.cycleId);
  const postFlightPublished = !flightEnded || hasPublishedVerdict;

  const checks = {
    cycleIdMatchesMonth: {
      ok: cycleIdMatchesMonth,
      detail: cycleIdMatchesMonth
        ? `${activeCycle.id} matches "${activeCycle.month}"`
        : `Cycle ID "${activeCycle.id}" does not match month "${activeCycle.month}"`,
    },
    statusMatchesCampaignStage: {
      ok: statusMatchesCampaignStage,
      detail: statusMatchesCampaignStage
        ? `Cycle status "${activeCycle.status}" (${activeCycle.mode}) aligns with campaign stage "${live.stage}"`
        : `Campaign stage is "${live.stage}" (${live.cycleId}) but active cycle is "${activeCycle.status}" (${activeCycle.mode}, ${activeCycle.id})`,
    },
    variantsAligned: {
      ok: variantsAligned,
      detail: variantsDetail,
    },
    adsSyncFresh: {
      ok: adsSyncFresh,
      detail: adsSyncFresh
        ? `Google Ads sync is fresh (${live.syncAgeHours}h old, threshold ${STALE_SYNC_THRESHOLD_HOURS}h)`
        : `Google Ads sync is stale (${live.syncAgeHours}h old since ${live.lastSyncedAt}; threshold ${STALE_SYNC_THRESHOLD_HOURS}h)`,
    },
    funnelHealthy: {
      ok: funnelHealthy,
      detail: live.funnelHealth.message,
    },
    postFlightPublished: {
      ok: postFlightPublished,
      detail: postFlightPublished
        ? hasPublishedVerdict
          ? `Post-flight verdict published for ${live.cycleId}`
          : `Flight ${live.cycleId} active through ${live.flightEnd} (${sydneyDate} Sydney)`
        : `Flight ${live.cycleId} ended (${live.flightEnd}, stage=${live.stage}) on ${sydneyDate} Sydney but no verdict is published yet`,
    },
  };

  const failures = Object.entries(checks)
    .filter(([, c]) => !c.ok)
    .map(([name, c]) => ({ check: name, detail: c.detail }));

  return {
    ok: failures.length === 0,
    checkedAt: new Date().toISOString(),
    cycleId: activeCycle.id,
    month: activeCycle.month,
    stage: live.stage,
    syncStatus: live.syncStatus,
    syncAgeHours: live.syncAgeHours,
    checks,
    failures,
  };
}

async function publishVerdictForCurrentCycle(force = false): Promise<{
  published: boolean;
  alreadyPublished: boolean;
  verdict: PublishedVerdict;
  persistence: { persisted: boolean; backend: string };
}> {
  const existing = publishedVerdicts.find((v) => v.cycleId === campaignSnapshot.cycleId);
  if (existing && !force) {
    return {
      published: false,
      alreadyPublished: true,
      verdict: existing,
      persistence: { persisted: false, backend: "already-published" },
    };
  }
  const live = getLiveCampaignTracker();
  const winningPitch = activeCycle.pitches.find((p) => p.id === live.winningPitchId) ?? activeCycle.pitches[0];
  const metrics: VerdictMetricsInput = {
    cycleId: live.cycleId,
    month: activeCycle.month,
    campaignName: live.campaignName,
    channel: live.channel,
    winningTeam: live.winningTeam,
    winningPitchTitle: winningPitch?.title ?? live.campaignName,
    hypothesis: winningPitch?.hypothesis ?? activeCycle.researchQuestion,
    falsificationCondition: winningPitch?.falsificationCondition ?? "Variant A beats control by >=+15% relative CTR with >=75% Bayesian probability.",
    flightStart: live.flightStart,
    flightEnd: live.flightEnd,
    spendAud: live.spendAud,
    budgetCapAud: live.budgetCapAud,
    variantALabel: live.variants.variantA.label,
    variantBLabel: live.variants.variantB.label,
    variantAImpressions: live.variants.variantA.impressions,
    variantAClicks: live.variants.variantA.clicks,
    variantACtrPct: live.variants.variantA.ctrPct ?? 0,
    variantBImpressions: live.variants.variantB.impressions,
    variantBClicks: live.variants.variantB.clicks,
    variantBCtrPct: live.variants.variantB.ctrPct ?? 0,
    totalImpressions: live.totalImpressions,
    totalClicks: live.totalClicks,
    relativeCtrLiftPct: live.bayesianCtrAudit.relativeLiftPct,
    ctrProbABeatsB: live.bayesianCtrAudit.probABeatsB,
    ctrProbABeatsBBy15Pct: live.bayesianCtrAudit.probABeatsBBy15Pct,
    ctrProbThresholdPct: live.ctrProbThresholdPct,
    ctrVerdict: live.bayesianCtrAudit.verdict,
    scrollReady: live.bayesianScrollAudit.ready,
    scrollARatePct: live.bayesianScrollAudit.aRatePct,
    scrollBRatePct: live.bayesianScrollAudit.bRatePct,
    scrollProbABeatsB: live.bayesianScrollAudit.probABeatsB,
    scrollProbThresholdPct: live.scrollProbThresholdPct,
    scrollVerdict: live.bayesianScrollAudit.verdict,
    clickToLandingPct: live.funnelHealth.clickToLandingPct,
    serverLandingViews: live.funnelHealth.serverLandingViews,
  };
  const verdict = await runPostFlightVerdictWriter(metrics);
  publishedVerdicts = [verdict, ...publishedVerdicts.filter((v) => v.cycleId !== verdict.cycleId)];
  activeCycle.status = "published";
  lastFirestoreReadAt = Date.now();
  const [verdictPersist] = await Promise.all([
    saveWetLabSnapshot("verdicts", publishedVerdicts).catch(() => ({
      persisted: false,
      backend: "in-memory-fallback",
    })),
    saveWetLabSnapshot("active-cycle", activeCycle).catch(() => ({
      persisted: false,
      backend: "in-memory-fallback",
    })),
  ]);
  return {
    published: true,
    alreadyPublished: false,
    verdict,
    persistence: verdictPersist,
  };
}

export function registerWetLab(app: Express, origin: (r: Request) => string) {
  // Hydrate latest cycle, campaign snapshot, and atomic counters from Cloud Firestore on startup
  if (isFirestoreEnabled()) {
    void refreshWetLabStateIfStale(true);
  }

  app.get(["/field-lab.js", "/wet-lab.js"], (_req, res) => {
    res.set("Cache-Control", "public, max-age=3600");
    res.type("text/javascript; charset=utf-8").send(wetLabClientScript);
  });

  app.get(["/api/experiments/field-lab/cycle", "/api/experiments/wet-lab/cycle"], async (_req, res) => {
    res.set("Cache-Control", "no-store");
    await refreshWetLabStateIfStale();
    res.json(getWetLabState());
  });

  app.get(["/api/experiments/field-lab/live", "/api/experiments/wet-lab/live"], async (_req, res) => {
    res.set("Cache-Control", "no-store");
    await refreshWetLabStateIfStale();
    res.json(getLiveCampaignTracker());
  });

  app.get(["/api/experiments/field-lab/health", "/api/experiments/wet-lab/health"], async (_req, res) => {
    res.set("Cache-Control", "no-store");
    await refreshWetLabStateIfStale();
    const report = buildFieldLabHealth();
    res.status(report.ok ? 200 : 503).json(report);
  });

  // Automated Cloud Scheduler target: pulls live GAQL from Google Ads API v20 and writes to Firestore.
  app.post(["/api/experiments/field-lab/sync-google-ads", "/api/experiments/wet-lab/sync-google-ads"], async (req, res) => {
    res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    const expected = process.env.FIELD_LAB_CRON_SECRET || process.env.WET_LAB_CRON_SECRET;
    if (!expected || expected.length < 16) {
      res.status(503).json({ error: "Google Ads sync secret is not configured on this instance." });
      return;
    }
    const auth = req.get("authorization") || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    const a = Buffer.from(token);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      res.status(401).json({ error: "Unauthorized." });
      return;
    }
    try {
      const update = await fetchLiveGoogleAdsSnapshot();
      campaignSnapshot = {
        ...campaignSnapshot,
        ...update,
        lastSyncedAt: new Date().toISOString(),
      };
      lastFirestoreReadAt = Date.now();
      const persistence = await saveWetLabSnapshot("campaign-snapshot", campaignSnapshot).catch(() => ({
        persisted: false,
        backend: "in-memory-fallback",
      }));
      let verdictResult: Awaited<ReturnType<typeof publishVerdictForCurrentCycle>> | undefined;
      let verdictError: string | undefined;
      if (campaignSnapshot.stage === "completed" || campaignSnapshot.stage === "paused-at-cap") {
        try {
          verdictResult = await publishVerdictForCurrentCycle(false);
        } catch (err) {
          verdictError = err instanceof Error ? err.message : String(err);
        }
      }
      res.json({ ok: !verdictError, liveTracker: getLiveCampaignTracker(), persistence, verdictPublication: verdictResult, verdictError });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Google Ads sync failed.";
      const status = message.includes("not configured") ? 503 : 502;
      res.status(status).json({ error: message });
    }
  });

  const snapshotUpdateSchema = z.object({
    cycleId: z.string().regex(/^cycle-\d{4}-\d{2}$/).optional(),
    campaignId: z.string().regex(/^\d{5,20}$/).optional(),
    campaignName: z.string().min(3).max(160).optional(),
    channel: z.string().min(3).max(160).optional(),
    winningTeam: z.string().min(3).max(80).optional(),
    winningPitchId: z.string().min(3).max(60).optional(),
    winningScore: z.number().int().min(0).max(100).optional(),
    flightStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    flightEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    budgetCapAud: z.number().min(10).max(500).optional(),
    autoPauseAud: z.number().min(10).max(500).optional(),
    variantALabel: z.string().min(2).max(120).optional(),
    variantBLabel: z.string().min(2).max(120).optional(),
    ctrProbThresholdPct: z.number().min(50).max(99).optional(),
    scrollProbThresholdPct: z.number().min(50).max(99).optional(),
    stage: z.enum(["draft-ready", "live", "paused-at-cap", "completed"]).optional(),
    spendAud: z.number().min(0).max(500).optional(),
    variantA: z.object({ impressions: z.number().int().min(0), clicks: z.number().int().min(0) }).optional(),
    variantB: z.object({ impressions: z.number().int().min(0), clicks: z.number().int().min(0) }).optional(),
    syncSource: z.string().min(1).max(120).optional(),
    restoreBaselineCycle: z.boolean().optional(),
  });

  app.post(["/api/experiments/field-lab/campaign-snapshot", "/api/experiments/wet-lab/campaign-snapshot"], async (req, res) => {
    res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    const expected = process.env.FIELD_LAB_CRON_SECRET || process.env.WET_LAB_CRON_SECRET;
    if (!expected || expected.length < 16) {
      res.status(503).json({ error: "Campaign snapshot sync is not configured on this instance." });
      return;
    }
    const auth = req.get("authorization") || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    const a = Buffer.from(token);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      res.status(401).json({ error: "Unauthorized." });
      return;
    }
    const parsed = snapshotUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid campaign snapshot payload." });
      return;
    }
    const { restoreBaselineCycle, ...snapshotFields } = parsed.data;
    const hasSnapshotFields = Object.keys(snapshotFields).length > 0;
    if (hasSnapshotFields) {
      const cycleChanged = Boolean(snapshotFields.cycleId && snapshotFields.cycleId !== campaignSnapshot.cycleId);
      campaignSnapshot = {
        ...campaignSnapshot,
        ...(cycleChanged
          ? {
              campaignId: undefined,
              variantALabel: undefined,
              variantBLabel: undefined,
              ctrProbThresholdPct: undefined,
              scrollProbThresholdPct: undefined,
            }
          : {}),
        ...snapshotFields,
        lastSyncedAt: new Date().toISOString(),
      };
    }
    let cyclePersistence: { persisted: boolean; backend: string } | undefined;
    if (restoreBaselineCycle) {
      await refreshWetLabStateIfStale(true);
      if (activeCycle.month !== INITIAL_CYCLE.month) {
        void saveWetLabSnapshot("next-cycle-draft", activeCycle).catch(() => {});
      }
      activeCycle = structuredClone(INITIAL_CYCLE);
      cyclePersistence = await saveWetLabSnapshot("active-cycle", activeCycle).catch(() => ({
        persisted: false,
        backend: "in-memory-fallback",
      }));
      lastFirestoreReadAt = Date.now();
    } else if (snapshotFields.stage === "live") {
      activeCycle.mode = "live-google-ads";
      activeCycle.status = "running";
      cyclePersistence = await saveWetLabSnapshot("active-cycle", activeCycle).catch(() => ({
        persisted: false,
        backend: "in-memory-fallback",
      }));
    }
    const persistence = hasSnapshotFields
      ? await saveWetLabSnapshot("campaign-snapshot", campaignSnapshot).catch(() => ({
          persisted: false,
          backend: "in-memory-fallback",
        }))
      : { persisted: false, backend: "unchanged" };
    let verdictPublication: Awaited<ReturnType<typeof publishVerdictForCurrentCycle>> | undefined;
    let verdictError: string | undefined;
    if (campaignSnapshot.stage === "completed" || campaignSnapshot.stage === "paused-at-cap") {
      try {
        verdictPublication = await publishVerdictForCurrentCycle(false);
      } catch (err) {
        verdictError = err instanceof Error ? err.message : String(err);
      }
    }
    res.json({ ok: !verdictError, liveTracker: getLiveCampaignTracker(), health: buildFieldLabHealth(), persistence, cyclePersistence, verdictPublication, verdictError });
  });

  // Daily autonomous heartbeat: syncs Google Ads (when configured), auto-closes expired flights,
  // and guarantees post-flight verdict publication with loud 502 retry on Gemini failure.
  app.post(["/api/experiments/field-lab/reconcile", "/api/experiments/wet-lab/reconcile"], async (req, res) => {
    res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    const expected = process.env.FIELD_LAB_CRON_SECRET || process.env.WET_LAB_CRON_SECRET;
    if (!expected || expected.length < 16) {
      res.status(503).json({ error: "Field Lab reconcile secret is not configured on this instance." });
      return;
    }
    const auth = req.get("authorization") || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    const a = Buffer.from(token);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      res.status(401).json({ error: "Unauthorized." });
      return;
    }

    await refreshWetLabStateIfStale(true);
    const { sydneyDate } = buildSydneyCycleIdentity();
    let adsSync: { synced: boolean; skipped?: boolean; reason?: string; error?: string } = { synced: false };
    let snapshotDirty = false;

    try {
      const update = await fetchLiveGoogleAdsSnapshot();
      campaignSnapshot = {
        ...campaignSnapshot,
        ...update,
        lastSyncedAt: new Date().toISOString(),
      };
      snapshotDirty = true;
      adsSync = { synced: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("not configured")) {
        adsSync = { synced: false, skipped: true, reason: msg };
      } else {
        adsSync = { synced: false, error: msg };
      }
    }

    let autoClosed = false;
    if (campaignSnapshot.stage === "live" && sydneyDate > campaignSnapshot.flightEnd) {
      campaignSnapshot = {
        ...campaignSnapshot,
        stage: "completed",
      };
      snapshotDirty = true;
      autoClosed = true;
    }

    let persistence: { persisted: boolean; backend: string } | undefined;
    if (snapshotDirty) {
      lastFirestoreReadAt = Date.now();
      persistence = await saveWetLabSnapshot("campaign-snapshot", campaignSnapshot).catch(() => ({
        persisted: false,
        backend: "in-memory-fallback",
      }));
    }

    let verdictPublication: Awaited<ReturnType<typeof publishVerdictForCurrentCycle>> | undefined;
    if (campaignSnapshot.stage === "completed" || campaignSnapshot.stage === "paused-at-cap") {
      try {
        verdictPublication = await publishVerdictForCurrentCycle(false);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Post-flight verdict publication failed.";
        res.status(502).json({
          ok: false,
          error: message,
          sydneyDate,
          stage: campaignSnapshot.stage,
          adsSync,
          autoClosed,
          persistence,
          health: buildFieldLabHealth(),
        });
        return;
      }
    }

    res.json({
      ok: true,
      sydneyDate,
      stage: campaignSnapshot.stage,
      adsSync,
      autoClosed,
      persistence,
      verdictPublication,
      health: buildFieldLabHealth(),
    });
  });

  app.get(["/api/experiments/field-lab/verdicts", "/api/experiments/wet-lab/verdicts"], async (_req, res) => {
    res.set("Cache-Control", "public, max-age=300, stale-while-revalidate=3600");
    await refreshWetLabStateIfStale();
    res.json({ count: publishedVerdicts.length, verdicts: publishedVerdicts.map(enrichVerdictWithVideo) });
  });

  app.get("/experiments/field-lab/verdicts/:cycleId.md", async (req, res) => {
    await refreshWetLabStateIfStale();
    const cycleId = String(req.params.cycleId || "").trim();
    const found = publishedVerdicts.find((v) => v.cycleId === cycleId);
    if (!found) {
      res.status(404).type("text/plain; charset=utf-8").send(`No published Field Lab verdict found for "${cycleId}".`);
      return;
    }
    res.set("Cache-Control", "public, max-age=300, stale-while-revalidate=3600");
    res.type("text/markdown; charset=utf-8").send(verdictMarkdown(found, origin(req)));
  });

  app.post(["/api/experiments/field-lab/publish-verdict", "/api/experiments/wet-lab/publish-verdict"], async (req, res) => {
    res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    const expected = process.env.FIELD_LAB_CRON_SECRET || process.env.WET_LAB_CRON_SECRET;
    if (!expected || expected.length < 16) {
      res.status(503).json({ error: "Verdict publisher is not configured on this instance." });
      return;
    }
    const auth = req.get("authorization") || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    const a = Buffer.from(token);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      res.status(401).json({ error: "Unauthorized." });
      return;
    }
    try {
      await refreshWetLabStateIfStale(true);
      const force = req.body?.force === true;
      const result = await publishVerdictForCurrentCycle(force);
      res.status(200).json({ ok: true, ...result });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Verdict publishing failed.";
      res.status(502).json({ error: message });
    }
  });

  app.get("/api/experiments/field-lab/protocol", (req, res) => {
    res.set("Cache-Control", "public, max-age=300, stale-while-revalidate=3600");
    res.json(buildLabProtocolPayload(origin(req)));
  });

  app.get("/experiments/field-lab/protocol.md", (req, res) => {
    res.set("Cache-Control", "public, max-age=300, stale-while-revalidate=3600");
    res.type("text/markdown; charset=utf-8").send(renderLabProtocolMarkdown(origin(req)));
  });

  app.get(["/api/experiments/field-lab/guardrails", "/api/experiments/wet-lab/guardrails"], (_req, res) => {
    res.json(SPEND_GUARDRAILS);
  });

  app.post(["/api/experiments/field-lab/vote", "/api/experiments/wet-lab/vote"], (req, res) => {
    res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    const parsed = voteSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: "Invalid pitchId." }); return; }
    const pitch = activeCycle.pitches.find((p) => p.id === parsed.data.pitchId);
    if (!pitch) { res.status(404).json({ error: "Unknown pitch." }); return; }
    pitch.votes += 1;
    void saveWetLabSnapshot("active-cycle", activeCycle).catch(() => {});
    res.json({ ok: true, pitchId: pitch.id, votes: pitch.votes });
  });

  const suggestHits = new Map<string, number[]>();
  const sanitizePlainText = (s: string) =>
    s
      .replace(/<[^>]*>/g, "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  app.post(["/api/experiments/field-lab/suggest", "/api/experiments/wet-lab/suggest"], (req, res) => {
    res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    const ip = String(req.ip || req.socket.remoteAddress || "unknown");
    const now = Date.now();
    const recent = (suggestHits.get(ip) || []).filter((t) => now - t < 600_000);
    if (recent.length >= 20) {
      res.status(429).json({ error: "Rate limit exceeded. Please wait a few minutes before submitting again." });
      return;
    }
    const parsed = questionSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: "Question must be 15–500 characters." }); return; }
    const cleanQuestion = sanitizePlainText(parsed.data.question);
    if (cleanQuestion.length < 15) {
      res.status(400).json({ error: "Question must contain at least 15 characters of plain text." });
      return;
    }
    recent.push(now);
    suggestHits.set(ip, recent);
    const cleanSubmitter = parsed.data.submittedBy ? sanitizePlainText(parsed.data.submittedBy) : "";
    const entry: LabQuestionSubmission = {
      id: `q-${now}`,
      question: cleanQuestion,
      submittedBy: cleanSubmitter || "Anonymous CMO",
      submittedAt: new Date(now).toISOString(),
    };
    submittedQuestions.push(entry);
    void saveWetLabSnapshot("questions", submittedQuestions.slice(-50)).catch(() => {});
    res.status(201).json({
      ok: true,
      moderation_status: "pending_editorial_review",
      auto_published: false,
      submission: entry,
    });
  });

  // Secured endpoint for Google Cloud Scheduler or owner CLI to trigger a live autonomous pitch swarm.
  // Never exposed unauthenticated to prevent token-spend abuse.
  app.post(["/api/experiments/field-lab/run-cycle", "/api/experiments/wet-lab/run-cycle"], async (req, res) => {
    res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    const expected = process.env.FIELD_LAB_CRON_SECRET || process.env.WET_LAB_CRON_SECRET;
    if (!expected || expected.length < 16) {
      res.status(503).json({ error: "Autonomous swarm trigger is not configured on this instance." });
      return;
    }
    const auth = req.get("authorization") || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    const a = Buffer.from(token);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      res.status(401).json({ error: "Unauthorized." });
      return;
    }
    try {
      await refreshWetLabStateIfStale(true);
      const { sydneyDate } = buildSydneyCycleIdentity();
      const force = req.body?.force === true;
      if (!force && campaignSnapshot.stage === "live" && sydneyDate <= campaignSnapshot.flightEnd) {
        res.status(409).json({
          ok: false,
          error: `Active campaign flight (${campaignSnapshot.cycleId}) is live through ${campaignSnapshot.flightEnd}; refusing to overwrite active cycle on ${sydneyDate}. Pass force: true to override.`,
          activeCycleId: activeCycle.id,
          flightEnd: campaignSnapshot.flightEnd,
          sydneyDate,
        });
        return;
      }
      const monthLabel = typeof req.body?.monthLabel === "string" ? req.body.monthLabel.slice(0, 40) : undefined;
      const live = getLiveCampaignTracker();
      const liveContrast = `${live.campaignName} (${live.variants.variantA.label} vs. ${live.variants.variantB.label})`;
      const priorExperiments = publishedVerdicts.map((v) => ({
        cycleId: v.cycleId,
        month: v.month,
        headline: v.headline,
        executiveSummary: v.executiveSummary,
        cmoTakeaways: v.cmoTakeaways,
        testedContrast: v.cycleId === live.cycleId ? liveContrast : undefined,
      }));
      if (live.cycleId && !priorExperiments.some((p) => p.cycleId === live.cycleId)) {
        priorExperiments.push({
          cycleId: live.cycleId,
          month: live.cycleId,
          headline: live.campaignName,
          executiveSummary: `Stage: ${live.stage}. Tested ${liveContrast}.`,
          cmoTakeaways: [],
          testedContrast: liveContrast,
        });
      }
      const result = await runAutonomousPitchSwarm({
        monthLabel,
        communityQuestions: submittedQuestions,
        priorExperiments,
      });
      activeCycle = result.cycle;
      lastFirestoreReadAt = Date.now();
      const persistence = await saveWetLabSnapshot("active-cycle", activeCycle).catch(() => ({
        persisted: false,
        backend: "in-memory-fallback",
      }));
      res.status(200).json({ ok: true, cycle: activeCycle, telemetry: result.telemetry, persistence });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Swarm execution failed.";
      res.status(502).json({ error: message });
    }
  });

  app.post(["/experiments/field-lab/mcp", "/experiments/wet-lab/mcp"], async (req, res) => {
    res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    const server = buildWetLabMcpServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on("close", () => { void transport.close(); void server.close(); });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch {
      if (!res.headersSent) res.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "Internal error" }, id: null });
    }
  });
  app.all(["/experiments/field-lab/mcp", "/experiments/wet-lab/mcp"], (_req, res) =>
    res.status(405).set("Allow", "POST").json({ jsonrpc: "2.0", error: { code: -32000, message: "Stateless Streamable HTTP: use POST." }, id: null }),
  );

  // Permanent 301 redirects from shorthand and legacy Wet Lab document routes to canonical Field Lab routes
  app.get("/field-lab", (_req, res) => res.redirect(301, "/experiments/field-lab"));
  app.get("/field-lab.md", (_req, res) => res.redirect(301, "/experiments/field-lab.md"));
  app.get("/experiments/wet-lab.md", (_req, res) => res.redirect(301, "/experiments/field-lab.md"));
  app.get("/experiments/wet-lab", (_req, res) => res.redirect(301, "/experiments/field-lab"));

  app.get("/experiments/field-lab.md", async (req, res) => {
    await refreshWetLabStateIfStale();
    res.type("text/markdown; charset=utf-8").send(wetLabMarkdown(origin(req)));
  });

  app.get("/experiments/field-lab", async (req, res) => {
    res.vary("Accept");
    res.set("Link", `</experiments/field-lab.md>; rel="alternate"; type="text/markdown", </experiments/field-lab/mcp>; rel="mcp"`);
    await refreshWetLabStateIfStale();
    if (req.accepts(["html", "text/markdown"]) === "text/markdown") {
      res.type("text/markdown; charset=utf-8").send(wetLabMarkdown(origin(req)));
      return;
    }
    recordServerCampaignLanding(req);
    const base = origin(req);
    res.type("html").send(page(base, {
      path: "/experiments/field-lab",
      title: "Living Lab — open brand & AI research · Jack Smyth",
      description: "The Living Lab for How machines see brands: four pre-registered research questions, proposal-only learning loops, and bounded A$100 paid media trials audited with Bayesian honesty.",
      body: wetLabBody(base, res.locals.nonce),
      script: `/field-lab.js?v=${FIELD_LAB_JS_VER}`,
    }, res.locals.nonce));
  });
}
