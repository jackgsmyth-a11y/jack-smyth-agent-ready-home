#!/usr/bin/env node
/**
 * The Transcript Blindfold Test — Multimodal Incremental-Information Pilot
 * Protocol ID: exp-multimodal-increment (Living Lab · jacksmyth.fyi)
 *
 * Tests what native audiovisual ingestion on Gemini actually adds over a
 * blindfolded verbatim transcript + metadata control (paired with optional
 * Share of Model text baselines via SoM MCP), audited by gemini-decision-1
 * and exported for blind human verification.
 *
 * Zero external dependencies. Runs cleanly in --dry-run mode with no API keys.
 *
 * Usage:
 *   node artifacts/home/scripts/multimodal-blindfold-pilot.mjs --dry-run
 *   node artifacts/home/scripts/multimodal-blindfold-pilot.mjs \
 *     --slots ./my-12-ads.json \
 *     --som-baseline ./som-baselines.json \
 *     --out ./pilot-report.json
 *
 * Environment (live runs only):
 *   GEMINI_API_KEY       Required for live runs against generativelanguage.googleapis.com
 *   GEMINI_VIDEO_MODEL   Optional extraction model (default: gemini-2.5-pro)
 *   GEMINI_JUDGE_MODEL   Optional judge model (default: gemini-decision-1)
 */

import { createSign } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import process from "node:process";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_EXTRACTION_MODEL = process.env.GEMINI_VIDEO_MODEL || "gemini-2.5-pro";
const DEFAULT_JUDGE_MODEL = process.env.GEMINI_JUDGE_MODEL || "gemini-decision-1";

export const PROTOCOL_ID = "exp-multimodal-increment";
export const PROTOCOL_TITLE =
  "The Transcript Blindfold Test: Text-only vs. native audiovisual comprehension";

/**
 * Pre-seeded 12-slot template:
 * - 4 visual-comedy spots (1 fresh 2026 leakage control)
 * - 4 craft-emotion spots (1 fresh 2026 leakage control)
 * - 4 product-proof spots (1 fresh 2026 leakage control)
 *
 * Populate `youtubeUrl`, `verbatimTranscript`, `onScreenText`, and `metadata`
 * before running live (without --dry-run).
 */
export const DEFAULT_12_SLOTS = [
  // ---- Archetype 1: Visual Comedy (4 slots, incl. 1 fresh 2026 leakage control) ----
  {
    id: "vc-01",
    archetype: "visual-comedy",
    leakageControl2026: false,
    brand: "[TBD: Visual Comedy Brand 01]",
    campaignTitle: "[TBD: Sight-gag / deadpan visual punchline spot]",
    releaseYear: 2024,
    durationSec: 30,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_VC01",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },
  {
    id: "vc-02",
    archetype: "visual-comedy",
    leakageControl2026: false,
    brand: "[TBD: Visual Comedy Brand 02]",
    campaignTitle: "[TBD: Slapstick / background visual irony spot]",
    releaseYear: 2025,
    durationSec: 30,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_VC02",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },
  {
    id: "vc-03",
    archetype: "visual-comedy",
    leakageControl2026: false,
    brand: "[TBD: Visual Comedy Brand 03]",
    campaignTitle: "[TBD: Minimal-dialogue visual reveal spot]",
    releaseYear: 2025,
    durationSec: 45,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_VC03",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },
  {
    id: "vc-04-2026",
    archetype: "visual-comedy",
    leakageControl2026: true,
    brand: "[TBD: Fresh 2026 Leakage Control — Visual Comedy]",
    campaignTitle: "[TBD: Post-cutoff 2026 comedy commercial]",
    releaseYear: 2026,
    durationSec: 30,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_VC04_2026",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },

  // ---- Archetype 2: Craft & Emotion (4 slots, incl. 1 fresh 2026 leakage control) ----
  {
    id: "ce-01",
    archetype: "craft-emotion",
    leakageControl2026: false,
    brand: "[TBD: Craft/Emotion Brand 01]",
    campaignTitle: "[TBD: Wordless or sparse-VO cinematic brand film]",
    releaseYear: 2024,
    durationSec: 60,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_CE01",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },
  {
    id: "ce-02",
    archetype: "craft-emotion",
    leakageControl2026: false,
    brand: "[TBD: Craft/Emotion Brand 02]",
    campaignTitle: "[TBD: Sound-design & pacing-led emotional spot]",
    releaseYear: 2025,
    durationSec: 45,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_CE02",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },
  {
    id: "ce-03",
    archetype: "craft-emotion",
    leakageControl2026: false,
    brand: "[TBD: Craft/Emotion Brand 03]",
    campaignTitle: "[TBD: Art direction / tactile heritage craft spot]",
    releaseYear: 2025,
    durationSec: 30,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_CE03",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },
  {
    id: "ce-04-2026",
    archetype: "craft-emotion",
    leakageControl2026: true,
    brand: "[TBD: Fresh 2026 Leakage Control — Craft/Emotion]",
    campaignTitle: "[TBD: Post-cutoff 2026 craft/emotion film]",
    releaseYear: 2026,
    durationSec: 45,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_CE04_2026",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },

  // ---- Archetype 3: Product Proof (4 slots, incl. 1 fresh 2026 leakage control) ----
  {
    id: "pp-01",
    archetype: "product-proof",
    leakageControl2026: false,
    brand: "[TBD: Product Proof Brand 01]",
    campaignTitle: "[TBD: Physical durability / torture-test demonstration]",
    releaseYear: 2024,
    durationSec: 30,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_PP01",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },
  {
    id: "pp-02",
    archetype: "product-proof",
    leakageControl2026: false,
    brand: "[TBD: Product Proof Brand 02]",
    campaignTitle: "[TBD: Side-by-side visual performance demo]",
    releaseYear: 2025,
    durationSec: 30,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_PP02",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },
  {
    id: "pp-03",
    archetype: "product-proof",
    leakageControl2026: false,
    brand: "[TBD: Product Proof Brand 03]",
    campaignTitle: "[TBD: Tactile form-factor / UI / sensory demonstration]",
    releaseYear: 2025,
    durationSec: 30,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_PP03",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },
  {
    id: "pp-04-2026",
    archetype: "product-proof",
    leakageControl2026: true,
    brand: "[TBD: Fresh 2026 Leakage Control — Product Proof]",
    campaignTitle: "[TBD: Post-cutoff 2026 physical product demo]",
    releaseYear: 2026,
    durationSec: 30,
    youtubeUrl: "https://www.youtube.com/watch?v=PLACEHOLDER_PP04_2026",
    verbatimTranscript: "[Paste verbatim spoken transcript with zero visual stage directions.]",
    onScreenText: "[Paste exact on-screen supers / end-frame lockup text only.]",
    metadata: { title: "[YouTube title]", description: "[YouTube description]" },
  },
];

const EXTRACTION_RUBRIC_PROMPT = [
  "You are participating in a controlled brand-comprehension evaluation.",
  "Extract ONLY concrete, positioning-relevant brand attributes supported strictly by the provided input.",
  "Do NOT invent details from outside memory, and do NOT pad with trivial scene filler (e.g. 'person wears a blue shirt').",
  "Return ONLY valid JSON matching this exact schema:",
  JSON.stringify(
    {
      positioning_summary: "string (<= 2 sentences)",
      buying_job_or_occasion: "string",
      tonal_distinctiveness: "string",
      claims: [
        {
          claim_id: "c1",
          attribute: "concise brand/product/tonal attribute",
          evidence_modality: "spoken_text | on_screen_text | visual_frame | audio_non_speech | combined",
          timestamp_mm_ss: "MM:SS or null (required for visual_frame / audio_non_speech)",
          evidence_note: "brief observable grounding from the input",
        },
      ],
    },
    null,
    2,
  ),
].join("\n\n");

export const JUDGE_VERIFICATION_SCHEMA = {
  type: "object",
  required: ["slot_id", "judged_claims", "summary_counts"],
  properties: {
    slot_id: { type: "string" },
    judged_claims: {
      type: "array",
      items: {
        type: "object",
        required: [
          "claim_id",
          "attribute",
          "bucket",
          "timestamp_mm_ss",
          "brand_positioning_relevant",
          "rationale",
        ],
        properties: {
          claim_id: { type: "string" },
          attribute: { type: "string" },
          bucket: {
            type: "string",
            enum: [
              "verbatim_from_text",
              "verifiable_audiovisual_increment",
              "unsupported_or_hallucinated",
            ],
          },
          timestamp_mm_ss: { type: ["string", "null"] },
          brand_positioning_relevant: { type: "boolean" },
          rationale: { type: "string" },
        },
      },
    },
    summary_counts: {
      type: "object",
      required: [
        "verbatim_from_text",
        "verifiable_audiovisual_increment",
        "unsupported_or_hallucinated",
      ],
      properties: {
        verbatim_from_text: { type: "integer", minimum: 0 },
        verifiable_audiovisual_increment: { type: "integer", minimum: 0 },
        unsupported_or_hallucinated: { type: "integer", minimum: 0 },
      },
    },
  },
};

export function buildArmAPayload(slot, somBaseline = null) {
  const inputBlock = [
    `ARM A — TRANSCRIPT BLINDFOLD (TEXT-ONLY CONTROL)`,
    `Slot ID: ${slot.id} | Archetype: ${slot.archetype}`,
    `Metadata Title: ${slot.metadata?.title || ""}`,
    `Metadata Description: ${slot.metadata?.description || ""}`,
    `On-Screen Text / Supers:\n${slot.onScreenText || "(none)"}`,
    `Verbatim Spoken Transcript:\n${slot.verbatimTranscript || "(none)"}`,
    ...(somBaseline
      ? [`Share of Model Text Baseline Context (for provenance tracking only):\n${JSON.stringify(somBaseline)}`]
      : []),
  ].join("\n\n");

  return {
    contents: [
      {
        role: "user",
        parts: [{ text: `${EXTRACTION_RUBRIC_PROMPT}\n\n---\n\n${inputBlock}` }],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json",
    },
  };
}

export function buildArmBPayload(slot) {
  return {
    contents: [
      {
        role: "user",
        parts: [
          {
            fileData: {
              mimeType: "video/mp4",
              fileUri: slot.youtubeUrl,
            },
          },
          {
            text: `${EXTRACTION_RUBRIC_PROMPT}\n\n---\n\nARM B — NATIVE AUDIOVISUAL (Slot ID: ${slot.id} | Archetype: ${slot.archetype}). Inspect frames, pacing, sound design, and dialogue directly. Provide exact MM:SS timestamps for every visual or non-speech audio cue.`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json",
    },
  };
}

export function buildJudgePayload(slot, armAExtraction, armBExtraction, somBaseline = null) {
  const judgePrompt = [
    "You are the strict verification judge (gemini-decision-1) for The Transcript Blindfold Test.",
    "Audit every claim extracted in Arm B (Native Audiovisual) against Arm A (Transcript Blindfold) and the raw video.",
    "Classify each Arm B claim into EXACTLY ONE bucket:",
    "1. verbatim_from_text — already stated or directly entailed by Arm A's spoken transcript, on-screen captions, metadata, or SoM text baseline.",
    "2. verifiable_audiovisual_increment — genuinely visible/audible in the video at the cited MM:SS timestamp, ABSENT from Arm A text, AND brand_positioning_relevant=true (reject trivial filler like clothing colour).",
    "3. unsupported_or_hallucinated — not observable in the video, wrong timestamp, over-interpreted mind-reading, or leaked from outside brand memory rather than the clip.",
    "Return ONLY valid JSON matching:",
    JSON.stringify(JUDGE_VERIFICATION_SCHEMA.properties, null, 2),
  ].join("\n\n");

  return {
    contents: [
      {
        role: "user",
        parts: [
          {
            fileData: {
              mimeType: "video/mp4",
              fileUri: slot.youtubeUrl,
            },
          },
          {
            text: [
              judgePrompt,
              `Slot: ${slot.id} (${slot.archetype}, leakageControl2026=${Boolean(slot.leakageControl2026)})`,
              `Arm A Raw Text Control:\n${JSON.stringify({ transcript: slot.verbatimTranscript, onScreenText: slot.onScreenText, metadata: slot.metadata }, null, 2)}`,
              `Arm A Extracted Claims:\n${JSON.stringify(armAExtraction, null, 2)}`,
              `Arm B Extracted Claims:\n${JSON.stringify(armBExtraction, null, 2)}`,
              ...(somBaseline ? [`SoM MCP Text Baseline:\n${JSON.stringify(somBaseline, null, 2)}`] : []),
            ].join("\n\n"),
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.0,
      responseMimeType: "application/json",
    },
  };
}

/**
 * Pre-registered falsification gate (matches lab-protocol.ts `exp-multimodal-increment`):
 * - avg verifiable timestamped audiovisual increments per asset < 1.0 -> PUBLISH NULL
 * - OR total unsupported/hallucinated claims > total verifiable increments -> PUBLISH NULL
 */
export function evaluateFalsificationGate(slotJudgments) {
  const evaluated = slotJudgments.length;
  let totalVerbatim = 0;
  let totalVerifiableIncrements = 0;
  let totalHallucinations = 0;

  for (const j of slotJudgments) {
    const claims = Array.isArray(j.judged_claims) ? j.judged_claims : [];
    for (const c of claims) {
      if (c.bucket === "verbatim_from_text") {
        totalVerbatim += 1;
      } else if (
        c.bucket === "verifiable_audiovisual_increment" &&
        c.brand_positioning_relevant === true &&
        typeof c.timestamp_mm_ss === "string" &&
        /^\d{1,2}:\d{2}$/.test(c.timestamp_mm_ss.trim())
      ) {
        totalVerifiableIncrements += 1;
      } else {
        totalHallucinations += 1;
      }
    }
  }

  const avgIncrementsPerAsset = evaluated > 0 ? Number((totalVerifiableIncrements / evaluated).toFixed(3)) : 0;
  const failsIncrementFloor = avgIncrementsPerAsset < 1.0;
  const failsHallucinationCap = totalHallucinations > totalVerifiableIncrements;
  const publishNull = evaluated === 0 || failsIncrementFloor || failsHallucinationCap;

  const reasons = [];
  if (evaluated === 0) reasons.push("no_evaluated_slots");
  if (failsIncrementFloor) reasons.push(`avg_verifiable_increments (${avgIncrementsPerAsset}) < 1.0 floor`);
  if (failsHallucinationCap) {
    reasons.push(`hallucinations (${totalHallucinations}) > verifiable_increments (${totalVerifiableIncrements})`);
  }

  return {
    evaluatedSlots: evaluated,
    totalVerbatimFromText: totalVerbatim,
    totalVerifiableIncrements,
    totalUnsupportedOrHallucinated: totalHallucinations,
    avgVerifiableIncrementsPerAsset: avgIncrementsPerAsset,
    hallucinationToIncrementRatio:
      totalVerifiableIncrements > 0
        ? Number((totalHallucinations / totalVerifiableIncrements).toFixed(3))
        : null,
    publishNull,
    decision: publishNull
      ? "FALSIFIED_PUBLISH_NULL"
      : "PASSED_PILOT_GATE_PENDING_BLIND_HUMAN_REVIEW",
    reasons,
  };
}

// Metadata checks cannot establish rights, genre or transcript fidelity.
// A reviewer must explicitly attest those checks against the frozen materials.
export function validateSlots(slots) {
  if (!Array.isArray(slots) || !slots.length) throw new Error("Expected a non-empty array of spots");
  const counts = { "visual-comedy": 0, "craft-emotion": 0, "product-proof": 0 };
  const fresh = { ...counts };
  const errors = [];
  const ids = new Set(), videos = new Set(), placeholderIds = [];
  for (const slot of slots) {
    const { id, archetype, durationSec, youtubeUrl, releaseYear, leakageControl2026 } = slot;
    const fail = (reason) => errors.push({ id: id ?? null, reason });
    if (typeof id !== "string" || !id.trim() || ids.has(id.trim())) fail("missing_or_duplicate_id");
    else ids.add(id.trim());
    if (!Number.isFinite(durationSec) || durationSec < 15 || durationSec > 60) fail("outside_15_to_60_seconds");
    if (!Number.isInteger(releaseYear) || typeof leakageControl2026 !== "boolean") fail("invalid_date_or_control");
    if (leakageControl2026 && releaseYear !== 2026) fail("wrong_control_year");
    if (!Object.hasOwn(counts, archetype)) fail("unknown_archetype");
    else {
      counts[archetype]++;
      if (leakageControl2026 === true && releaseYear === 2026) fresh[archetype]++;
    }
    if (!youtubeUrl || String(youtubeUrl).includes("PLACEHOLDER_")) placeholderIds.push(id);
    let videoId;
    try {
      const u = new URL(youtubeUrl);
      if (u.protocol === "https:" && !u.username && !u.password && !u.port) {
        if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(u.hostname)) {
          videoId = u.pathname === "/watch" && u.searchParams.getAll("v").length === 1
            ? u.searchParams.get("v") : u.pathname.match(/^\/(?:shorts|embed)\/([\w-]{11})$/)?.[1];
        } else if (u.hostname === "youtu.be") videoId = u.pathname.slice(1);
      }
    } catch { /* invalid URL below */ }
    if (!/^[\w-]{11}$/.test(videoId ?? "") || videos.has(videoId) || placeholderIds.includes(id))
      fail("invalid_or_duplicate_video");
    else videos.add(videoId);
    if (slot.review?.commercial !== true || slot.review?.rights !== true ||
        slot.review?.archetype !== true || slot.review?.textControl !== true ||
        (leakageControl2026 && slot.review?.freshness !== true)) fail("review_missing");
    const fields = [slot.verbatimTranscript, slot.onScreenText, slot.metadata?.title, slot.metadata?.description];
    if (fields.some(x => typeof x !== "string" || /^\s*\[(Paste|TBD|YouTube)/i.test(x)) ||
        !slot.metadata?.title?.trim() ||
        (!slot.verbatimTranscript?.trim() && slot.review?.noSpeech !== true) ||
        (!slot.onScreenText?.trim() && slot.review?.noSupers !== true)) fail("unverified_text_control");
  }
  const balanced4x3 = slots.length === 12 && Object.values(counts).every(n => n === 4);
  const hasRequired3LeakageControls = Object.values(fresh).every(n => n === 1);
  if (!balanced4x3) errors.push({ reason: "unbalanced_archetypes" });
  if (!hasRequired3LeakageControls) errors.push({ reason: "need_one_fresh_control_per_archetype" });
  return {
    totalSlots: slots.length,
    archetypeCounts: counts,
    balanced4x3,
    leakageControl2026Count: slots.filter(s => s.leakageControl2026 === true).length,
    hasRequired3LeakageControls,
    placeholderIds,
    errors,
    eligible: errors.length === 0,
  };
}

function parseJsonResponse(rawText) {
  const trimmed = String(rawText || "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(candidate);
}

let cachedVertexAuth = null;
async function getVertexAuth() {
  if (cachedVertexAuth && Date.now() < cachedVertexAuth.expiresAt) return cachedVertexAuth;
  const raw = process.env.GCP_SA_KEY_JSON;
  if (!raw) throw new Error("GCP_SA_KEY_JSON is required for --vertex mode.");
  const sa = JSON.parse(raw);
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const claim = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/cloud-platform",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  ).toString("base64url");
  const sig = createSign("RSA-SHA256").update(`${header}.${claim}`).sign(sa.private_key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claim}.${sig}`,
    }),
  });
  const tok = await res.json();
  if (!res.ok || !tok.access_token) {
    throw new Error(`Vertex OAuth failed: ${JSON.stringify(tok)}`);
  }
  cachedVertexAuth = {
    projectId: sa.project_id,
    accessToken: tok.access_token,
    expiresAt: Date.now() + 50 * 60 * 1000,
  };
  return cachedVertexAuth;
}

async function callGemini(model, auth, payload) {
  const backoffMs = [8_000, 20_000, 45_000, 75_000];
  for (let attempt = 0; attempt <= backoffMs.length; attempt++) {
    let url;
    const headers = { "content-type": "application/json" };
    if (auth.mode === "vertex") {
      const v = await getVertexAuth();
      url = `https://aiplatform.googleapis.com/v1/projects/${encodeURIComponent(v.projectId)}/locations/global/publishers/google/models/${encodeURIComponent(model)}:generateContent`;
      headers.authorization = `Bearer ${v.accessToken}`;
    } else {
      url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(auth.apiKey)}`;
    }
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(180_000),
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok) {
      const text = body?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      return parseJsonResponse(text);
    }
    const msg = body?.error?.message || `HTTP ${res.status}`;
    if ((res.status === 429 || res.status === 500 || res.status === 503) && attempt < backoffMs.length) {
      const wait = backoffMs[attempt];
      console.error(`  [retry ${attempt + 1}/${backoffMs.length}] ${model} HTTP ${res.status} — waiting ${wait / 1000}s...`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    throw new Error(`Gemini API (${auth.mode}:${model}) failed: ${msg}`);
  }
}

function parseCliArgs(argv) {
  const opts = {
    dryRun: false,
    vertex: false,
    help: false,
    slotsPath: null,
    somBaselinePath: null,
    outPath: null,
    model: DEFAULT_EXTRACTION_MODEL,
    judgeModel: DEFAULT_JUDGE_MODEL,
    transcribeModel: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--vertex") opts.vertex = true;
    else if (arg === "--help" || arg === "-h") opts.help = true;
    else if (arg === "--slots") opts.slotsPath = argv[++i];
    else if (arg === "--som-baseline") opts.somBaselinePath = argv[++i];
    else if (arg === "--out") opts.outPath = argv[++i];
    else if (arg === "--model") opts.model = argv[++i];
    else if (arg === "--judge-model") opts.judgeModel = argv[++i];
    else if (arg === "--transcribe-model") opts.transcribeModel = argv[++i];
    else throw new Error(`Unknown CLI argument: ${arg}`);
  }
  return opts;
}

function printHelp() {
  console.log(`
${PROTOCOL_TITLE} (${PROTOCOL_ID})

Usage:
  node artifacts/home/scripts/multimodal-blindfold-pilot.mjs --dry-run
  node artifacts/home/scripts/multimodal-blindfold-pilot.mjs --slots <slots.json> [--som-baseline <som.json>] [--out <report.json>]

Options:
  --dry-run               Validate 12-slot design, request payloads, and null gate without API keys or network calls.
  --slots <file.json>     JSON array of 12 populated commercial slots (default: built-in 12-slot template).
  --som-baseline <json>   Optional Share of Model MCP text-baseline JSON keyed by slot id or brand.
  --model <model-id>      Gemini extraction model for Arm A & Arm B (default: ${DEFAULT_EXTRACTION_MODEL}).
  --judge-model <id>      Judge model for claim classification (default: ${DEFAULT_JUDGE_MODEL}).
  --out <file.json>       Write structured JSON report + blind human review sheet to disk.
  -h, --help              Show this help text.
`.trim());
}

async function loadOptionalJson(filePath) {
  if (!filePath) return null;
  const raw = await readFile(filePath, "utf8");
  return JSON.parse(raw);
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const slots = (await loadOptionalJson(opts.slotsPath)) ?? DEFAULT_12_SLOTS;
  const somBaselines = (await loadOptionalJson(opts.somBaselinePath)) ?? null;
  const slotValidation = validateSlots(slots);

  if (!slotValidation.balanced4x3 || !slotValidation.hasRequired3LeakageControls) {
    console.warn("WARNING: Slot manifest deviates from pre-registered 4/4/4 + 3 fresh-2026 leakage-control design:", slotValidation);
  }

  if (opts.dryRun) {
    const sampleSlot = slots[0];
    const sampleSom = somBaselines ? somBaselines[sampleSlot.id] ?? somBaselines[sampleSlot.brand] ?? null : null;

    // Synthetic gate self-checks (clearly marked DRY_RUN_SELF_CHECK — never empirical findings)
    const gateCheckNull = evaluateFalsificationGate([
      {
        slot_id: "synthetic-null-check",
        judged_claims: [
          { claim_id: "c1", bucket: "verbatim_from_text", timestamp_mm_ss: null, brand_positioning_relevant: true },
          { claim_id: "c2", bucket: "unsupported_or_hallucinated", timestamp_mm_ss: "00:12", brand_positioning_relevant: false },
        ],
      },
    ]);
    const gateCheckPass = evaluateFalsificationGate([
      {
        slot_id: "synthetic-pass-check",
        judged_claims: [
          { claim_id: "c1", bucket: "verbatim_from_text", timestamp_mm_ss: null, brand_positioning_relevant: true },
          { claim_id: "c2", bucket: "verifiable_audiovisual_increment", timestamp_mm_ss: "00:14", brand_positioning_relevant: true },
          { claim_id: "c3", bucket: "verifiable_audiovisual_increment", timestamp_mm_ss: "00:22", brand_positioning_relevant: true },
        ],
      },
    ]);

    const dryRunReport = {
      protocol_id: PROTOCOL_ID,
      title: PROTOCOL_TITLE,
      run_mode: "DRY_RUN_NO_API_CALLS",
      epistemic_status: "NOT_YET_RUN",
      models: { extraction: opts.model, judge: opts.judgeModel },
      som_baseline_loaded: Boolean(somBaselines),
      slot_validation: slotValidation,
      pre_registered_falsification_gate: {
        min_avg_verifiable_increments_per_asset: 1.0,
        max_hallucination_to_increment_ratio: 1.0,
        rule: "If avg verifiable timestamped audiovisual increments < 1.0 OR hallucinations > verifiable increments -> publish null.",
      },
      sample_requests: {
        arm_a_endpoint: `${GEMINI_API_BASE}/${opts.model}:generateContent`,
        arm_a_payload: buildArmAPayload(sampleSlot, sampleSom),
        arm_b_endpoint: `${GEMINI_API_BASE}/${opts.model}:generateContent`,
        arm_b_payload: buildArmBPayload(sampleSlot),
        judge_endpoint: `${GEMINI_API_BASE}/${opts.judgeModel}:generateContent`,
        judge_schema_buckets: [
          "verbatim_from_text",
          "verifiable_audiovisual_increment",
          "unsupported_or_hallucinated",
        ],
      },
      falsification_gate_self_check: {
        warning: "SYNTHETIC_UNIT_CHECK_ONLY — not empirical data.",
        null_trigger_case: gateCheckNull,
        pass_case: gateCheckPass,
      },
      slots_manifest: slots.map((s) => ({
        id: s.id,
        archetype: s.archetype,
        leakageControl2026: Boolean(s.leakageControl2026),
        readyForLiveRun: slotValidation.eligible,
      })),
    };

    const output = JSON.stringify(dryRunReport, null, 2);
    if (opts.outPath) {
      await writeFile(opts.outPath, output + "\n", "utf8");
      console.log(`Dry-run manifest written to ${opts.outPath}`);
    } else {
      console.log(output);
    }
    return;
  }

  // Reject the whole batch before any credentials or external calls.
  if (!slotValidation.eligible) {
    console.error("Ineligible blindfold manifest. Use --dry-run to inspect errors.", slotValidation.errors);
    process.exitCode = 1;
    return;
  }

  // ---- Live execution path (requires --vertex + GCP_SA_KEY_JSON or GEMINI_API_KEY) ----
  const auth = opts.vertex
    ? { mode: "vertex" }
    : { mode: "apikey", apiKey: process.env.GEMINI_API_KEY };
  if (auth.mode === "apikey" && !auth.apiKey) {
    console.error("ERROR: GEMINI_API_KEY (or --vertex with GCP_SA_KEY_JSON) is required for live runs. Use --dry-run to verify without keys.");
    process.exitCode = 1;
    return;
  }

  const transcribeModel = opts.transcribeModel || opts.model;
  const buildVerbatimTranscribePayload = (slot) => ({
    contents: [
      {
        role: "user",
        parts: [
          { fileData: { mimeType: "video/mp4", fileUri: slot.youtubeUrl } },
          {
            text: [
              "Return ONLY valid JSON with two keys: verbatim_transcript and on_screen_text.",
              "1) verbatim_transcript: exact spoken dialogue/narration ONLY. ZERO visual stage directions, ZERO scene descriptions, ZERO facial/mood commentary.",
              "2) on_screen_text: exact literal titles, captions, price cards, or pack text shown on screen ONLY.",
            ].join("\n"),
          },
        ],
      },
    ],
    generationConfig: { temperature: 0.0, responseMimeType: "application/json" },
  });

  let existingById = new Map();
  if (opts.outPath) {
    try {
      const prev = JSON.parse(await readFile(opts.outPath, "utf8"));
      if (Array.isArray(prev?.slots)) {
        for (const s of prev.slots) {
          if (s?.slot_id && s?.judge) existingById.set(s.slot_id, s);
        }
      }
    } catch {
      // Fresh run
    }
  }

  const slotResults = [];
  const judgments = [];
  const buildReport = (statusLabel) => {
    const gateSummary = evaluateFalsificationGate(judgments);
    const leakageSubset = slotResults.filter((r) => Boolean(r.leakage_control_2026)).map((r) => r.judge);
    const leakageGateSummary = evaluateFalsificationGate(leakageSubset);
    return {
      protocol_id: PROTOCOL_ID,
      title: PROTOCOL_TITLE,
      run_mode: opts.vertex ? "LIVE_VERTEX_AI_RUN" : "LIVE_GEMINI_RUN",
      executed_at: new Date().toISOString(),
      models: { transcribe: transcribeModel, extraction: opts.model, judge: opts.judgeModel },
      epistemic_status: statusLabel,
      slot_validation: slotValidation,
      overall_gate: gateSummary,
      fresh_2026_leakage_control_gate: leakageGateSummary,
      blind_human_review_sheet: slotResults.flatMap((r) =>
        (r.arm_b?.claims || []).map((c) => ({
          slot_id: r.slot_id,
          youtube_url: r.youtube_url,
          claim_id: c.claim_id,
          attribute: c.attribute,
          cited_timestamp_mm_ss: c.timestamp_mm_ss ?? null,
          human_bucket: null,
          human_positioning_relevant: null,
          human_notes: "",
        })),
      ),
      slots: slotResults,
    };
  };

  for (const rawSlot of slots) {
    if (existingById.has(rawSlot.id)) {
      const cached = existingById.get(rawSlot.id);
      console.error(`[${rawSlot.id}] Resuming from saved checkpoint.`);
      slotResults.push(cached);
      judgments.push(cached.judge);
      continue;
    }
    let slot = rawSlot;
    if (!slot.verbatimTranscript || !slot.verbatimTranscript.trim()) {
      console.error(`[${slot.id}] Stage 0: Extracting strict verbatim speech + literal on-screen text via ${transcribeModel}...`);
      const tr = await callGemini(transcribeModel, auth, buildVerbatimTranscribePayload(slot));
      slot = {
        ...slot,
        verbatimTranscript: typeof tr.verbatim_transcript === "string" ? tr.verbatim_transcript : "",
        onScreenText: typeof tr.on_screen_text === "string" ? tr.on_screen_text : (slot.onScreenText || ""),
      };
    }
    const somBaseline = somBaselines ? somBaselines[slot.id] ?? somBaselines[slot.brand] ?? null : null;
    console.error(`[${slot.id}] Running Arm A (transcript blindfold) via ${opts.model}...`);
    const armA = await callGemini(opts.model, auth, buildArmAPayload(slot, somBaseline));
    console.error(`[${slot.id}] Running Arm B (native YouTube audiovisual) via ${opts.model}...`);
    const armB = await callGemini(opts.model, auth, buildArmBPayload(slot));
    console.error(`[${slot.id}] Auditing increments vs. hallucinations via ${opts.judgeModel}...`);
    const judge = await callGemini(opts.judgeModel, auth, buildJudgePayload(slot, armA, armB, somBaseline));

    judgments.push(judge);
    slotResults.push({
      slot_id: slot.id,
      archetype: slot.archetype,
      brand: slot.brand,
      category: slot.category,
      publish_date: slot.publishDate || null,
      leakage_control_2026: Boolean(slot.leakageControl2026),
      youtube_url: slot.youtubeUrl,
      creator_name: slot.creatorName || null,
      som_source_file: slot.somSourceFile || null,
      som_baseline_attached: Boolean(somBaseline),
      verbatim_transcript_chars: (slot.verbatimTranscript || "").length,
      on_screen_text_chars: (slot.onScreenText || "").length,
      arm_a: armA,
      arm_b: armB,
      judge,
    });
    if (opts.outPath) {
      await writeFile(opts.outPath, JSON.stringify(buildReport("IN_PROGRESS_CHECKPOINT"), null, 2) + "\n", "utf8");
    }
    // Small pacing gap to avoid Vertex 429 bursts
    await new Promise((r) => setTimeout(r, 2_500));
  }

  const report = buildReport("PENDING_BLIND_HUMAN_REVIEW");
  const gateSummary = report.overall_gate;

  const output = JSON.stringify(report, null, 2);
  if (opts.outPath) {
    await writeFile(opts.outPath, output + "\n", "utf8");
    console.log(`Live pilot report written to ${opts.outPath} (${gateSummary.decision})`);
  } else {
    console.log(output);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error("Pilot runner failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  });
}
