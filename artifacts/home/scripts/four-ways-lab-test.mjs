import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_12_SLOTS,
  validateSlots,
} from "./multimodal-blindfold-pilot.mjs";
import {
  replay,
  plan,
  score,
  rehearse,
  designs,
  evaluateCueChallenge,
  createOfflineWorker,
} from "./four-ways-lab.mjs";
import {
  importBlindfoldSlot,
  importBlindfoldBatch,
  parseChannelField,
} from "./blindfold-importer.mjs";

const manifest = new URL(
  "../data/multimodal-blindfold-som-manifest.json",
  import.meta.url,
);
const sample = JSON.parse(readFileSync(manifest, "utf8"));

const valid = DEFAULT_12_SLOTS.map((s, i) => ({
  ...s,
  durationSec: i % 2 ? 15 : 60,
  youtubeUrl: "https://www.youtube.com/watch?v=" + String(i).padStart(11, "0"),
  verbatimTranscript: "Sample speech",
  onScreenText: "Sample text",
  metadata: { title: "Title", description: "" },
  review: {
    commercial: true,
    archetype: true,
    rights: true,
    textControl: true,
    freshness: true,
  },
}));
assert(validateSlots(valid).eligible);
assert(!validateSlots(DEFAULT_12_SLOTS).eligible);

for (const mutate of [
  (x) => x.pop(),
  (x) => (x[2].durationSec = 61),
  (x) => (x[1].durationSec = 14),
  (x) => (x[2].releaseYear = undefined),
  (x) => (x[0].review.rights = false),
  (x) => (x[0].id = x[1].id),
  (x) => (x[3].releaseYear = 2024),
  (x) => (x[0].youtubeUrl = "https://youtu.be/00000000001"),
  (x) => (x[0].verbatimTranscript = ""),
  (x) => (x[0].onScreenText = "[Paste exact text]"),
  (x) => (x[11].leakageControl2026 = false),
  (x) => {
    x[11].leakageControl2026 = false;
    x[1].leakageControl2026 = true;
    x[1].releaseYear = 2026;
  },
]) {
  const bad = structuredClone(valid);
  mutate(bad);
  assert(!validateSlots(bad).eligible);
}

const silent = structuredClone(valid);
silent[0].verbatimTranscript = "";
silent[0].review.noSpeech = true;
assert(validateSlots(silent).eligible);

const v = validateSlots(sample);
assert(!v.eligible, "Quarantined SoM creator manifest must fail v1.1 15-60s ad eligibility");

const runner = fileURLToPath(
  new URL("./multimodal-blindfold-pilot.mjs", import.meta.url),
);
const args = [runner, "--slots", fileURLToPath(manifest)];
const dry = spawnSync(process.execPath, [...args, "--dry-run"], {
  encoding: "utf8",
  env: {},
});
assert.equal(dry.status, 0);
assert(
  JSON.parse(dry.stdout).slots_manifest.every(
    (s) => s.readyForLiveRun === v.eligible,
  ),
);
if (!v.eligible) {
  const blocked = spawnSync(process.execPath, args, {
    encoding: "utf8",
    env: {},
  });
  assert.equal(blocked.status, 1);
  assert.match(blocked.stderr, /Ineligible blindfold manifest/);
}

// Three paired synthetic designs + two-cycle replay
for (const key of Object.keys(designs)) {
  const first = { week: 1, kind: "reversal" },
    second = { week: 2, kind: "flat" };
  const ledger = replay(key, [first, first, second]);
  assert.equal(ledger.history.length, 2);
  assert.equal(ledger.history[1].parent, ledger.history[0].run);
  assert.equal(ledger.history[1].question, ledger.history[0].proposal);
  assert.equal(ledger.history[1].queued, null);
  assert.notEqual(
    ledger.history[1].run,
    replay(key, [{ week: 1, kind: "positive" }, second]).history[1].run,
  );
  assert.deepEqual(ledger, replay(key, [first, second]));
  assert.throws(() => replay(key, [second]));
  assert.throws(() => replay(key, [first, { week: 1, kind: "positive" }]));
  const alloc = plan(key, "one");
  assert.deepEqual(alloc, plan(key, "one"));
  assert.notEqual(alloc.run, plan(key, "two").run);
  const rows = alloc.rows.map((r) => ({
    id: r.id,
    run: alloc.run,
    choice: "unclear",
  }));
  assert.equal(score(alloc, rows.slice(1)).state, "INCOMPLETE");
  assert.throws(() => score(alloc, [...rows, rows[0]]));
  assert.throws(() => score(alloc, [{ ...rows[0], choice: "false" }]));
  assert.throws(() => score(alloc, [{ ...rows[0], run: "foreign" }]));
  const f = rehearse(key).fixtures;
  assert.deepEqual(
    f.map((x) => x.paired[0].net),
    [12, 0, -12],
  );
  assert(f.every((x) => !x.eligibleForPublication && x.unitCount === 12));
  assert.equal(new Set(f.map((x) => x.nextProposal)).size, 3);
}

// Counterfactual cue challenge tests (Section 04A)
const cuePri = evaluateCueChallenge({
  assetId: "synthetic-container",
  task: "packaging recognition",
  cue: "square lid",
  judgeDismissed: true,
  originalCorrect: true,
  cueRemovedCorrect: false,
  shamEditCorrect: true,
});
assert.equal(cuePri.prioritised, true);
assert.equal(cuePri.status, "PRIORITISE_REPLICATION_DISMISSED_CUE_MATTERED");

const cueSurv = evaluateCueChallenge({
  assetId: "synthetic-container",
  task: "handle test",
  cue: "blue handle",
  judgeDismissed: true,
  originalCorrect: true,
  cueRemovedCorrect: true,
  shamEditCorrect: true,
});
assert.equal(cueSurv.prioritised, false);
assert.equal(cueSurv.status, "ANSWER_SURVIVED_LOSS_OF_CUE");

// Full offline worker autonomy & failure-mode rehearsal (Section 04A)
const basePub = { version: "reviewed-2026-12-10", claims: { proof: "positive-v1" } };
const worker = createOfflineWorker(basePub);
const baseSpec = {
  idempotencyKey: "week-1-proof",
  workerId: "worker-a",
  nowMs: 1_000_000,
  approvalExpiresAtMs: 2_000_000,
  estimatedCostUsd: 2.5,
  remainingBudgetUsd: 10,
  pinnedModelRevision: "gemini-4-neon@2026-12",
  servedModelRevision: "gemini-4-neon@2026-12",
  cueIntegrityOk: true,
  assetIds: ["asset-01"],
  designKey: "proof",
  seed: "autonomy-w1",
};

// 1. Concurrent lease collision
const active = worker.acquireLease("worker-other", baseSpec.nowMs, 60_000);
assert(active.ok);
const conc = worker.executeCycle(baseSpec);
assert(!conc.ok && conc.reason === "concurrent_lease_active");

// Wait past TTL & test worker death, stale lease, invalid cue, model drift, unknown spend, budget exhaustion, expiry, kill switch, withdrawal, export failure, incomplete/duplicate/out-of-order, and null replacing positive
const now2 = baseSpec.nowMs + 70_000;
const wDeath = worker.executeCycle({ ...baseSpec, nowMs: now2, simulateWorkerDeath: true });
assert(!wDeath.ok && wDeath.reason === "worker_died_before_completion");

const wStale = worker.executeCycle({ ...baseSpec, nowMs: now2 + 1000, simulateStaleLease: true });
assert(!wStale.ok && wStale.reason === "stale_lease_rejected");

const wBadCue = worker.executeCycle({ ...baseSpec, nowMs: now2 + 70_000, cueIntegrityOk: false });
assert(!wBadCue.ok && wBadCue.reason === "invalid_cue_preflight_failed");

const wDrift = worker.executeCycle({ ...baseSpec, nowMs: now2 + 70_000, servedModelRevision: "gemini-4-neon@2027-01" });
assert(!wDrift.ok && wDrift.reason === "model_revision_drift");

const wUnknownSpend = worker.executeCycle({ ...baseSpec, nowMs: now2 + 70_000, estimatedCostUsd: Number.NaN });
assert(!wUnknownSpend.ok && wUnknownSpend.reason === "unknown_spend_blocked");

const wBudget = worker.executeCycle({ ...baseSpec, nowMs: now2 + 70_000, remainingBudgetUsd: 1.0 });
assert(!wBudget.ok && wBudget.reason === "budget_exhausted");

const wExpired = worker.executeCycle({ ...baseSpec, nowMs: 3_000_000 });
assert(!wExpired.ok && wExpired.reason === "approval_expired");

worker.setKillSwitch(true);
const wKilled = worker.executeCycle({ ...baseSpec, nowMs: now2 + 70_000 });
assert(!wKilled.ok && wKilled.reason === "kill_switch_enabled");
worker.setKillSwitch(false);

worker.withdrawAsset("asset-retracted", "2026-12-13");
const wRetracted = worker.executeCycle({ ...baseSpec, nowMs: now2 + 70_000, assetIds: ["asset-retracted"] });
assert(!wRetracted.ok && wRetracted.reason === "asset_withdrawn_tombstone");

const wExportFail = worker.executeCycle({ ...baseSpec, nowMs: now2 + 70_000, simulateExportFailure: true });
assert(!wExportFail.ok && wExportFail.reason === "export_failed_public_snapshot_preserved");

// Missing response & duplicate response
const allocW1 = plan("proof", "autonomy-w1");
const allUnclear = allocW1.rows.map((r) => ({ id: r.id, run: allocW1.run, choice: "unclear" }));
const wIncomplete = worker.executeCycle({ ...baseSpec, nowMs: now2 + 70_000, responses: allUnclear.slice(1) });
assert(!wIncomplete.ok && wIncomplete.reason === "incomplete_responses");
const wDupResp = worker.executeCycle({ ...baseSpec, nowMs: now2 + 70_000, responses: [...allUnclear, allUnclear[0]] });
assert(!wDupResp.ok && wDupResp.reason.startsWith("invalid_response:"));

// Out-of-order valid response succeeds and replaces older positive with null; duplicate trigger replays idempotently
const reversedOrder = [...allUnclear].reverse();
const wOk = worker.executeCycle({
  ...baseSpec,
  nowMs: now2 + 70_000,
  responses: reversedOrder,
  supersedesPriorPositiveId: "positive-v1",
});
assert(wOk.ok && !wOk.deduplicated && wOk.record.replacesOlderPositiveWithNull === true);
const wReplay = worker.executeCycle({ ...baseSpec, nowMs: now2 + 71_000, responses: reversedOrder });
assert(wReplay.ok && wReplay.deduplicated && wReplay.calls === 0);
// Public snapshot remains 100% untouched by private rehearsal!
assert.deepEqual(worker.getPublicSnapshot(), basePub);

// Offline versioned blindfold importer tests (Section 03B)
const baseImp = {
  id: "slot-1",
  durationSec: 45,
  metadata: { title: "Spot 1", description: "Desc" },
  review: { rights: true, textControl: true },
  modelConfig: { model: "gemini-3.8-flash", rev: "2026-12" },
};
assert(importBlindfoldSlot({ ...baseImp, verbatimTranscript: "Plain speech", onScreenText: "Supers" }).ok);
// Timed segment arrays (preserving chronology + UTF-8 + speakers)
const segImp = importBlindfoldSlot({
  ...baseImp,
  verbatimTranscript: [
    { startSec: 12, endSec: 20, speaker: "B", text: "Café notes" },
    { startSec: 0, endSec: 11, speaker: "A", text: "First line" },
  ],
  onScreenText: JSON.stringify({ lines: ["Line 1", "Line 2"] }),
});
assert(segImp.ok && segImp.transcript.text.startsWith("A: First line\nB: Café notes"));
// Confirmed silence & confirmed no supers vs missing extraction
const silImp = importBlindfoldSlot({
  ...baseImp,
  verbatimTranscript: "",
  onScreenText: null,
  review: { rights: true, textControl: true, noSpeech: true, noSupers: true },
});
assert(silImp.ok && silImp.transcript.status === "CONFIRMED_SILENCE" && silImp.onScreenText.status === "NO_VISIBLE_TEXT");
const missImp = importBlindfoldSlot({ ...baseImp, verbatimTranscript: "", onScreenText: "" });
assert(!missImp.ok && missImp.transcript.status === "MISSING_EXTRACTION" && missImp.onScreenText.status === "MISSING_EXTRACTION");
// Malformed JSON, truncated JSON, unrecognised object shape, out-of-range timestamps, duplicate controls
assert.equal(parseChannelField("{bad json}", { durationSec: 30 }).status, "PARSER_ERROR");
assert.equal(parseChannelField('{"text": "cut off', { durationSec: 30 }).status, "PARSER_ERROR");
assert.equal(parseChannelField({ arbitrary: 123 }, { durationSec: 30 }).status, "PARSER_ERROR");
assert.equal(parseChannelField([{ startSec: 0, endSec: 99, text: "too late" }], { durationSec: 30 }).status, "PARSER_ERROR");
const dupBatch = importBlindfoldBatch([
  { ...baseImp, id: "a", verbatimTranscript: "Same", onScreenText: "Same" },
  { ...baseImp, id: "a", verbatimTranscript: "Same", onScreenText: "Same" },
]);
assert(!dupBatch.ok && dupBatch.errors.some((e) => e.includes("duplicate_control_payload")));
// Missing controls must block every mixed transcript batch.
for (let parsed = 0; parsed < 12; parsed++) {
  const mixed = Array.from({ length: 12 }, (_, idx) => ({
    ...baseImp,
    id: `m-${idx}`,
    verbatimTranscript: idx < parsed ? `Transcript ${idx}` : "",
    onScreenText: "",
  }));
  const mixedRes = importBlindfoldBatch(mixed);
  assert(!mixedRes.ok);
  assert.equal(mixedRes.results.filter((r) => r.transcript.status === "PARSED").length, parsed);
  assert.equal(mixedRes.results.filter((r) => r.transcript.status === "MISSING_EXTRACTION").length, 12 - parsed);
}

console.log(
  "PASS: manifest and blocked execution checks, three paired synthetic designs, 14 offline autonomy guards, blindfold importer edge cases, no external calls",
);
