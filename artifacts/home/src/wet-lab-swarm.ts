import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { LabCycle, LabPitch, LabQuestionSubmission } from "./wet-lab.js";

const SCOUT_MODEL = "gemini-4-hydrogen";
const SWARM_MODEL = "gemini-4-hydrogen";
const JUDGE_MODEL = "gemini-decision-1";
const HARD_CAP_MONTHLY_AUD = 100;

const scoutOutputSchema = z.object({
  researchQuestion: z.string().min(10).max(600),
  context: z.string().min(15).max(1500),
  pulseSignals: z.array(z.string().min(5).max(600)).min(2).max(5),
});

const teamPitchOutputSchema = z.object({
  title: z.string().min(5).max(240),
  hypothesis: z.string().min(15).max(1500),
  cmoRelevance: z.string().min(10).max(1200),
  channel: z.string().min(3).max(400),
  targeting: z.string().min(5).max(1000),
  budgetAud: z.number().int().min(20).max(HARD_CAP_MONTHLY_AUD),
  primaryMetric: z.string().min(3).max(600),
  expectedSampleSize: z.string().min(5).max(800),
  falsificationCondition: z.string().min(10).max(1200),
  variants: z.array(
    z.object({
      id: z.string().min(1).max(60),
      label: z.string().min(2).max(160),
      hook: z.string().min(5).max(600),
      format: z.string().min(3).max(600),
      cta: z.string().min(2).max(240),
    }),
  ).length(2),
});

const TEAMS = [
  {
    id: "pitch-differentiation",
    team: "Team Differentiation" as const,
    bet: "differentiation" as const,
    mandate: "Design a Google Display / Demand Gen / In-Feed messaging test contrasting verdict-first, evidence-backed brand differentiation against generic category claims. Use gemini-nano-banana-2.1 editorial creative cards.",
  },
  {
    id: "pitch-multimodality",
    team: "Team Multimodality" as const,
    bet: "multimodality" as const,
    mandate: "Design a YouTube Shorts / Demand Gen video test contrasting 'show the product/agent working' multimodal proof against a standard claim ad. Target high-volume upper-funnel views and engaged CTR using gemini-omni-1.2-flash / screen-recording.",
  },
  {
    id: "pitch-anticipation",
    team: "Team Anticipation" as const,
    bet: "anticipation" as const,
    mandate: "Design a long-tail, low-CPC Google Search RSA test comparing an explicit Call-to-Agent (CTAi / MCP / interactive tool) hook against standard B2B editorial copy, measuring CTR and on-site micro-conversions on jacksmyth.fyi.",
  },
] as const;

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Model output did not contain a JSON object.");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

async function runScoutPulse(
  ai: GoogleGenAI,
  monthLabel: string,
  communityQuestions: LabQuestionSubmission[],
) {
  const queueText = communityQuestions.length
    ? communityQuestions.slice(-5).map((q, i) => `${i + 1}. ${q.question} (by ${q.submittedBy})`).join("\n")
    : "None submitted yet.";

  const interaction = await ai.interactions.create({
    model: SCOUT_MODEL,
    tools: [{ type: "google_search" }],
    system_instruction:
      "You are the Industry Pulse Scout for Jack Smyth's Agentic Field Lab (modelled on frontier AI research teams pitching for compute—here pitching for a finite monthly media grant). Use Google Search to detect what CMOs and marketing leaders are actively debating right now about AI agents, AI search, YouTube citations, and paid media. Return ONLY valid JSON matching the requested schema.",
    input: `Month: ${monthLabel}
Hard media budget cap: A$${HARD_CAP_MONTHLY_AUD} AUD (must be testable via high-volume upper/mid-funnel signals: impressions, 3s hold, CTR, or on-site micro-conversions—never low-volume down-funnel CPA).
Community-submitted CMO questions to consider:
${queueText}

Return a single JSON object with keys:
- "researchQuestion": one sharp, falsifiable CMO research question (20-320 chars)
- "context": 2-sentence editorial summary of why CMOs care right now (30-600 chars)
- "pulseSignals": array of 3 concise grounded industry signals observed via Google Search`,
    generation_config: { max_output_tokens: 8192 },
  });

  const raw = interaction.output_text ?? "";
  return scoutOutputSchema.parse(extractJsonObject(raw));
}

async function runTeamPitch(
  ai: GoogleGenAI,
  teamDef: (typeof TEAMS)[number],
  scout: z.infer<typeof scoutOutputSchema>,
) {
  const interaction = await ai.interactions.create({
    model: SWARM_MODEL,
    system_instruction:
      `You are ${teamDef.team} competing in Jack Smyth's Agentic Field Lab. Just as AI researchers pitch for compute, you are competing against two other agent teams for a single A$${HARD_CAP_MONTHLY_AUD} AUD monthly Google Ads media grant. Be concrete, statistically honest (Bayesian Beta-Binomial upper/mid-funnel signals only), and Google Ads policy-compliant. Allowed landing domains: jacksmyth.fyi, youtube.com. Return ONLY valid JSON.`,
    input: `Monthly Research Question: ${scout.researchQuestion}
Context: ${scout.context}
Industry Pulse Signals:
${scout.pulseSignals.map((s) => `- ${s}`).join("\n")}

Your Team Mandate (${teamDef.bet}): ${teamDef.mandate}

Return a single JSON object with exact keys:
{
  "title": "short sharp pitch title",
  "hypothesis": "falsifiable hypothesis",
  "cmoRelevance": "why a CMO can act on this",
  "channel": "Google Ads channel + geography",
  "targeting": "specific audience or keyword targeting",
  "budgetAud": 100,
  "primaryMetric": "upper/mid-funnel primary metric",
  "expectedSampleSize": "realistic impression/click estimate at A$100 AUD",
  "falsificationCondition": "exact Bayesian rule that disproves the hypothesis",
  "variants": [
    { "id": "v-a", "label": "Variant A (...)", "hook": "...", "format": "...", "cta": "..." },
    { "id": "v-b", "label": "Variant B (...)", "hook": "...", "format": "...", "cta": "..." }
  ]
}`,
    generation_config: { max_output_tokens: 8192 },
  });

  const parsed = teamPitchOutputSchema.parse(extractJsonObject(interaction.output_text ?? ""));
  return {
    id: teamDef.id,
    team: teamDef.team,
    bet: teamDef.bet,
    ...parsed,
    budgetAud: Math.min(parsed.budgetAud, HARD_CAP_MONTHLY_AUD),
  };
}

async function runCalibratedJudge(
  aiBeta: GoogleGenAI,
  pitch: Omit<LabPitch, "judge" | "votes">,
  researchQuestion: string,
) {
  const pitchSummary = JSON.stringify({ researchQuestion, pitch }, null, 2);

  const decision = await aiBeta.decisions.create({
    model: JUDGE_MODEL,
    input: pitchSummary,
    questions: {
      cmo_actionability: {
        type: "score",
        instructions: "Rate how immediately useful and actionable the experimental result will be for a Fortune 500 or growth CMO.",
        criteria: [
          "0: Trivial or irrelevant to CMOs",
          "1: Vague marketing platitude",
          "2: Mildly interesting but hard to apply",
          "3: Useful directional insight for media/creative teams",
          "4: High-value, clearly actionable CMO takeaway",
          "5: Must-read empirical benchmark a CMO would share immediately",
        ],
      },
      statistical_feasibility: {
        type: "score",
        instructions: "Rate whether this experiment can reach a meaningful directional Bayesian signal on a strict A$100 AUD budget in Australia. Penalize down-funnel CPA or overly narrow targeting.",
        criteria: [
          "0: Impossible on A$100 (e.g. down-funnel CPA)",
          "1: Very unlikely to get enough impressions/clicks",
          "2: Borderline sample size",
          "3: Achievable directional signal with 2 clean variants",
          "4: Strong upper/mid-funnel volume and clean falsification rule",
          "5: Optimal A$100 sample-size economics and crisp Bayesian decision rule",
        ],
      },
      novelty_and_rigour: {
        type: "score",
        instructions: "Rate the experimental rigour, falsifiability, and originality of the test design.",
        criteria: [
          "0: Unfalsifiable or sloppy",
          "1: Generic A/B test",
          "2: Adequate contrast",
          "3: Well-controlled 2-variant contrast with clear falsification",
          "4: Sharp, creative hypothesis tied cleanly to agent-era marketing",
          "5: Exemplary frontier-lab test design",
        ],
      },
      policy_and_brand_safety: {
        type: "score",
        instructions: "Rate Google Ads policy compliance, truthfulness (no exaggerated claims), and brand safety for Jack Smyth / The Brandtech Group.",
        criteria: [
          "0: Violates Google Ads policy or makes deceptive claims",
          "1: High risk of ad disapproval",
          "2: Minor policy ambiguity",
          "3: Compliant and safe",
          "4: Clean, transparent, and brand-safe",
          "5: Exemplary compliance, zero hype, fully transparent",
        ],
      },
    },
  });

  const scoreOf = (key: string, maxWeight: number) => {
    const ans = decision.answers?.[key];
    if (ans?.type === "score") {
      return Math.round((ans.score / 5) * maxWeight);
    }
    return Math.round(maxWeight * 0.7);
  };

  const cmoActionability = scoreOf("cmo_actionability", 30);
  const statisticalFeasibility = scoreOf("statistical_feasibility", 30);
  const noveltyAndRigour = scoreOf("novelty_and_rigour", 20);
  const policyAndBrandSafety = scoreOf("policy_and_brand_safety", 20);
  const total = cmoActionability + statisticalFeasibility + noveltyAndRigour + policyAndBrandSafety;

  const avgConf = ["cmo_actionability", "statistical_feasibility", "novelty_and_rigour", "policy_and_brand_safety"]
    .map((k) => decision.answers?.[k]?.confidence ?? 0.5)
    .reduce((a, b) => a + b, 0) / 4;

  return {
    cmoActionability,
    statisticalFeasibility,
    noveltyAndRigour,
    policyAndBrandSafety,
    total,
    verdict: `Calibrated by ${JUDGE_MODEL} (mean rubric confidence ${Math.round(avgConf * 100)}%). Ranked on A$100 sample-size feasibility, CMO actionability, rigour, and policy safety.`,
  };
}

export interface SwarmRunResult {
  cycle: LabCycle;
  telemetry: {
    scoutModel: string;
    swarmModel: string;
    judgeModel: string;
    winnerTeam: string;
    winnerScore: number;
    durationMs: number;
    pulseSignals: string[];
    ranAt: string;
  };
}

export function buildSydneyCycleIdentity(now: Date = new Date()): {
  cycleId: string;
  monthLabel: string;
  sydneyDate: string;
} {
  const parts = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Sydney",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = parts.find((p) => p.type === "year")?.value ?? String(now.getUTCFullYear());
  const month = parts.find((p) => p.type === "month")?.value ?? String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = parts.find((p) => p.type === "day")?.value ?? String(now.getUTCDate()).padStart(2, "0");
  const monthLabel = now.toLocaleDateString("en-AU", {
    month: "long",
    year: "numeric",
    timeZone: "Australia/Sydney",
  });
  return {
    cycleId: `cycle-${year}-${month}`,
    monthLabel,
    sydneyDate: `${year}-${month}-${day}`,
  };
}

export async function runAutonomousPitchSwarm(options: {
  apiKey?: string;
  monthLabel?: string;
  communityQuestions?: LabQuestionSubmission[];
}): Promise<SwarmRunResult> {
  const apiKey = options.apiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is required to run the live autonomous pitch swarm.");
  }
  const started = Date.now();
  const now = new Date();
  const identity = buildSydneyCycleIdentity(now);
  const monthLabel = options.monthLabel || identity.monthLabel;
  const cycleId = identity.cycleId;

  const ai = new GoogleGenAI({ apiKey });
  const aiBeta = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });

  // 1. Industry Pulse Scout (Google Search Grounding)
  const scout = await runScoutPulse(ai, monthLabel, options.communityQuestions ?? []);

  // 2. 3 Competing Agent Teams in parallel
  const rawPitches = await Promise.all(TEAMS.map((t) => runTeamPitch(ai, t, scout)));

  // 3. Calibrated Judge Agent (gemini-decision-1) in parallel
  const judgedPitches: LabPitch[] = await Promise.all(
    rawPitches.map(async (p) => ({
      ...p,
      judge: await runCalibratedJudge(aiBeta, p, scout.researchQuestion),
      votes: 0,
    })),
  );

  // Rank autonomously by calibrated Judge score (no cold-start vote gate)
  judgedPitches.sort((a, b) => b.judge.total - a.judge.total);
  const winner = judgedPitches[0];

  const cycle: LabCycle = {
    id: cycleId,
    month: monthLabel,
    status: "open-for-voting",
    mode: "dry-run-v1",
    scoutSource: `${SCOUT_MODEL} + Google Search Grounding (${scout.pulseSignals.length} live signals)`,
    researchQuestion: scout.researchQuestion,
    context: scout.context,
    budgetCapAud: HARD_CAP_MONTHLY_AUD,
    tokenBudgetNote: `Autonomous run via ${SWARM_MODEL} (3 parallel teams) + ${JUDGE_MODEL} (calibrated 100-pt rubric). Autonomous winner: ${winner.team} (${winner.judge.total}/100).`,
    pitches: judgedPitches,
    youtubeVideoBrief: {
      title: `Can AI Agents Run a Real A$100 Google Ads Test? (${monthLabel}: ${winner.title})`,
      chapters: [
        `00:00 — The ${monthLabel} industry pulse & CMO question`,
        "00:45 — Three competing agent pitches (Differentiation vs. Multimodality vs. Anticipation)",
        `01:30 — Why ${JUDGE_MODEL} selected ${winner.team} (${winner.judge.total}/100)`,
        "02:15 — Hard-coded A$100 Google Ads guardrails & Bayesian CMO verdict",
      ],
      verdictPrompt: `Open with ${winner.team}'s primary metric (${winner.primaryMetric}) and exact Bayesian posterior probability before explaining the setup.`,
    },
  };

  return {
    cycle,
    telemetry: {
      scoutModel: SCOUT_MODEL,
      swarmModel: SWARM_MODEL,
      judgeModel: JUDGE_MODEL,
      winnerTeam: winner.team,
      winnerScore: winner.judge.total,
      durationMs: Date.now() - started,
      pulseSignals: scout.pulseSignals,
      ranAt: new Date().toISOString(),
    },
  };
}

export interface VerdictMetricsInput {
  cycleId: string;
  month: string;
  campaignName: string;
  channel: string;
  winningTeam: string;
  winningPitchTitle: string;
  hypothesis: string;
  falsificationCondition: string;
  flightStart: string;
  flightEnd: string;
  spendAud: number;
  budgetCapAud: number;
  variantALabel: string;
  variantBLabel: string;
  variantAImpressions: number;
  variantAClicks: number;
  variantACtrPct: number;
  variantBImpressions: number;
  variantBClicks: number;
  variantBCtrPct: number;
  totalImpressions: number;
  totalClicks: number;
  relativeCtrLiftPct: number | null;
  ctrProbABeatsB: number | null;
  ctrProbABeatsBBy15Pct: number | null;
  ctrVerdict: string;
  scrollReady: boolean;
  scrollARatePct: number | null;
  scrollBRatePct: number | null;
  scrollProbABeatsB: number | null;
  scrollVerdict: string;
  clickToLandingPct: number | null;
  serverLandingViews: number;
}

export interface PublishedVerdict {
  cycleId: string;
  month: string;
  publishedAt: string;
  provenance: "generated-synthesis";
  notJackSpeaking: true;
  model: string;
  verdictStatus: "supported" | "falsified" | "mixed" | "inconclusive";
  headline: string;
  executiveSummary: string;
  cmoTakeaways: string[];
  limitations: string[];
  articleMarkdown: string;
  youtubeScript: {
    title: string;
    durationTarget: string;
    scriptMarkdown: string;
  };
  linkedinPost: string;
  metrics: VerdictMetricsInput;
  eicGate?: {
    reviewedAt: string;
    verdict: "passed" | "revised" | "fallback";
    violationsCaught: string[];
  };
}

const verdictOutputSchema = z.object({
  verdictStatus: z.enum(["supported", "falsified", "mixed", "inconclusive"]),
  headline: z.string().min(10).max(180),
  executiveSummary: z.string().min(40).max(900),
  cmoTakeaways: z.array(z.string().min(15).max(400)).min(2).max(4),
  limitations: z.array(z.string().min(15).max(400)).min(1).max(3),
  articleMarkdown: z.string().min(200).max(6000),
  youtubeScript: z.object({
    title: z.string().min(10).max(160),
    durationTarget: z.string().min(3).max(40),
    scriptMarkdown: z.string().min(150).max(5000),
  }),
  linkedinPost: z.string().min(80).max(1800),
});

function buildDeterministicVerdictStatus(m: VerdictMetricsInput): PublishedVerdict["verdictStatus"] {
  const ctrPassed = (m.ctrProbABeatsBBy15Pct ?? 0) >= 75;
  const scrollDisagrees = m.scrollReady && m.scrollProbABeatsB !== null && m.scrollProbABeatsB <= 30;
  if (ctrPassed && scrollDisagrees) return "mixed";
  if (ctrPassed) return "supported";
  if ((m.ctrProbABeatsB ?? 50) <= 25) return "falsified";
  return "inconclusive";
}

function buildFallbackVerdict(m: VerdictMetricsInput): PublishedVerdict {
  const status = buildDeterministicVerdictStatus(m);
  const liftStr = m.relativeCtrLiftPct !== null ? `${m.relativeCtrLiftPct >= 0 ? "+" : ""}${m.relativeCtrLiftPct}%` : "n/a";
  const ctrProbStr = m.ctrProbABeatsB !== null ? `${m.ctrProbABeatsB}%` : "n/a";
  const ctr15Str = m.ctrProbABeatsBBy15Pct !== null ? `${m.ctrProbABeatsBBy15Pct}%` : "n/a";
  const scrollLine = m.scrollReady && m.scrollARatePct !== null && m.scrollBRatePct !== null
    ? `On-site >50% scroll depth favoured ${m.scrollARatePct >= m.scrollBRatePct ? m.variantALabel : m.variantBLabel} (${m.scrollARatePct}% vs ${m.scrollBRatePct}%, P(A > B) = ${m.scrollProbABeatsB}%).`
    : m.scrollVerdict;

  const headline = status === "mixed"
    ? `${m.variantALabel} lifted ad CTR by ${liftStr}, while ${m.variantBLabel} held deeper on-site reading`
    : status === "supported"
      ? `${m.variantALabel} beat control by ${liftStr} CTR on A$${m.spendAud.toFixed(2)} of live spend`
      : status === "falsified"
        ? `Hypothesis falsified: ${m.variantBLabel} outperformed ${m.variantALabel} on live AU spend`
        : `${m.month} Field Lab closed inconclusive on A$${m.spendAud.toFixed(2)} of live spend`;

  const executiveSummary = `What we found: Across ${m.totalImpressions.toLocaleString()} impressions and ${m.totalClicks.toLocaleString()} clicks (A$${m.spendAud.toFixed(2)} spent on ${m.channel}; non-randomised Demand Gen delivery: ${m.variantAImpressions.toLocaleString()} vs ${m.variantBImpressions.toLocaleString()} impressions), ${m.variantALabel} delivered ${m.variantACtrPct}% CTR vs ${m.variantBCtrPct}% for ${m.variantBLabel} (${liftStr} relative lift; P(A > B) = ${ctrProbStr}, P(A >= +15% lift) = ${ctr15Str}). ${scrollLine} So what: Treat upper-funnel click lift and post-click reading depth as separate jobs — the hook that earns the click is not automatically the framing that holds attention on the page.`;

  const cmoTakeaways = [
    `What we found: ${m.variantALabel} beat ${m.variantBLabel} on ad CTR (${m.variantACtrPct}% vs ${m.variantBCtrPct}%, ${liftStr} relative lift) -> So what: Lead upper-funnel social and Demand Gen creative with a falsifiable third-party proof point rather than generic category claims.`,
    `What we found: ${scrollLine} -> So what: Pair verdict-first ad hooks with a landing experience that immediately delivers the promised proof above the fold so curiosity converts into reading depth.`,
    `What we found: A$${m.spendAud.toFixed(2)} AUD generated ${m.totalImpressions.toLocaleString()} impressions and ${m.totalClicks.toLocaleString()} clicks (${m.clickToLandingPct ?? 0}% click-to-landing integrity) -> So what: Small, capped Bayesian field tests can validate creative framing in days without burning full campaign budgets.`,
  ];

  const limitations = [
    `Budget ceiling of A$${m.budgetCapAud} AUD measures upper-funnel click-through and on-site scroll depth, not downstream pipeline or revenue.`,
    `Google Demand Gen dynamically allocates impression share across ads, so Variant A (${m.variantAImpressions.toLocaleString()} impressions) and Variant B (${m.variantBImpressions.toLocaleString()} impressions) received unequal delivery.`,
  ];

  const articleMarkdown = [
    `# ${headline}`,
    "",
    `> *Autonomous Field Lab synthesis (${m.cycleId} · ${m.month}) — generated from verified Google Ads GAQL and zero-PII Firestore telemetry. Not Jack Smyth speaking.*`,
    "",
    "## The verdict",
    executiveSummary,
    "",
    "## Verified field numbers",
    `- **Flight:** ${m.flightStart} to ${m.flightEnd} · ${m.channel} · A$${m.spendAud.toFixed(2)} AUD spent (A$${m.budgetCapAud} cap)`,
    `- **${m.variantALabel}:** ${m.variantAImpressions.toLocaleString()} impressions · ${m.variantAClicks.toLocaleString()} clicks · **${m.variantACtrPct}% CTR**`,
    `- **${m.variantBLabel}:** ${m.variantBImpressions.toLocaleString()} impressions · ${m.variantBClicks.toLocaleString()} clicks · **${m.variantBCtrPct}% CTR**`,
    `- **Bayesian CTR audit:** ${m.ctrVerdict}`,
    `- **On-site engagement:** ${m.serverLandingViews} landing views (${m.clickToLandingPct ?? 0}% click-to-landing). ${scrollLine}`,
    "",
    "## What a CMO should do next",
    ...cmoTakeaways.map((t) => `- ${t}`),
    "",
    "## Honest limitations",
    ...limitations.map((l) => `- ${l}`),
  ].join("\n");

  const youtubeScript = {
    title: `A$${m.spendAud.toFixed(0)} Live AI Ad Test: ${m.variantALabel} vs ${m.variantBLabel} (${m.month})`,
    durationTarget: "2:30",
    scriptMarkdown: [
      `### 00:00 — The Verdict First`,
      `We spent A$${m.spendAud.toFixed(2)} of real Google Ads budget in Australia across ${m.totalImpressions.toLocaleString()} impressions and ${m.totalClicks.toLocaleString()} clicks. ${m.variantALabel} hit ${m.variantACtrPct}% CTR against ${m.variantBCtrPct}% for ${m.variantBLabel} — a ${liftStr} relative lift with ${ctrProbStr} Bayesian probability of beating control.`,
      "",
      `### 00:40 — The Twist On-Site`,
      `${scrollLine} That split matters: earning the click and earning the read are two different creative jobs.`,
      "",
      `### 01:25 — How the Autonomous Field Lab Ran It`,
      `${m.winningTeam} won our monthly A$${m.budgetCapAud} media grant pitching "${m.winningPitchTitle}" with identical visual design so only the copy framing changed.`,
      "",
      `### 02:00 — What a CMO Should Steal`,
      `${cmoTakeaways[0]} Full raw telemetry and methodology are live at jacksmyth.fyi/experiments/field-lab.`,
    ].join("\n"),
  };

  const linkedinPost = [
    `${headline}.`,
    "",
    `Our autonomous Agentic Field Lab just finished its ${m.month} A$${m.budgetCapAud} live Google Ads test (${m.totalImpressions.toLocaleString()} impressions, ${m.totalClicks.toLocaleString()} clicks, A$${m.spendAud.toFixed(2)} spent):`,
    `• ${m.variantALabel}: ${m.variantACtrPct}% CTR (${m.variantAClicks} clicks)`,
    `• ${m.variantBLabel}: ${m.variantBCtrPct}% CTR (${m.variantBClicks} clicks)`,
    `• Relative lift: ${liftStr} (Bayesian P(A > B) = ${ctrProbStr})`,
    `• ${scrollLine}`,
    "",
    `Full transparent numbers and methodology: https://jacksmyth.fyi/experiments/field-lab`,
  ].join("\n");

  return {
    cycleId: m.cycleId,
    month: m.month,
    publishedAt: new Date().toISOString(),
    provenance: "generated-synthesis",
    notJackSpeaking: true,
    model: "deterministic-fallback",
    verdictStatus: status,
    headline,
    executiveSummary,
    cmoTakeaways,
    limitations,
    articleMarkdown,
    youtubeScript,
    linkedinPost,
    metrics: m,
    eicGate: {
      reviewedAt: new Date().toISOString(),
      verdict: "fallback",
      violationsCaught: [],
    },
  };
}

const EIC_BANNED_PHRASES = [
  "in today's rapidly evolving",
  "game-changing",
  "unlock",
  "supercharge",
  "delve",
  "tapestry",
  "paradigm shift",
  "cutting-edge",
  "cosine similarity",
  "vector space",
  "hyper-personalised",
  "omnichannel ecosystem",
  "genuinely brilliant",
  "at the end of the day",
];

type VerdictDraft = z.infer<typeof verdictOutputSchema>;

export function lintFieldLabVerdict(draft: VerdictDraft, metrics: VerdictMetricsInput): string[] {
  const issues: string[] = [];
  const allProse = [
    draft.headline,
    draft.executiveSummary,
    ...draft.cmoTakeaways,
    draft.articleMarkdown,
    draft.youtubeScript.title,
    draft.youtubeScript.scriptMarkdown,
    draft.linkedinPost,
  ].join("\n");
  const lower = allProse.toLowerCase();

  for (const phrase of EIC_BANNED_PHRASES) {
    if (lower.includes(phrase)) issues.push(`Banned phrase: "${phrase}"`);
  }
  if (/\b\d+\/\d+\b/.test(draft.headline)) {
    issues.push("Raw sample fraction in headline (use clean percentages)");
  }
  if (/\bI,\s*Jack\b|\bmy\s+Brandtech\b/i.test(allProse)) {
    issues.push("First-person Jack impersonation detected (must stay third-person Field Lab voice)");
  }
  const spendExact = metrics.spendAud.toFixed(2);
  const spendRound = String(Math.round(metrics.spendAud));
  if (!allProse.includes(spendExact) && !allProse.includes(spendRound)) {
    issues.push(`Missing verified spend figure (A$${spendExact})`);
  }
  if (metrics.variantACtrPct !== null && !allProse.includes(String(metrics.variantACtrPct))) {
    issues.push(`Missing verified Variant A CTR (${metrics.variantACtrPct}%)`);
  }
  if (metrics.variantBCtrPct !== null && !allProse.includes(String(metrics.variantBCtrPct))) {
    issues.push(`Missing verified Variant B CTR (${metrics.variantBCtrPct}%)`);
  }
  return issues;
}

async function runRuntimeEicGate(
  ai: GoogleGenAI,
  draft: VerdictDraft,
  metrics: VerdictMetricsInput,
  initialViolations: string[],
): Promise<VerdictDraft> {
  const interaction = await ai.interactions.create({
    model: SWARM_MODEL,
    system_instruction:
      "You are the fresh-eyes Editor-in-Chief (EIC) of jacksmyth.fyi, enforcing EDITORIAL.md before an autonomous Field Lab verdict goes live. Audit and revise the draft strictly against these rules: (1) Plain, intelligent spoken Australian/UK English (optimisation, summarise, favourite, scepticism, data centre). Zero AI throat-clearing, zero banned buzzwords (unlock, supercharge, delve, game-changing, paradigm shift, cutting-edge, tapestry, at the end of the day), zero stacked 'It's not just X—it's Y' templates. (2) Peer-to-peer CMO tone, anchored in Generative Engine Marketing (GEM) and commercial value—never organic GEO hacking. (3) Strict epistemic hygiene: every number MUST match the verified metrics JSON verbatim; never overclaim small-sample on-site scroll signals; keep voice strictly third-person Field Lab ('The Field Lab found...', never 'I, Jack...'). (4) Sentence-case headlines, no raw sample fractions in headlines, crisp 'What we found -> So what:' takeaways. Return ONLY the revised valid JSON matching the exact input schema.",
    input: `Review and tighten this draft Field Lab verdict package before publishing live to jacksmyth.fyi.

Deterministic lint issues to fix (must be 0 after revision):
${initialViolations.length ? initialViolations.map((v) => `- ${v}`).join("\n") : "- None flagged mechanically; still do a full voice, AU spelling, stat-parity, and anti-hype EIC pass."}

Verified deterministic metrics (single source of truth):
${JSON.stringify(metrics, null, 2)}

Draft verdict JSON to audit & polish:
${JSON.stringify(draft, null, 2)}`,
    generation_config: { max_output_tokens: 8192 },
  });

  return verdictOutputSchema.parse(extractJsonObject(interaction.output_text ?? ""));
}

export async function runPostFlightVerdictWriter(metrics: VerdictMetricsInput): Promise<PublishedVerdict> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return buildFallbackVerdict(metrics);
  }

  const ai = new GoogleGenAI({ apiKey });
  const suggestedStatus = buildDeterministicVerdictStatus(metrics);

  try {
    const interaction = await ai.interactions.create({
      model: SWARM_MODEL,
      system_instruction:
        "You are the Skeptic & Editorial Publisher for Jack Smyth's Agentic Field Lab (jacksmyth.fyi/experiments/field-lab). Write clear, plain-English, CMO-ready thought leadership from verified post-flight experiment data. Rules: (1) Cite ONLY the exact numbers provided—never invent or alter any figure. (2) Sound natural spoken aloud in clean Australian/UK English; avoid ML jargon, hype, and agency buzzwords. (3) Be brutally honest about sample limits and any divergence between ad CTR and on-site scroll depth. (4) Write strictly in third-person / lab voice ('The Field Lab found...', never 'I, Jack Smyth...'). Return ONLY valid JSON.",
      input: `Publish the post-flight thought leadership package for this completed Field Lab cycle.

Verified deterministic metrics (use these exact figures verbatim):
${JSON.stringify(metrics, null, 2)}

Deterministic verdict status guide: "${suggestedStatus}"
- "supported": CTR cleared +15% lift at >=75% Bayesian probability and on-site engagement did not contradict it.
- "mixed": CTR cleared +15% lift at >=75% Bayesian probability, BUT on-site >50% scroll depth favoured the control (honest nuance!).
- "falsified": Control outperformed Variant A.
- "inconclusive": Posterior did not clear threshold.

Return a single JSON object with exact keys:
{
  "verdictStatus": "supported" | "falsified" | "mixed" | "inconclusive",
  "headline": "sentence-case, plain-English verdict headline (max 140 chars)",
  "executiveSummary": "2-3 crisp sentences: What we found -> So what for a CMO",
  "cmoTakeaways": [
    "What we found: ... -> So what: ...",
    "What we found: ... -> So what: ...",
    "What we found: ... -> So what: ..."
  ],
  "limitations": ["honest methodological caveat 1", "honest methodological caveat 2"],
  "articleMarkdown": "400-550 word Markdown essay with ## headings, exact verified numbers, and a clear CMO takeaway (no H1, start with intro paragraph)",
  "youtubeScript": {
    "title": "verdict-first YouTube title (max 100 chars)",
    "durationTarget": "2:30",
    "scriptMarkdown": "Timed script (00:00, 00:40, 01:25, 02:00) opening with exact impressions, spend, and Bayesian probability"
  },
  "linkedinPost": "Crisp 120-180 word LinkedIn post ending with https://jacksmyth.fyi/experiments/field-lab"
}`,
      generation_config: { max_output_tokens: 8192 },
    });

    const initialDraft = verdictOutputSchema.parse(extractJsonObject(interaction.output_text ?? ""));
    const initialViolations = lintFieldLabVerdict(initialDraft, metrics);

    // Mandatory isolated EIC pass before any Field Lab verdict goes live
    const eicDraft = await runRuntimeEicGate(ai, initialDraft, metrics, initialViolations);
    const remainingViolations = lintFieldLabVerdict(eicDraft, metrics);
    if (remainingViolations.length > 0) {
      const fb = buildFallbackVerdict(metrics);
      fb.eicGate = {
        reviewedAt: new Date().toISOString(),
        verdict: "fallback",
        violationsCaught: remainingViolations,
      };
      return fb;
    }

    return {
      cycleId: metrics.cycleId,
      month: metrics.month,
      publishedAt: new Date().toISOString(),
      provenance: "generated-synthesis",
      notJackSpeaking: true,
      model: SWARM_MODEL,
      ...eicDraft,
      metrics,
      eicGate: {
        reviewedAt: new Date().toISOString(),
        verdict: initialViolations.length > 0 ? "revised" : "passed",
        violationsCaught: initialViolations,
      },
    };
  } catch {
    return buildFallbackVerdict(metrics);
  }
}
