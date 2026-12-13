// Versioned offline importer for Transcript Blindfold control text (Section 03B).
// Handles plain strings, arrays of timed segments, documented transcript objects,
// and JSON encoded as a string. Rejects unrecognised shapes rather than stringifying
// arbitrary objects or silently downgrading to metadata-only.
import { createHash } from "node:crypto";

export const IMPORTER_VERSION = "blindfold-importer-v1.1";

function sha256Text(text) {
  return createHash("sha256").update(String(text), "utf8").digest("hex");
}

function normalizeSegments(segments, durationSec) {
  if (!Array.isArray(segments)) {
    return { ok: false, status: "PARSER_ERROR", reason: "segments_not_array" };
  }
  const normalized = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (!seg || typeof seg !== "object" || Array.isArray(seg)) {
      return { ok: false, status: "PARSER_ERROR", reason: `invalid_segment_${i}` };
    }
    const text = typeof seg.text === "string" ? seg.text : typeof seg.utterance === "string" ? seg.utterance : null;
    if (text === null) {
      return { ok: false, status: "PARSER_ERROR", reason: `missing_segment_text_${i}` };
    }
    const startSec =
      typeof seg.startSec === "number"
        ? seg.startSec
        : typeof seg.start === "number"
          ? seg.start
          : null;
    const endSec =
      typeof seg.endSec === "number"
        ? seg.endSec
        : typeof seg.end === "number"
          ? seg.end
          : null;
    if (startSec !== null && (!Number.isFinite(startSec) || startSec < 0)) {
      return { ok: false, status: "PARSER_ERROR", reason: `negative_start_${i}` };
    }
    if (endSec !== null && (!Number.isFinite(endSec) || endSec < 0)) {
      return { ok: false, status: "PARSER_ERROR", reason: `negative_end_${i}` };
    }
    if (startSec !== null && endSec !== null && endSec < startSec) {
      return { ok: false, status: "PARSER_ERROR", reason: `inverted_range_${i}` };
    }
    if (Number.isFinite(durationSec)) {
      if (startSec !== null && startSec > durationSec + 1) {
        return { ok: false, status: "PARSER_ERROR", reason: `out_of_range_start_${i}` };
      }
      if (endSec !== null && endSec > durationSec + 1) {
        return { ok: false, status: "PARSER_ERROR", reason: `out_of_range_end_${i}` };
      }
    }
    const speaker = typeof seg.speaker === "string" && seg.speaker.trim() ? seg.speaker.trim() : null;
    normalized.push({ index: i, startSec, endSec, speaker, text: text.trim() });
  }
  // Preserve chronological order if timestamps exist
  const hasAllStarts = normalized.every((s) => s.startSec !== null);
  if (hasAllStarts) {
    normalized.sort((a, b) => a.startSec - b.startSec || a.index - b.index);
  }
  const lines = [];
  let prevSpeaker = null;
  for (const seg of normalized) {
    if (!seg.text) continue;
    if (seg.speaker && seg.speaker !== prevSpeaker) {
      lines.push(`${seg.speaker}: ${seg.text}`);
      prevSpeaker = seg.speaker;
    } else {
      lines.push(seg.text);
    }
  }
  return { ok: true, text: lines.join("\n"), segments: normalized };
}

export function parseChannelField(raw, { durationSec, confirmedAbsent = false, channelName = "transcript" } = {}) {
  if (raw === null || raw === undefined) {
    if (confirmedAbsent) {
      return {
        ok: true,
        status: channelName === "transcript" ? "CONFIRMED_SILENCE" : "NO_VISIBLE_TEXT",
        text: "",
        sha256: sha256Text(""),
      };
    }
    return { ok: false, status: "MISSING_EXTRACTION", reason: `${channelName}_missing` };
  }

  let value = raw;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      if (confirmedAbsent) {
        return {
          ok: true,
          status: channelName === "transcript" ? "CONFIRMED_SILENCE" : "NO_VISIBLE_TEXT",
          text: "",
          sha256: sha256Text(""),
        };
      }
      return { ok: false, status: "MISSING_EXTRACTION", reason: `${channelName}_empty_without_absence_attestation` };
    }
    if (/^\s*\[(Paste|TBD|YouTube)/i.test(trimmed)) {
      return { ok: false, status: "PARSER_ERROR", reason: `${channelName}_placeholder_detected` };
    }
    // Check if JSON encoded as a string
    if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
      try {
        value = JSON.parse(trimmed);
      } catch {
        return { ok: false, status: "PARSER_ERROR", reason: `${channelName}_malformed_json_string` };
      }
    } else {
      // Truncation check: lone unclosed JSON brace/bracket prefix
      if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        return { ok: false, status: "PARSER_ERROR", reason: `${channelName}_truncated_json` };
      }
      return { ok: true, status: "PARSED", text: trimmed, sha256: sha256Text(trimmed), format: "plain_string" };
    }
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      if (confirmedAbsent) {
        return {
          ok: true,
          status: channelName === "transcript" ? "CONFIRMED_SILENCE" : "NO_VISIBLE_TEXT",
          text: "",
          sha256: sha256Text(""),
        };
      }
      return { ok: false, status: "MISSING_EXTRACTION", reason: `${channelName}_empty_array` };
    }
    const segRes = normalizeSegments(value, durationSec);
    if (!segRes.ok) return segRes;
    return {
      ok: true,
      status: "PARSED",
      text: segRes.text,
      sha256: sha256Text(segRes.text),
      format: "segment_array",
      segmentCount: segRes.segments.length,
    };
  }

  if (typeof value === "object") {
    // Documented transcript/supers object shapes ONLY — reject arbitrary unknown objects!
    const allowedKeys = new Set([
      "text",
      "verbatim_transcript",
      "verbatimTranscript",
      "on_screen_text",
      "onScreenText",
      "segments",
      "lines",
      "language",
      "model",
    ]);
    const keys = Object.keys(value);
    if (keys.length === 0 || keys.some((k) => !allowedKeys.has(k))) {
      return { ok: false, status: "PARSER_ERROR", reason: `${channelName}_unrecognised_object_shape` };
    }
    if (Array.isArray(value.segments)) {
      const segRes = normalizeSegments(value.segments, durationSec);
      if (!segRes.ok) return segRes;
      return {
        ok: true,
        status: "PARSED",
        text: segRes.text,
        sha256: sha256Text(segRes.text),
        format: "documented_object_segments",
        segmentCount: segRes.segments.length,
      };
    }
    if (Array.isArray(value.lines) && value.lines.every((x) => typeof x === "string")) {
      const joined = value.lines.map((x) => x.trim()).filter(Boolean).join("\n");
      if (!joined && !confirmedAbsent) {
        return { ok: false, status: "MISSING_EXTRACTION", reason: `${channelName}_empty_lines` };
      }
      return {
        ok: true,
        status: joined ? "PARSED" : channelName === "transcript" ? "CONFIRMED_SILENCE" : "NO_VISIBLE_TEXT",
        text: joined,
        sha256: sha256Text(joined),
        format: "documented_object_lines",
      };
    }
    const strField =
      typeof value.text === "string"
        ? value.text
        : channelName === "transcript"
          ? typeof value.verbatim_transcript === "string"
            ? value.verbatim_transcript
            : typeof value.verbatimTranscript === "string"
              ? value.verbatimTranscript
              : null
          : typeof value.on_screen_text === "string"
            ? value.on_screen_text
            : typeof value.onScreenText === "string"
              ? value.onScreenText
              : null;
    if (strField === null) {
      return { ok: false, status: "PARSER_ERROR", reason: `${channelName}_missing_expected_field` };
    }
    return parseChannelField(strField, { durationSec, confirmedAbsent, channelName });
  }

  return { ok: false, status: "PARSER_ERROR", reason: `${channelName}_unsupported_type` };
}

export function importBlindfoldSlot(slot) {
  if (!slot || typeof slot !== "object") {
    return { ok: false, status: "PARSER_ERROR", errors: ["invalid_slot"] };
  }
  const errors = [];
  if (!slot.review?.rights) errors.push("missing_rights_attestation");
  if (!slot.review?.textControl) errors.push("missing_text_control_review");
  if (!slot.modelConfig || typeof slot.modelConfig.model !== "string" || !slot.modelConfig.model.trim()) {
    errors.push("missing_model_config");
  }
  if (!Number.isFinite(slot.durationSec) || slot.durationSec <= 0) {
    errors.push("invalid_duration");
  }

  const transcript = parseChannelField(slot.verbatimTranscript, {
    durationSec: slot.durationSec,
    confirmedAbsent: slot.review?.noSpeech === true,
    channelName: "transcript",
  });
  const onScreenText = parseChannelField(slot.onScreenText, {
    durationSec: slot.durationSec,
    confirmedAbsent: slot.review?.noSupers === true,
    channelName: "on_screen_text",
  });

  if (!transcript.ok) errors.push(`transcript:${transcript.status}:${transcript.reason}`);
  if (!onScreenText.ok) errors.push(`on_screen_text:${onScreenText.status}:${onScreenText.reason}`);

  const controlHash = sha256Text(
    JSON.stringify({
      importerVersion: IMPORTER_VERSION,
      id: slot.id,
      title: slot.metadata?.title ?? "",
      description: slot.metadata?.description ?? "",
      transcript: transcript.text ?? null,
      onScreenText: onScreenText.text ?? null,
    }),
  );

  return {
    ok: errors.length === 0,
    importerVersion: IMPORTER_VERSION,
    slotId: slot.id ?? null,
    transcript,
    onScreenText,
    controlHash,
    errors,
  };
}

export function importBlindfoldBatch(slots) {
  const seenControls = new Set();
  const results = [];
  const batchErrors = [];
  for (const s of slots) {
    const r = importBlindfoldSlot(s);
    if (r.ok) {
      if (seenControls.has(r.controlHash)) {
        r.ok = false;
        r.errors.push("duplicate_control_payload");
        batchErrors.push(`${s.id}:duplicate_control_payload`);
      } else {
        seenControls.add(r.controlHash);
      }
    } else {
      batchErrors.push(...r.errors.map((e) => `${s.id}:${e}`));
    }
    results.push(r);
  }
  return { ok: batchErrors.length === 0, importerVersion: IMPORTER_VERSION, results, errors: batchErrors };
}
