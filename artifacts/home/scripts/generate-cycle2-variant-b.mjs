// Reproducible generator for Field Lab Cycle 02 (cycle-2026-12) Variant B:
// "Generative-AI Studio Spot Control" using Gemini Omni 1.2 Flash (gemini-omni-1.2-flash).
//
// Usage:
//   GEMINI_API_KEY=... node artifacts/home/scripts/generate-cycle2-variant-b.mjs
// If GEMINI_API_KEY is unset, attempts `gcloud secrets versions access latest --secret=GEMINI_API_KEY --project=gen-lang-client-0199117851`.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "..", "public", "lab", "cycle-2026-12");
fs.mkdirSync(outDir, { recursive: true });

function resolveGeminiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  return execFileSync(
    "gcloud",
    ["secrets", "versions", "access", "latest", "--secret=GEMINI_API_KEY", "--project=gen-lang-client-0199117851"],
    { encoding: "utf8" },
  ).trim();
}

function resolveFfmpeg() {
  const candidates = [
    process.env.FFMPEG_PATH,
    process.env.FIELD_LAB_VIDEO_STUDIO && path.join(process.env.FIELD_LAB_VIDEO_STUDIO, "node_modules", "ffmpeg-static", "ffmpeg"),
    path.join(process.env.HOME || "", ".gemini/antigravity/brain/b6f7d04e-34cf-4a66-abfe-848c259957d7/scratch/video-studio/node_modules/ffmpeg-static/ffmpeg"),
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
  throw new Error("ffmpeg binary not found. Set FFMPEG_PATH or install ffmpeg.");
}

function probeDurationSeconds(ffmpeg, filePath) {
  try {
    execFileSync(ffmpeg, ["-i", filePath], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (err) {
    const stderr = String(err?.stderr || "");
    const m = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
    if (m) {
      return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
    }
  }
  return null;
}

const apiKey = resolveGeminiKey();
const ffmpeg = resolveFfmpeg();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cycle2-variant-b-"));

const part1Prompt = [
  "9:16 vertical B2B Demand Gen studio advertisement, ultra-clean symmetrical studio lighting on dark charcoal and warm slate glassmorphism stage with subtle neon-lemon data accents.",
  "[0-3s] Silent-first kinetic hook: crisp animated 3D UI dashboard cards float into center frame with bold kinetic typography reading 'DISCOVER HOW AUTONOMOUS AD TESTING UPGRADES B2B DEMAND GEN'.",
  "[3-12s] A confident, polished studio presenter in tailored smart-casual attire stands in symmetrical key lighting beside holographic Bayesian probability gauges and YouTube Shorts performance curves, speaking with studio-grade Australian-neutral voiceover: 'Most B2B ad testing burns budget on guesswork. Autonomous AI agents pitch falsifiable tests, run live A/B flights under a strict hundred-dollar cap, and audit every click with Bayesian maths.'",
  "Auto-synced clean kinetic captions at lower third. High-gloss camera push-in, seamless motion graphics, crisp corporate studio audio bed, zero watermarks.",
].join(" ");

const part2Prompt = [
  "Extend this video seamlessly for 10 seconds with the same studio presenter, dark charcoal glassmorphism stage, and subtle neon-lemon accents.",
  "[0-5s] Smooth high-gloss transition into a clean 3D mobile frame displaying live CTR and scroll-depth comparison bars while the studio voiceover continues: 'See which creative framing actually earns attention in the feed and holds readers on the page.'",
  "[5-10s] Final lockup with bold kinetic CTA typography reading 'EXPLORE THE LIVE LAB RESULTS ON JACKSMYTH.FYI' and studio voiceover: 'Explore the live lab results on jack smyth dot f y i.'",
  "Auto-synced kinetic captions, clean studio music resolve.",
].join(" ");

try {
  const part1Path = path.join(tmpDir, "part1.mp4");
  const part2Path = path.join(tmpDir, "part2.mp4");
  const env = { ...process.env, GEMINI_API_KEY: apiKey };

  console.log("Generating Cycle 02 Variant B Part 1 (12s, 9:16, 720p) via gemini-omni-1.2-flash...");
  const async1Raw = execFileSync(
    "gemini-api",
    [
      "video",
      part1Prompt,
      "--model", "gemini-omni-1.2-flash",
      "--aspect-ratio", "9:16",
      "--resolution", "720p",
      "--async",
      "--body", JSON.stringify({ response_format: { duration: "12s" } }),
      "--output-format", "json",
    ],
    { env, encoding: "utf8" },
  );
  const async1 = JSON.parse(async1Raw);
  const interaction1 = async1.interaction_id || async1.id || async1.handle || async1.name;
  if (!interaction1) {
    throw new Error(`Unexpected --async output: ${async1Raw}`);
  }
  execFileSync(
    "gemini-api",
    [
      "video",
      "--resume", interaction1,
      "--out", part1Path,
      "--poll-timeout", "10m",
    ],
    { env, stdio: "inherit" },
  );
  console.log("Part 1 complete:", { interaction1, file: part1Path, durationSec: probeDurationSeconds(ffmpeg, part1Path) });

  let sourceForCompress = part1Path;
  let interaction2 = null;

  try {
    console.log("Extending Cycle 02 Variant B Part 2 (+10s -> 22s target) via previous-interaction-id...");
    const async2Raw = execFileSync(
      "gemini-api",
      [
        "video",
        part2Prompt,
        "--model", "gemini-omni-1.2-flash",
        "--aspect-ratio", "9:16",
        "--resolution", "720p",
        "--previous-interaction-id", interaction1,
        "--async",
        "--body", JSON.stringify({ response_format: { duration: "10s" } }),
        "--output-format", "json",
      ],
      { env, encoding: "utf8" },
    );
    const async2 = JSON.parse(async2Raw);
    interaction2 = async2.interaction_id || async2.id || async2.handle || async2.name || null;
    if (interaction2) {
      execFileSync(
        "gemini-api",
        [
          "video",
          "--resume", interaction2,
          "--out", part2Path,
          "--poll-timeout", "10m",
        ],
        { env, stdio: "inherit" },
      );
      const d1 = probeDurationSeconds(ffmpeg, part1Path) || 12;
      const d2 = probeDurationSeconds(ffmpeg, part2Path) || 10;
      console.log("Part 2 complete:", { interaction2, d1, d2 });

      if (d2 >= d1 + 4) {
        sourceForCompress = part2Path;
      } else {
        const concatList = path.join(tmpDir, "concat.txt");
        const joinedPath = path.join(tmpDir, "joined.mp4");
        fs.writeFileSync(concatList, `file '${part1Path}'\nfile '${part2Path}'\n`);
        execFileSync(
          ffmpeg,
          [
            "-y", "-f", "concat", "-safe", "0", "-i", concatList,
            "-c:v", "libx264", "-preset", "medium", "-crf", "22",
            "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
            joinedPath,
          ],
          { stdio: "inherit" },
        );
        sourceForCompress = joinedPath;
      }
    }
  } catch (extErr) {
    console.warn("Extension step failed; falling back to single 12s Part 1 clip:", extErr?.message || extErr);
  }

  const finalVideo = path.join(outDir, "variant-b.mp4");
  const finalPoster = path.join(outDir, "variant-b.jpg");

  console.log("Compressing web/repo-friendly 9:16 MP4 and extracting poster frame...");
  execFileSync(
    ffmpeg,
    [
      "-y", "-i", sourceForCompress,
      "-vf", "scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2",
      "-c:v", "libx264", "-profile:v", "main", "-pix_fmt", "yuv420p",
      "-preset", "slow", "-crf", "26", "-maxrate", "1800k", "-bufsize", "3600k",
      "-c:a", "aac", "-b:a", "128k", "-ar", "48000",
      "-movflags", "+faststart",
      finalVideo,
    ],
    { stdio: "inherit" },
  );

  // Extract representative poster frame at 2.5s (kinetic hook + studio presenter)
  execFileSync(
    ffmpeg,
    ["-y", "-ss", "2.5", "-i", finalVideo, "-frames:v", "1", "-q:v", "3", finalPoster],
    { stdio: "inherit" },
  );

  const finalDurationSec = probeDurationSeconds(ffmpeg, finalVideo);
  const videoBytes = fs.statSync(finalVideo).size;
  const posterBytes = fs.statSync(finalPoster).size;

  const manifest = {
    cycleId: "cycle-2026-12",
    variant: "variant-b",
    label: "Variant B · Generative-AI Studio Spot Control",
    model: "gemini-omni-1.2-flash",
    aspectRatio: "9:16",
    resolution: "720x1280",
    durationSeconds: finalDurationSec,
    videoPath: "/lab/cycle-2026-12/variant-b.mp4",
    posterPath: "/lab/cycle-2026-12/variant-b.jpg",
    videoBytes,
    posterBytes,
    interactionIds: [interaction1, interaction2].filter(Boolean),
    generatedAt: new Date().toISOString(),
    notes: "Generative-AI Studio Spot Control for Team Multimodality (Cycle 02). Variant A (human screen-recording + webcam PiP) is strictly human-recorded and never AI-generated.",
  };

  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log("Generated Cycle 02 Variant B assets:", manifest);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
