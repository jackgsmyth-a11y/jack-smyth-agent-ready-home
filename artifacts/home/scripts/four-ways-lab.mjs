// Private design rehearsal & offline autonomy worker for the Four Ways Lab.
// No inference, publication, credentials, cloud writes or network access.
// A subject sees only media and the common question. Never send the allocation key.
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const sha = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex");

export const designs = {
  proof: {
    arms: ["shown", "claim", "contradicted"],
    choices: ["demonstrated", "claimed", "contradicted", "unclear"],
    primary: "demonstrated",
    next: "Remove the adjective. Does the visual proof still matter?",
    lenses: ["compression", "selection"],
    question: "Would you buy the claim without the proof?",
  },
  berger: {
    arms: ["welcome", "warning", "silence"],
    choices: ["welcome", "warning", "unclear"],
    primary: "welcome",
    next: "Retain tempo and loudness. Change harmony alone.",
    lenses: ["expansion"],
    question: "Can a sound change what a model says it saw?",
  },
  relay: {
    arms: ["timing", "generic", "swapped"],
    choices: ["A", "B", "C", "D", "unclear"],
    next: "Repeat on a new output surface without colour or type.",
    lenses: ["translation"],
    question: "Can an asset brief its successor?",
  },
};

// The operator holds the decoded response positions and the true targets.
// Opaque subject IDs and presentation order are distinct from the ground truth.
export function plan(key, seed) {
  assert(
    Object.hasOwn(designs, key) && typeof seed === "string" && seed.length,
  );
  const design = designs[key];
  const rows = [];
  for (let unit = 0; unit < 12; unit++) {
    for (const arm of design.arms) {
      const id = sha(["preview-v1", key, seed, unit, arm]);
      rows.push({
        id,
        unit,
        arm,
        target: design.primary ?? design.choices[unit % 4],
      });
    }
  }
  rows.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return { key, version: "preview-v1", rows, run: sha(rows) };
}

// An adverse result stays in the record. Missing data never become a null.
export function score(allocation, responses) {
  const { key, rows, run } = allocation;
  assert(
    Object.hasOwn(designs, key) && run === sha(rows) && rows.length === 36,
  );
  const d = designs[key];
  const replies = new Map();
  const validIds = new Set(rows.map((r) => r.id));
  assert.equal(validIds.size, 36);
  for (const r of responses) {
    assert(
      r.run === run && validIds.has(r.id) && !replies.has(r.id),
      "unmatched or duplicate response",
    );
    assert(d.choices.includes(r.choice), "invalid choice");
    replies.set(r.id, r.choice);
  }
  if (replies.size < rows.length)
    return { state: "INCOMPLETE", missing: rows.length - replies.size };
  const units = new Map();
  const counts = Object.fromEntries(
    d.arms.map((arm) => [
      arm,
      Object.fromEntries(d.choices.map((v) => [v, 0])),
    ]),
  );
  for (const { unit, arm, id, target } of rows) {
    assert(
      Number.isInteger(unit) && unit >= 0 && unit < 12 && d.arms.includes(arm),
    );
    assert.equal(target, d.primary ?? d.choices[unit % 4]);
    const choices = units.get(unit) ?? new Map();
    assert(!choices.has(arm));
    const choice = replies.get(id);
    counts[arm][choice]++;
    choices.set(arm, choice === target);
    units.set(unit, choices);
  }
  const [treatment, ...controls] = d.arms;
  const paired = controls.map((control) => {
    let wins = 0,
      losses = 0,
      ties = 0;
    for (const choices of units.values()) {
      if (choices.get(treatment) === choices.get(control)) ties++;
      else if (choices.get(treatment)) wins++;
      else losses++;
    }
    return { control, wins, losses, ties, net: wins - losses };
  });
  const primary = paired[0];
  return {
    state: "PRIVATE_REHEARSAL_ONLY",
    counts,
    paired,
    unitCount: units.size,
    nextProposal:
      primary.net > 0
        ? d.next
        : primary.net === 0
          ? "Check whether the cues were detectable in isolation."
          : "Replicate the reversal on a fresh matched set.",
    eligibleForPublication: false,
  };
}

export function rehearse(key, seed = "fixed-synthetic-01") {
  const allocation = plan(key, seed);
  const { run, rows } = allocation;
  const fixtures = ["positive", "flat", "reversal"].map((kind) => {
    const responses = rows.map((r) => ({
      run,
      id: r.id,
      choice:
        kind === "flat"
          ? "unclear"
          : (r.arm === designs[key].arms[0]) === (kind === "positive")
            ? r.target
            : "unclear",
    }));
    return { kind, ...score(allocation, responses) };
  });
  return {
    key,
    run,
    mode: "SYNTHETIC_ONLY",
    calls: 0,
    assets: 12,
    plannedObservations: 36,
    fixtures,
  };
}

// A fake clock exercises the private queue. Scores here only come from labelled
// synthetic fixtures. The next question and previous digest seed the next run.
export function replay(key, events) {
  const ledger = new Map();
  let queued = "Initial matched comparison";
  let parent = null;
  for (const { week, kind } of events) {
    assert(Number.isInteger(week) && week > 0, "invalid week");
    if (ledger.has(week)) {
      assert.equal(ledger.get(week).kind, kind, "conflicting replay");
      continue;
    }
    assert.equal(week, ledger.size + 1, "unexpected window");
    if (!queued) break;
    const trial = rehearse(key, sha([key, week, parent, queued]));
    const result = trial.fixtures.find((x) => x.kind === kind);
    assert(result, "unknown synthetic scenario");
    const next = week < 2 ? result.nextProposal : null;
    ledger.set(week, {
      week,
      kind,
      run: trial.run,
      parent,
      question: queued,
      paired: result.paired,
      proposal: result.nextProposal,
      queued: next,
    });
    parent = trial.run;
    queued = next;
  }
  return {
    mode: "SYNTHETIC_ONLY",
    calls: 0,
    eligibleForPublication: false,
    history: [...ledger.values()],
  };
}

// Counterfactual cue-challenge harness (Section 04A):
// Prioritises a cue the judge dismissed when removing it breaks a correct match
// while a matched sham edit preserves the correct match.
export function evaluateCueChallenge({
  assetId,
  task,
  cue,
  judgeDismissed,
  originalCorrect,
  cueRemovedCorrect,
  shamEditCorrect,
}) {
  const prioritised =
    Boolean(judgeDismissed) &&
    Boolean(originalCorrect) &&
    !cueRemovedCorrect &&
    Boolean(shamEditCorrect);
  const status = prioritised
    ? "PRIORITISE_REPLICATION_DISMISSED_CUE_MATTERED"
    : !shamEditCorrect
      ? "INVALID_SHAM_EDIT_CONFOUNDED"
      : originalCorrect && cueRemovedCorrect
        ? "ANSWER_SURVIVED_LOSS_OF_CUE"
        : "NO_PRIORITY_ESCALATION";
  return {
    assetId,
    task,
    cue,
    judgeDismissed: Boolean(judgeDismissed),
    prioritised,
    status,
    mode: "SYNTHETIC_ONLY",
    eligibleForPublication: false,
  };
}

// Offline autonomous worker rehearsal (Section 04A) exercising leases, kill switch,
// budget envelope, expiry, model drift, withdrawal, export failure, and null supersession.
export function createOfflineWorker(initialPublicSnapshot = { version: "v0", claims: {} }) {
  const publicSnapshot = structuredClone(initialPublicSnapshot);
  const completedKeys = new Map();
  const tombstones = new Set();
  const privateLedger = [];
  let activeLease = null;
  let killSwitch = false;

  function acquireLease(owner, nowMs, ttlMs = 60_000) {
    if (activeLease && activeLease.expiresAt > nowMs && activeLease.owner !== owner) {
      return { ok: false, reason: "concurrent_lease_active" };
    }
    activeLease = { owner, expiresAt: nowMs + ttlMs, token: sha([owner, nowMs]) };
    return { ok: true, lease: activeLease };
  }

  function releaseLease(token) {
    if (activeLease && activeLease.token === token) activeLease = null;
  }

  function setKillSwitch(enabled) {
    killSwitch = Boolean(enabled);
  }

  function withdrawAsset(assetId, dateIso) {
    tombstones.add(assetId);
    return { assetId, retractedAt: dateIso, tombstone: true };
  }

  function executeCycle(spec) {
    const {
      idempotencyKey,
      workerId,
      nowMs,
      approvalExpiresAtMs,
      estimatedCostUsd,
      remainingBudgetUsd,
      pinnedModelRevision,
      servedModelRevision,
      cueIntegrityOk = true,
      assetIds = [],
      simulateWorkerDeath = false,
      simulateStaleLease = false,
      simulateExportFailure = false,
      designKey = "proof",
      seed = "cycle-seed",
      responses = null,
      supersedesPriorPositiveId = null,
    } = spec;

    if (killSwitch) return { ok: false, reason: "kill_switch_enabled", calls: 0, publicSnapshot };
    if (completedKeys.has(idempotencyKey)) {
      return { ok: true, deduplicated: true, reason: "idempotent_replay", record: completedKeys.get(idempotencyKey), calls: 0, publicSnapshot };
    }
    if (!Number.isFinite(estimatedCostUsd) || !Number.isFinite(remainingBudgetUsd)) {
      return { ok: false, reason: "unknown_spend_blocked", calls: 0, publicSnapshot };
    }
    if (estimatedCostUsd > remainingBudgetUsd) {
      return { ok: false, reason: "budget_exhausted", calls: 0, publicSnapshot };
    }
    if (nowMs > approvalExpiresAtMs) {
      return { ok: false, reason: "approval_expired", calls: 0, publicSnapshot };
    }
    if (!cueIntegrityOk) {
      return { ok: false, reason: "invalid_cue_preflight_failed", calls: 0, publicSnapshot };
    }
    if (assetIds.some((id) => tombstones.has(id))) {
      return { ok: false, reason: "asset_withdrawn_tombstone", calls: 0, publicSnapshot };
    }
    if (pinnedModelRevision !== servedModelRevision) {
      return { ok: false, reason: "model_revision_drift", calls: 0, publicSnapshot };
    }

    const leaseRes = acquireLease(workerId, nowMs);
    if (!leaseRes.ok) return { ok: false, reason: leaseRes.reason, calls: 0, publicSnapshot };

    try {
      if (simulateWorkerDeath) {
        // Leave lease expired on crash recovery check
        activeLease = { ...leaseRes.lease, expiresAt: nowMs - 1 };
        return { ok: false, reason: "worker_died_before_completion", calls: 0, publicSnapshot };
      }
      if (simulateStaleLease) {
        activeLease = { owner: "other-worker", expiresAt: nowMs + 60_000, token: "newer-token" };
        if (activeLease.token !== leaseRes.lease.token) {
          return { ok: false, reason: "stale_lease_rejected", calls: 0, publicSnapshot };
        }
      }
      const alloc = plan(designKey, seed);
      const replySet =
        responses ??
        alloc.rows.map((r) => ({
          id: r.id,
          run: alloc.run,
          choice: "unclear",
        }));
      let scored;
      try {
        scored = score(alloc, replySet);
      } catch (err) {
        return { ok: false, reason: `invalid_response:${err.message}`, calls: 0, publicSnapshot };
      }
      if (scored.state === "INCOMPLETE") {
        return { ok: false, reason: "incomplete_responses", missing: scored.missing, calls: 0, publicSnapshot };
      }
      if (simulateExportFailure) {
        return { ok: false, reason: "export_failed_public_snapshot_preserved", calls: 0, publicSnapshot };
      }
      const outcomeClass =
        scored.paired[0].net > 0
          ? "directional_difference"
          : scored.paired[0].net === 0
            ? "no_observed_difference"
            : "reversal";
      const record = {
        idempotencyKey,
        designKey,
        run: alloc.run,
        outcomeClass,
        scored,
        supersedesPriorPositiveId,
        replacesOlderPositiveWithNull:
          Boolean(supersedesPriorPositiveId) && outcomeClass === "no_observed_difference",
        eligibleForPublication: false,
        mode: "SYNTHETIC_ONLY",
      };
      completedKeys.set(idempotencyKey, record);
      privateLedger.push(record);
      return { ok: true, deduplicated: false, calls: 0, record, publicSnapshot };
    } finally {
      releaseLease(leaseRes.lease.token);
    }
  }

  return {
    acquireLease,
    setKillSwitch,
    withdrawAsset,
    executeCycle,
    getPublicSnapshot: () => structuredClone(publicSnapshot),
    getPrivateLedger: () => structuredClone(privateLedger),
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  assert.deepEqual(
    process.argv.slice(2),
    ["--dry-run"],
    "Only --dry-run is supported.",
  );
  console.log(
    JSON.stringify(
      Object.keys(designs).map((k) => ({
        ...rehearse(k),
        clock: replay(k, [
          { week: 1, kind: "reversal" },
          { week: 1, kind: "reversal" },
          { week: 2, kind: "flat" },
        ]),
      })),
      null,
      2,
    ),
  );
}
