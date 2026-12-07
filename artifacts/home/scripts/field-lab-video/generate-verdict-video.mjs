// Automated Field Lab Post-Flight Verdict Video Audio & Manifest Generator
// Uses the locked "field lab" video style (style.json) to turn any published cycle verdict
// from /api/experiments/field-lab/verdicts into voiceover audio (vo-clean.wav), captions (vo.srt),
// and a render manifest (video-manifest.json) ready for Remotion/ffmpeg assembly.
//
// Usage:
//   node artifacts/home/scripts/field-lab-video/generate-verdict-video.mjs [cycleId] [origin] [studioDir]
//   FIELD_LAB_VIDEO_STUDIO=/path/to/studio FFMPEG_PATH=/path/to/ffmpeg node artifacts/home/scripts/field-lab-video/generate-verdict-video.mjs cycle-2026-11 https://jacksmyth.fyi
// Example:
//   node artifacts/home/scripts/field-lab-video/generate-verdict-video.mjs cycle-2026-11 https://jacksmyth.fyi

import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const style = JSON.parse(fs.readFileSync(path.join(__dirname, "style.json"), "utf8"));

function parseArgs(argv) {
  const positional = [];
  let studioFlag = "";
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--studio=")) {
      studioFlag = arg.slice("--studio=".length);
    } else if (arg === "--studio" && argv[i + 1]) {
      studioFlag = argv[++i];
    } else {
      positional.push(arg);
    }
  }
  return {
    cycleIdArg: positional[0] || "",
    origin: (positional[1] || "https://jacksmyth.fyi").replace(/\/$/, ""),
    studioDir: studioFlag || positional[2] || process.env.FIELD_LAB_VIDEO_STUDIO || path.join(__dirname, "studio"),
  };
}

function resolveFfmpeg(studioDir) {
  const candidates = [
    process.env.FFMPEG_PATH,
    path.join(studioDir, "node_modules", "ffmpeg-static", "ffmpeg"),
    "ffmpeg",
  ].filter(Boolean);
  for (const cand of candidates) {
    if (cand === "ffmpeg") {
      try {
        execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
        return "ffmpeg";
      } catch {
        continue;
      }
    }
    if (fs.existsSync(cand)) return cand;
  }
  throw new Error(
    `ffmpeg binary not found. Set FFMPEG_PATH, install ffmpeg on PATH, or provide a studio directory with ffmpeg-static via FIELD_LAB_VIDEO_STUDIO / --studio (checked studioDir=${studioDir}).`,
  );
}

const { cycleIdArg, origin, studioDir } = parseArgs(process.argv.slice(2));

const res = await fetch(`${origin}/api/experiments/field-lab/verdicts`);
if (!res.ok) throw new Error(`Failed to fetch verdicts: HTTP ${res.status}`);
const { verdicts } = await res.json();
const verdict = cycleIdArg ? verdicts.find((v) => v.cycleId === cycleIdArg) : verdicts[0];
if (!verdict) {
  console.log(`No published verdict found${cycleIdArg ? ` for ${cycleIdArg}` : ""}; skipping video render.`);
  process.exit(0);
}

const m = verdict.metrics;
const outDir = path.join(__dirname, "..", "..", "public", "lab", verdict.cycleId);
fs.mkdirSync(outDir, { recursive: true });

const voScript = [
  `Most AI marketing claims never touch live spend. So we gave AI agents real ad budgets—to prove hypotheses in public.`,
  `Each month, three agents pitch a falsifiable experiment. An automated judge scores the rigour, and the winner runs live on Google Ads.`,
  `${verdict.month} tested one copy variable across ${Math.round(m.totalImpressions / 1000)} thousand Australian impressions: ${m.variantALabel} versus ${m.variantBLabel}.`,
  `${verdict.executiveSummary.replace(/jacksmyth\.fyi/gi, style.audio.pronunciationOverrides["jacksmyth.fyi"])}`,
  `Inspect the raw data—and pitch next month’s test—at ${style.audio.pronunciationOverrides["jacksmyth.fyi"]}.`,
].join("\n\n");

const rawVo = path.join(outDir, "vo-raw.wav");
const cleanVo = path.join(outDir, "vo-clean.wav");
const srtPath = path.join(outDir, "vo.srt");
const musicBed = path.join(studioDir, "assets", "music_electronic.mp3");

execFileSync("gemini-api", [
  "tts",
  voScript,
  "--language", style.audio.language,
  "--voice", style.audio.voiceId,
  "--style", style.audio.styleDirection,
  "--out", rawVo,
], { stdio: "inherit" });

if (style.audio.pronunciationQaRequired) {
  const qaOut = execFileSync("gemini-api", [
    "analyze", "-i", rawVo,
    "Listen ONLY to how 'Smythe' is pronounced at the end. Reply strictly PASS if pronounced with a long 'eye' sound rhyming with 'scythe', or FAIL if pronounced 'Smith'.",
  ], { encoding: "utf8" }).trim();
  if (!/PASS/i.test(qaOut)) {
    console.warn(`Pronunciation QA flagged "${qaOut}" — regenerating with fallback "${style.audio.pronunciationFallback}"...`);
    const safeScript = voScript.replaceAll(style.audio.pronunciationOverrides["jacksmyth.fyi"], style.audio.pronunciationFallback);
    execFileSync("gemini-api", [
      "tts",
      safeScript,
      "--language", style.audio.language,
      "--voice", style.audio.voiceId,
      "--style", style.audio.styleDirection,
      "--out", rawVo,
    ], { stdio: "inherit" });
  }
}

execFileSync("gemini-api", [
  "transcribe", "-i", rawVo, "--format", "srt", "--out", srtPath,
], { stdio: "inherit" });

const ffmpegPath = resolveFfmpeg(studioDir);
const hasMusicBed = fs.existsSync(musicBed);
if (!hasMusicBed) {
  console.warn(`Optional music bed not found at ${musicBed}; audio-only voiceover + SRT + manifest will still be prepared.`);
}
execFileSync(ffmpegPath, [
  "-y", "-i", rawVo,
  "-af", `atempo=${style.audio.tempoFactor},afade=t=in:st=0:d=0.06,apad=pad_dur=2.2`,
  cleanVo,
], { stdio: "inherit" });

// Write structured render manifest alongside the cycle's public assets
const manifestPath = path.join(outDir, "video-manifest.json");
fs.writeFileSync(manifestPath, JSON.stringify({
  cycleId: verdict.cycleId,
  scope: "audio-srt-manifest",
  styleVersion: style.version,
  voiceId: style.audio.voiceId,
  musicGain: style.audio.musicGain,
  musicBedPath: hasMusicBed ? musicBed : null,
  cleanVoiceoverPath: cleanVo,
  voScript,
  srtPath,
  generatedAt: new Date().toISOString(),
}, null, 2));

console.log(`Prepared Field Lab verdict audio, SRT, and manifest (scope: audio-srt-manifest) for ${verdict.cycleId} in ${outDir}`);
console.log(`Music bed: ${hasMusicBed ? `${musicBed} (gain=${style.audio.musicGain})` : "not present (skipped)"}`);
