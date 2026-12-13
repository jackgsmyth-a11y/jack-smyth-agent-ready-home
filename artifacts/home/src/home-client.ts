// Client-side interactive layer for jacksmyth.fyi — Four Ways of Seeing
// Scoped per figure, initialised once, tolerates absent controls on subpages.
// 1. Tab-only history.state persistence (numeric positions + marks toggle only; never user text)
// 2. Plate I (The Stack): 0..5 wine label slider + 5 pixel-registered ink marks + "Keep the words"
// 3. Plate II (The Mask): SVG brass ring zip rail + mask reveal + "Change the question"
// 4. Plate III (The Strip): shared 6s Web Audio + animation clock (A/B equal-loudness swap + latch)
// 5. Plate IV (The Fan): 3-beat restrained tick + draggable/tap/keyboard middle beat + Web Audio
// 6. The Return: IV -> I silent replay on 3 etched sisters + blank paper / embossed restoration + SVG export
// 7. Section 05 Companion (#mcp): ?lens= allowlist, validation, 5 modes, 2,000-char URL guard, live JSON-RPC
// 8. Section 06 Link migration, ancestor <details> opener, responsive nav Escape, Command Palette (⌘K)

import {
  COMPANION_CORE_TASK,
  COMPANION_LENS_LABELS,
  COMPANION_LENS_QUESTIONS,
  DEFAULT_DEMO_BRAND,
  DEFAULT_DEMO_CATEGORY,
  DEFAULT_DEMO_CHALLENGE,
  MAX_ASSISTANT_URL_LEN,
  PUBLIC_RESEARCH_PATHS,
} from "./demo-config.js";
import { WINE_STEPS } from "./plates.js";

export const homeClientScript =
  `const DEFAULT_DEMO_BRAND=${JSON.stringify(DEFAULT_DEMO_BRAND)};` +
  `const DEFAULT_DEMO_CATEGORY=${JSON.stringify(DEFAULT_DEMO_CATEGORY)};` +
  `const DEFAULT_DEMO_CHALLENGE=${JSON.stringify(DEFAULT_DEMO_CHALLENGE)};` +
  `const PUBLIC_RESEARCH_PATHS=${JSON.stringify(PUBLIC_RESEARCH_PATHS)};` +
  `const COMPANION_LENS_QUESTIONS=${JSON.stringify(COMPANION_LENS_QUESTIONS)};` +
  `const COMPANION_LENS_LABELS=${JSON.stringify(COMPANION_LENS_LABELS)};` +
  `const COMPANION_CORE_TASK=${JSON.stringify(COMPANION_CORE_TASK)};` +
  `const MAX_ASSISTANT_URL_LEN=${JSON.stringify(MAX_ASSISTANT_URL_LEN)};` +
  `const WINE_STEPS=${JSON.stringify(WINE_STEPS)};\n` +
  String.raw`(() => {
  if (window.__fwClientInit) return;
  window.__fwClientInit = true;
  document.documentElement.classList.add("fw-js");

  const prefersReduced = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---- 1. Tab-only numeric state (history.state with safe in-memory fallback) ----
  const memState = { step: 0, keepWords: false, t2: 180, zip: 0 };
  // History entries are document-specific. A one-use tab-local handoff carries only
  // the two numbers and the toggle on ordinary links between the essay and inquiries.
  // No URLs, fields, free text, tracking IDs, network calls or cross-tab storage.
  const readings = ["/", "/compression", "/selection", "/expansion", "/translation"];
  const transferKey = "fw:next-plate";
  try {
    const raw = sessionStorage.getItem(transferKey);
    if (raw) {
      sessionStorage.removeItem(transferKey);
      const [dest, until, step, t2, keepWords] = JSON.parse(raw);
      if (dest >= 0 && readings[dest] === location.pathname && until > Date.now() && !history.state?.__fw) {
        writeState({ step, t2, keepWords });
      }
    }
  } catch {}
  if (readings.includes(location.pathname)) {
    document.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin || a.pathname === location.pathname) return;
      const dest = readings.indexOf(a.pathname);
      if (dest < 0) return;
      const { step, t2, keepWords } = memState;
      try {
        if (step || t2 !== 180 || keepWords)
          sessionStorage.setItem(transferKey, JSON.stringify([dest, Date.now() + 15000, step, t2, keepWords]));
      } catch {}
    });
  }
  function readState() {
    try {
      const hs = window.history && window.history.state && window.history.state.__fw;
      if (hs && typeof hs === "object") {
        if (typeof hs.step === "number" && hs.step >= 0 && hs.step <= 5) memState.step = Math.round(hs.step);
        if (typeof hs.keepWords === "boolean") memState.keepWords = hs.keepWords;
        if (typeof hs.t2 === "number" && hs.t2 >= 100 && hs.t2 <= 560) memState.t2 = Math.round(hs.t2 / 20) * 20;
        if (typeof hs.zip === "number" && hs.zip >= 0 && hs.zip <= 1) memState.zip = hs.zip;
      }
    } catch {}
    return { ...memState };
  }
  function writeState(patch) {
    if (typeof patch.step === "number") memState.step = Math.max(0, Math.min(5, Math.round(patch.step)));
    if (typeof patch.keepWords === "boolean") memState.keepWords = patch.keepWords;
    if (typeof patch.t2 === "number") memState.t2 = Math.max(100, Math.min(560, Math.round(patch.t2 / 20) * 20));
    if (typeof patch.zip === "number") memState.zip = Math.max(0, Math.min(1, patch.zip));
    try {
      const prev = (window.history && window.history.state && typeof window.history.state === "object")
        ? window.history.state
        : {};
      window.history.replaceState({ ...prev, __fw: { ...memState } }, "");
    } catch {}
  }

  // ---- Shared AudioContext helper ----
  let sharedAudioCtx = null;
  function getAudioCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedAudioCtx) {
      try { sharedAudioCtx = new Ctx(); } catch { return null; }
    }
    if (sharedAudioCtx && sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  // ---- 2. Plate I · The Stack (Wine label 0..5 + 5 ink marks + Keep the words) ----
  document.querySelectorAll('[data-fw-plate="compression"]').forEach((fig) => {
    const range = fig.querySelector('input[type="range"]');
    const copyEl = fig.querySelector("[data-fw-wine-text]");
    const countEl = fig.querySelector("[data-fw-wine-count]");
    const marks = Array.from(fig.querySelectorAll("[data-fw-mark]"));
    const proofMarks = Array.from(document.querySelectorAll("[data-proof-mark]"));
    const stepBtns = Array.from(fig.querySelectorAll("[data-fw-step-dir]"));
    const keepBtn = fig.querySelector("[data-fw-keep-words]");
    const baseImg = fig.querySelector(".fw-layer-base");

    if (baseImg) {
      baseImg.addEventListener("error", () => {
        const fb = baseImg.getAttribute("data-fw-fallback");
        if (fb && baseImg.getAttribute("src") !== fb) baseImg.setAttribute("src", fb);
      });
    }
    marks.forEach((m) => {
      m.addEventListener("error", () => { m.style.display = "none"; });
    });

    const initial = readState();
    let step = initial.step;
    let keepWords = fig.getAttribute("data-fw-mode") === "inquiry" ? initial.keepWords : false;

    function render(nextStep, nextKeep, persist) {
      step = Math.max(0, Math.min(5, Math.round(Number(nextStep) || 0)));
      keepWords = Boolean(nextKeep);
      fig.setAttribute("data-step", String(step));
      fig.setAttribute("data-keep-words", keepWords ? "1" : "0");
      if (range && range.value !== String(step)) range.value = String(step);
      const unit = keepWords ? "marks removed" : "details replaced";
      const label = step + " of 5 " + unit;
      if (range) range.setAttribute("aria-valuetext", label);
      if (countEl) countEl.textContent = label;
      if (copyEl) copyEl.textContent = keepWords ? WINE_STEPS[0] : (WINE_STEPS[step] || WINE_STEPS[0]);
      marks.forEach((img) => {
        const idx = Number(img.getAttribute("data-fw-mark") || "0");
        img.style.opacity = step >= idx ? "0" : "1";
      });
      proofMarks.forEach((img, i) => { img.style.opacity = step > i ? "0" : "1"; });
      if (keepBtn) keepBtn.setAttribute("aria-pressed", keepWords ? "true" : "false");
      if (persist) {
        writeState({ step, keepWords });
        window.dispatchEvent(new CustomEvent("fw:marks-changed", { detail: { step, keepWords } }));
      }
    }

    if (range) {
      range.addEventListener("input", () => render(range.value, keepWords, true));
      range.addEventListener("change", () => render(range.value, keepWords, true));
    }
    stepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = Number(btn.getAttribute("data-fw-step-dir") || "0");
        render(step + dir, keepWords, true);
      });
    });
    if (keepBtn) {
      keepBtn.addEventListener("click", () => {
        render(step, !keepWords, true);
      });
    }
    window.addEventListener("fw:sisters-restored", () => {
      if (step >= 1) {
        // Restore visual sisters layer on Plate I if visitor brought them back in IV
        render(0, keepWords, false);
      }
    });
    render(step, keepWords, false);
  });

  // ---- 3. Plate II · The Mask (SVG brass ring rail + gloved open reveal + alternate question) ----
  document.querySelectorAll('[data-fw-plate="selection"]').forEach((fig) => {
    const stage = fig.querySelector("[data-fw-bag-stage]");
    const reveal = fig.querySelector("[data-fw-mask-reveal]");
    const railFill = fig.querySelector("[data-fw-rail-fill]");
    const ring = fig.querySelector("[data-fw-ring]");
    const zipBtn = fig.querySelector("[data-fw-zip-btn]");
    const lineEl = fig.querySelector("[data-fw-bag-line]");
    const qText = fig.querySelector("[data-fw-q-text]");
    const qToggle = fig.querySelector("[data-fw-q-toggle]");

    const proofZip = document.querySelector("[data-proof-zip]");
    const X_MIN = 256;
    const X_MAX = 640;
    let progress = readState().zip || 0;
    let question = "gloves";

    function render(p, persist) {
      progress = Math.max(0, Math.min(1, Number(p) || 0));
      const pct = Math.round(progress * 100);
      const isOpen = progress >= 0.65;
      fig.setAttribute("data-open", isOpen ? "1" : "0");
      fig.setAttribute("data-question", question);
      if (proofZip) proofZip.style.opacity = isOpen ? "1" : "0";
      if (stage) stage.style.setProperty("--zip-p", progress.toFixed(4));
      if (reveal) {
        const rightInset = Math.max(0, (1 - progress) * 100);
        reveal.style.clipPath = "inset(0 " + rightInset.toFixed(2) + "% 0 0)";
      }
      const x = X_MIN + (X_MAX - X_MIN) * progress;
      if (railFill) railFill.setAttribute("x2", x.toFixed(1));
      if (ring) {
        ring.querySelectorAll("circle").forEach((c) => c.setAttribute("cx", x.toFixed(1)));
        ring.setAttribute("aria-valuenow", String(pct));
        ring.setAttribute("aria-valuetext", isOpen ? "Open" : pct + "% pulled");
      }
      if (zipBtn) {
        zipBtn.textContent = isOpen ? "Close zip" : "Pull the zip";
        zipBtn.setAttribute("aria-pressed", isOpen ? "true" : "false");
      }
      if (lineEl) {
        if (!isOpen) lineEl.textContent = "";
        else lineEl.textContent = question === "dry"
          ? "There’s no evidence of that here."
          : "The tag makes a claim. The glove gives you something to check.";
      }
      if (qText) {
        qText.textContent = question === "dry" ? "Will it keep my gear dry?" : "Can I open it in gloves?";
      }
      if (qToggle) qToggle.setAttribute("aria-pressed", question === "dry" ? "true" : "false");
      if (persist) writeState({ zip: progress });
    }

    if (zipBtn) {
      zipBtn.addEventListener("click", () => {
        render(progress >= 0.65 ? 0 : 1, true);
      });
    }
    if (qToggle) {
      qToggle.addEventListener("click", () => {
        question = question === "gloves" ? "dry" : "gloves";
        render(0, true);
      });
    }
    if (ring && stage) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let lockedHoriz = false;
      const updateFromClientX = (clientX) => {
        const rect = stage.getBoundingClientRect();
        if (!rect.width) return;
        const leftPx = rect.left + rect.width * (X_MIN / 1000);
        const rightPx = rect.left + rect.width * (X_MAX / 1000);
        const nextP = (clientX - leftPx) / Math.max(1, rightPx - leftPx);
        render(nextP, false);
      };
      ring.addEventListener("pointerdown", (e) => {
        dragging = true;
        lockedHoriz = false;
        startX = e.clientX;
        startY = e.clientY;
        try { ring.setPointerCapture(e.pointerId); } catch {}
      });
      ring.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = Math.abs(e.clientX - startX);
        const dy = Math.abs(e.clientY - startY);
        if (!lockedHoriz && dy > dx && dy > 10) {
          dragging = false;
          return;
        }
        if (dx > 4) lockedHoriz = true;
        if (lockedHoriz) {
          e.preventDefault();
          updateFromClientX(e.clientX);
        }
      });
      const finishDrag = (event) => {
        if (!dragging) return;
        dragging = false;
        if (lockedHoriz) render(progress >= 0.5 ? 1 : 0, true);
        else if (Math.abs(event.clientX - startX) <= 4 && Math.abs(event.clientY - startY) <= 6) render(progress >= 0.65 ? 0 : 1, true);
      };
      ring.addEventListener("pointerup", finishDrag);
      ring.addEventListener("pointercancel", () => { dragging = false; render(readState().zip || 0, false); });
      ring.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); render(progress + 0.2, true); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); render(progress - 0.2, true); }
        else if (e.key === "Home") { e.preventDefault(); render(0, true); }
        else if (e.key === "End") { e.preventDefault(); render(1, true); }
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); render(progress >= 0.65 ? 0 : 1, true); }
      });
    }
    render(progress, false);
  });

  // ---- 4. Plate III · The Strip (Identical 6s loop + seamless A/B Web Audio clock + latch) ----
  const stripControllers = [];
  document.querySelectorAll('[data-fw-plate="expansion"]').forEach((fig) => {
    const shadowEl = fig.querySelector("[data-fw-door-shadow]");
    const latchEl = fig.querySelector("[data-fw-door-latch]");
    const barEl = fig.querySelector("[data-fw-strip-bar]");
    const statusEl = fig.querySelector("[data-fw-strip-status]");
    const audioBtns = Array.from(fig.querySelectorAll("[data-fw-audio]"));

    const DURATION = 6.0; // seconds
    let mode = "idle"; // "idle" | "A" | "B" | "silent"
    let rafId = 0;
    let startedAt = 0; // performance.now() ms reference
    let playheadSec = 0;
    let activeAudioNodes = [];
    let loopTimer = 0;

    function stopAudioNodes() {
      if (loopTimer) { clearTimeout(loopTimer); loopTimer = 0; }
      activeAudioNodes.forEach((n) => {
        try { if (typeof n.stop === "function") n.stop(); } catch {}
        try { if (typeof n.disconnect === "function") n.disconnect(); } catch {}
      });
      activeAudioNodes = [];
    }

    // Equal-loudness (within 0.5 LU) Web Audio synthesis for Track A (welcoming) vs Track B (uneasy)
    // plus identical mechanical door latch click at t = 4.65s.
    function scheduleSoundtrack(track, offsetSec) {
      stopAudioNodes();
      if (track !== "A" && track !== "B") return true;
      const ctx = getAudioCtx();
      if (!ctx) return false;
      const now = ctx.currentTime + 0.02;
      const rem = Math.max(0.05, DURATION - offsetSec);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.18, now + 0.08);
      master.gain.setValueAtTime(0.18, now + Math.max(0.09, rem - 0.12));
      master.gain.linearRampToValueAtTime(0.0001, now + rem);
      master.connect(ctx.destination);
      activeAudioNodes.push(master);

      // Identical pulse timings (0.0, 1.5, 3.0, 4.5s) and matched integrated gain across A & B
      const events = track === "A"
        ? [
            { t: 0.0, dur: 1.8, freqs: [261.63, 329.63, 392.00], gain: 0.28 },
            { t: 1.5, dur: 1.8, freqs: [293.66, 369.99, 440.00], gain: 0.28 },
            { t: 3.0, dur: 1.8, freqs: [329.63, 392.00, 493.88], gain: 0.28 },
            { t: 4.5, dur: 1.45, freqs: [392.00, 493.88, 587.33], gain: 0.28 },
          ]
        : [
            { t: 0.0, dur: 1.8, freqs: [261.63, 277.18, 369.99], gain: 0.28 },
            { t: 1.5, dur: 1.8, freqs: [246.94, 261.63, 349.23], gain: 0.28 },
            { t: 3.0, dur: 1.8, freqs: [233.08, 246.94, 329.63], gain: 0.28 },
            { t: 4.5, dur: 1.45, freqs: [220.00, 233.08, 311.13], gain: 0.28 },
          ];

      events.forEach((ev) => {
        const end = ev.t + ev.dur;
        if (end <= offsetSec) return;
        const startRel = Math.max(0, ev.t - offsetSec);
        const playDur = Math.max(0.05, end - Math.max(offsetSec, ev.t));
        ev.freqs.forEach((hz) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(hz, now + startRel);
          g.gain.setValueAtTime(0.0001, now + startRel);
          g.gain.linearRampToValueAtTime(ev.gain / ev.freqs.length, now + startRel + 0.14);
          g.gain.setValueAtTime(ev.gain / ev.freqs.length, now + startRel + Math.max(0.15, playDur - 0.18));
          g.gain.linearRampToValueAtTime(0.0001, now + startRel + playDur);
          osc.connect(g);
          g.connect(master);
          osc.start(now + startRel);
          osc.stop(now + startRel + playDur + 0.02);
          activeAudioNodes.push(osc, g);
        });
      });

      // Identical subtle mechanical latch turn sound at t = 4.65s in BOTH tracks
      const latchAt = 4.65;
      if (latchAt >= offsetSec) {
        const latchRel = latchAt - offsetSec;
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();
        clickOsc.type = "triangle";
        clickOsc.frequency.setValueAtTime(190, now + latchRel);
        clickOsc.frequency.exponentialRampToValueAtTime(72, now + latchRel + 0.07);
        clickGain.gain.setValueAtTime(0.0001, now + latchRel);
        clickGain.gain.linearRampToValueAtTime(0.22, now + latchRel + 0.008);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, now + latchRel + 0.085);
        clickOsc.connect(clickGain);
        clickGain.connect(master);
        clickOsc.start(now + latchRel);
        clickOsc.stop(now + latchRel + 0.09);
        activeAudioNodes.push(clickOsc, clickGain);
      }

      loopTimer = window.setTimeout(() => {
        if (mode === "A" || mode === "B") {
          startedAt = performance.now();
          playheadSec = 0;
          scheduleSoundtrack(mode, 0);
        }
      }, Math.round(rem * 1000));
      return true;
    }

    function applyVisualFrame(sec) {
      const s = ((sec % DURATION) + DURATION) % DURATION;
      if (barEl) barEl.style.width = ((s / DURATION) * 100).toFixed(2) + "%";
      if (prefersReduced()) {
        if (shadowEl) shadowEl.style.opacity = "0";
        if (latchEl) latchEl.style.transform = "rotate(0deg)";
        return;
      }
      // Identical pixel timing across A, B, and silent:
      // 1.6s -> 4.0s shadow sweeps smoothly across the warm threshold strip
      if (shadowEl) {
        if (s >= 1.6 && s <= 4.0) {
          const u = (s - 1.6) / 2.4;
          const xPct = -30 + u * 130;
          const alpha = Math.sin(u * Math.PI) * 0.72;
          shadowEl.style.opacity = alpha.toFixed(3);
          shadowEl.style.transform = "translateX(" + xPct.toFixed(2) + "%)";
        } else {
          shadowEl.style.opacity = "0";
        }
      }
      // 4.5s -> 5.4s latch rotates subtly then settles
      if (latchEl) {
        if (s >= 4.5 && s <= 5.4) {
          const u = (s - 4.5) / 0.9;
          const deg = Math.sin(u * Math.PI) * 14;
          const alpha = Math.sin(u * Math.PI) * 0.85;
          latchEl.style.opacity = alpha.toFixed(3);
          latchEl.style.transform = "rotate(" + deg.toFixed(2) + "deg)";
        } else {
          latchEl.style.opacity = "0";
          latchEl.style.transform = "rotate(0deg)";
        }
      }
    }

    function tick() {
      if (mode === "idle") return;
      playheadSec = ((performance.now() - startedAt) / 1000) % DURATION;
      applyVisualFrame(playheadSec);
      rafId = window.requestAnimationFrame(tick);
    }

    function syncButtons(noteOverride) {
      fig.setAttribute("data-track", mode);
      fig.setAttribute("data-playing", mode === "idle" ? "0" : "1");
      audioBtns.forEach((b) => {
        const k = b.getAttribute("data-fw-audio");
        if (k !== "stop") b.setAttribute("aria-pressed", k === mode ? "true" : "false");
      });
      if (statusEl) {
        if (noteOverride) statusEl.textContent = noteOverride;
        else if (mode === "A") statusEl.textContent = "Playing A · " + playheadSec.toFixed(1) + " s";
        else if (mode === "B") statusEl.textContent = "Playing B · " + playheadSec.toFixed(1) + " s";
        else if (mode === "silent") statusEl.textContent = "Silent · 6 s loop";
        else statusEl.textContent = "Still · 6 s loop";
      }
    }

    function stopAll() {
      mode = "idle";
      playheadSec = 0;
      if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
      stopAudioNodes();
      applyVisualFrame(0);
      syncButtons();
    }

    function startTrack(nextMode) {
      if (nextMode === "stop") { stopAll(); return; }
      // Pause any competing Strip player on the page
      stripControllers.forEach((ctrl) => { if (ctrl.fig !== fig) ctrl.stop(); });
      const keepPlayhead = mode !== "idle";
      if (!keepPlayhead) {
        playheadSec = 0;
        startedAt = performance.now();
      } else {
        playheadSec = ((performance.now() - startedAt) / 1000) % DURATION;
        startedAt = performance.now() - playheadSec * 1000;
      }
      mode = nextMode;
      const audioOk = scheduleSoundtrack(mode, playheadSec);
      if (!rafId) rafId = window.requestAnimationFrame(tick);
      if (!audioOk && (mode === "A" || mode === "B")) {
        syncButtons("Audio unavailable · visual loop running");
      } else {
        syncButtons(mode === "A" ? "Playing A · warm rising chord" : mode === "B" ? "Playing B · unresolved close notes" : "Silent · 6 s loop");
      }
    }

    audioBtns.forEach((b) => {
      b.addEventListener("click", () => startTrack(b.getAttribute("data-fw-audio") || "stop"));
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting) && mode !== "idle") stopAll();
      }, { threshold: 0.05 });
      io.observe(fig);
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && mode !== "idle") stopAll();
    });
    stripControllers.push({ fig, stop: stopAll });
    applyVisualFrame(0);
  });

  // ---- 5. Plate IV · The Fan (Restrained 2-stroke tick + adjustable middle beat + Web Audio) ----
  document.querySelectorAll('[data-fw-plate="translation"]').forEach((fig) => {
    const downEl = fig.querySelector("[data-fw-tick-1]");
    const upEl = fig.querySelector("[data-fw-tick-2]");
    const settleEl = fig.querySelector("[data-fw-tick-3]");
    const rail = fig.querySelector("[data-fw-beat-rail]");
    const midDot = fig.querySelector("[data-fw-beat-mid]");
    const readout = fig.querySelector("[data-fw-beat-readout]");
    const watchBtn = fig.querySelector("[data-fw-fan-watch]");
    const hearBtn = fig.querySelector("[data-fw-fan-hear]");
    const resetBtn = fig.querySelector("[data-fw-fan-reset]");
    const compareBtn = fig.querySelector("[data-fw-fan-compare]");

    const T_MIN = 100;
    const T_MAX = 560;
    const T_END = 660;
    let t2 = readState().t2 || 180;
    let timers = [];
    let audioNodes = [];
    let autoPlayed = false;
    let comparePhase = 0;
    let alternate = t2 === 180 ? 480 : t2;

    function clearPending() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
      audioNodes.forEach((n) => {
        try { if (typeof n.stop === "function") n.stop(); } catch {}
        try { if (typeof n.disconnect === "function") n.disconnect(); } catch {}
      });
      audioNodes = [];
    }

    function clampT2(v) {
      const clamped = Math.max(T_MIN, Math.min(T_MAX, Number(v) || 180));
      return Math.round(clamped / 20) * 20;
    }

    function updateBeatUI(val, persist, comparing = false) {
      t2 = clampT2(val);
      if (compareBtn && !comparing) {
        alternate = t2 === 180 ? 480 : t2;
        comparePhase = 0;
        compareBtn.setAttribute("aria-pressed", "false");
        compareBtn.textContent = "Compare with the original";
      }
      fig.setAttribute("data-t2", String(t2));
      const pct = (t2 / T_END) * 100;
      if (midDot) {
        midDot.style.left = pct.toFixed(2) + "%";
        midDot.setAttribute("aria-valuenow", String(t2));
        midDot.setAttribute("aria-valuetext", t2 + " milliseconds");
      }
      if (readout) readout.textContent = "0 · " + t2 + " · 660 ms";
      if (persist) {
        writeState({ t2 });
        window.dispatchEvent(new CustomEvent("fw:rhythm-changed", { detail: { t2 } }));
      }
    }

    function setStillCompleted() {
      if (downEl) { downEl.style.transition = "none"; downEl.style.strokeDashoffset = "0"; }
      if (upEl) { upEl.style.transition = "none"; upEl.style.strokeDashoffset = "0"; }
      if (settleEl) { settleEl.style.transition = "none"; settleEl.style.opacity = "1"; settleEl.style.transform = "scale(1)"; }
    }

    function playSilentTick(customT2) {
      clearPending();
      const beat2 = clampT2(customT2 !== undefined ? customT2 : t2);
      fig.setAttribute("data-played", "1");
      if (prefersReduced()) {
        setStillCompleted();
        return;
      }
      const downLen = downEl && typeof downEl.getTotalLength === "function" ? downEl.getTotalLength() : 62;
      const upLen = upEl && typeof upEl.getTotalLength === "function" ? upEl.getTotalLength() : 136;
      if (downEl) {
        downEl.style.transition = "none";
        downEl.style.strokeDasharray = String(downLen);
        downEl.style.strokeDashoffset = String(downLen);
      }
      if (upEl) {
        upEl.style.transition = "none";
        upEl.style.strokeDasharray = String(upLen);
        upEl.style.strokeDashoffset = String(upLen);
      }
      if (settleEl) {
        settleEl.style.transition = "none";
        settleEl.style.opacity = "0";
        settleEl.style.transform = "scale(0.4)";
      }
      // Force layout reflow
      void fig.offsetWidth;
      // Beat 1 at 0ms: short downstroke
      const d1 = Math.max(80, Math.min(180, beat2 - 15));
      if (downEl) {
        downEl.style.transition = "stroke-dashoffset " + d1 + "ms cubic-bezier(0.22,1,0.36,1)";
        downEl.style.strokeDashoffset = "0";
      }
      // Beat 2 at beat2 ms: longer upstroke
      const d2 = Math.max(110, Math.min(340, T_END - beat2));
      timers.push(window.setTimeout(() => {
        if (upEl) {
          upEl.style.transition = "stroke-dashoffset " + d2 + "ms cubic-bezier(0.22,1,0.36,1)";
          upEl.style.strokeDashoffset = "0";
        }
      }, beat2));
      // Beat 3 at 660ms: tiny final settle
      timers.push(window.setTimeout(() => {
        if (settleEl) {
          settleEl.style.transition = "opacity 120ms ease, transform 140ms cubic-bezier(0.22,1,0.36,1)";
          settleEl.style.opacity = "1";
          settleEl.style.transform = "scale(1)";
        }
      }, T_END));
    }

    function playAudioOnly(customT2) {
      clearPending();
      const beat2 = clampT2(customT2 !== undefined ? customT2 : t2);
      const ctx = getAudioCtx();
      if (!ctx) {
        if (readout) readout.textContent = "0 · " + beat2 + " · 660 ms (audio unavailable)";
        return;
      }
      const now = ctx.currentTime + 0.02;
      const notes = [
        { at: 0, hz: 392 },
        { at: beat2 / 1000, hz: 494 },
        { at: T_END / 1000, hz: 587 },
      ];
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(n.hz, now + n.at);
        g.gain.setValueAtTime(0.0001, now + n.at);
        g.gain.linearRampToValueAtTime(0.22, now + n.at + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + n.at + 0.115);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + n.at);
        osc.stop(now + n.at + 0.13);
        audioNodes.push(osc, g);
      });
    }

    if (watchBtn) watchBtn.addEventListener("click", () => playSilentTick());
    if (hearBtn) hearBtn.addEventListener("click", () => playAudioOnly());
    if (resetBtn) resetBtn.addEventListener("click", () => { updateBeatUI(180, true); playSilentTick(180); });
    if (compareBtn) {
      compareBtn.addEventListener("click", () => {
        const alt = alternate;
        comparePhase = comparePhase === 0 ? 1 : 0;
        const chosen = comparePhase === 1 ? 180 : alt;
        compareBtn.setAttribute("aria-pressed", comparePhase === 1 ? "true" : "false");
        compareBtn.textContent = comparePhase === 1 ? "Original (180 ms) · switch" : "Alternate (" + alt + " ms) · switch";
        updateBeatUI(chosen, true, true);
        playSilentTick(chosen);
      });
    }

    if (rail && midDot) {
      let dragging = false;
      let originalT2 = t2;
      const msFromClientX = (clientX) => {
        const r = rail.getBoundingClientRect();
        if (!r.width) return t2;
        const frac = (clientX - r.left) / r.width;
        return clampT2(frac * T_END);
      };
      rail.addEventListener("pointerdown", (e) => {
        dragging = true;
        originalT2 = t2;
        try { rail.setPointerCapture(e.pointerId); } catch {}
        updateBeatUI(msFromClientX(e.clientX), false);
      });
      rail.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        updateBeatUI(msFromClientX(e.clientX), false);
      });
      const finish = () => {
        if (!dragging) return;
        dragging = false;
        updateBeatUI(t2, true);
        playSilentTick(t2);
      };
      rail.addEventListener("pointerup", finish);
      rail.addEventListener("pointercancel", () => {
        if (dragging) updateBeatUI(originalT2, false);
        dragging = false;
      });
      midDot.addEventListener("keydown", (e) => {
        let next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") next = t2 + 20;
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = t2 - 20;
        else if (e.key === "Home") next = T_MIN;
        else if (e.key === "End") next = T_MAX;
        if (next !== null) {
          e.preventDefault();
          updateBeatUI(next, true);
          playSilentTick(next);
        }
      });
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible && !autoPlayed) {
          autoPlayed = true;
          if (!prefersReduced()) playSilentTick(t2);
        } else if (!visible) {
          clearPending();
        }
      }, { threshold: 0.35 });
      io.observe(fig);
    }
    document.addEventListener("visibilitychange", () => { if (document.hidden) clearPending(); });

    updateBeatUI(t2, false);
    setStillCompleted();
  });

  // ---- 6. The Final Cut · Inline Return to the Label (IV -> I) + Local Accessible SVG Export ----
  document.querySelectorAll("[data-fw-return]").forEach((root) => {
    const playBtn = root.querySelector("[data-fw-return-play]");
    const crop = root.querySelector("[data-fw-return-crop]");
    const sisters = [1, 2, 3].map((i) => root.querySelector('[data-fw-sister="' + i + '"]'));
    const emboss = [1, 2, 3].map((i) => root.querySelector('[data-fw-emboss="' + i + '"]'));
    const pulses = [1, 2, 3].map((i) => root.querySelector('[data-fw-pulse="' + i + '"]'));
    const lineEl = root.querySelector("[data-fw-return-line]");
    const restoreBtn = root.querySelector("[data-fw-return-restore]");
    const keepLink = root.querySelector("[data-fw-keep-mark]");
    const dataScript = document.getElementById("fw-sisters-data");

    let timers = [];
    let restoredLocally = false;

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    }

    function sistersRemovedNow() {
      if (restoredLocally) return false;
      const plateI = document.querySelector('[data-fw-plate="compression"]');
      if (plateI) return Number(plateI.getAttribute("data-step") || "0") >= 1;
      return readState().step >= 1;
    }

    function currentT2() {
      const plateIV = document.querySelector('[data-fw-plate="translation"]');
      if (plateIV) return Number(plateIV.getAttribute("data-t2") || "180");
      return readState().t2 || 180;
    }

    function buildExportSvgUrl(t2) {
      if (!dataScript) return null;
      let data = null;
      try { data = JSON.parse(dataScript.textContent || ""); } catch { return null; }
      if (!data || !Array.isArray(data.paths) || data.paths.length !== 3) return null;
      const d2 = Math.max(100, Math.min(560, Math.round(t2 / 20) * 20));
      const total = 1.2;
      const svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + data.viewBox + '" role="img" aria-labelledby="t d">',
        '<title id="t">Three sisters confirmation mark</title>',
        '<desc id="d">Three etched silhouettes paced to beats at 0, ' + d2 + ' and 660 milliseconds. Your table is booked.</desc>',
        "<style>",
        "rect.paper{fill:#F5F0E6}",
        ".s{fill:#161513;opacity:0.28;animation:pulse " + total + "s ease-out 1 forwards}",
        ".s1{animation-delay:0s}.s2{animation-delay:" + (d2 / 1000).toFixed(2) + "s}.s3{animation-delay:0.66s}",
        "@keyframes pulse{0%{opacity:0.28}40%{opacity:1;fill:#B82C15}100%{opacity:1;fill:#161513}}",
        "@media(prefers-reduced-motion:reduce){.s{animation:none;opacity:1;fill:#161513}}",
        "</style>",
        '<rect class="paper" width="116" height="60" rx="2"/>',
        '<path class="s s1" d="' + data.paths[0] + '"/>',
        '<path class="s s2" d="' + data.paths[1] + '"/>',
        '<path class="s s3" d="' + data.paths[2] + '"/>',
        "</svg>",
      ].join("");
      return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }

    function updateKeepMark(show, t2) {
      if (!keepLink) return;
      if (!show) { keepLink.setAttribute("hidden", ""); return; }
      const url = buildExportSvgUrl(t2);
      if (!url) { keepLink.setAttribute("hidden", ""); return; }
      keepLink.setAttribute("href", url);
      keepLink.removeAttribute("hidden");
    }

    function resetLayers(showInk) {
      sisters.forEach((el) => { if (el) el.style.opacity = showInk ? "0.92" : "0"; });
      emboss.forEach((el) => { if (el) el.style.opacity = "0"; });
      pulses.forEach((el) => { if (el) el.classList.remove("is-lit"); });
    }

    function runReplay() {
      clearTimers();
      if (crop) crop.removeAttribute("hidden");
      const removed = sistersRemovedNow();
      const t2 = currentT2();
      const onsets = [0, t2, 660];

      if (restoreBtn) restoreBtn.setAttribute("hidden", "");
      updateKeepMark(false, t2);
      root.setAttribute("data-state", removed ? "absent-playing" : "intact-playing");
      resetLayers(!removed);

      if (prefersReduced()) {
        pulses.forEach((p) => { if (p) p.classList.add("is-lit"); });
        if (removed) {
          if (lineEl) lineEl.textContent = "You took the sisters off the label.";
          if (restoreBtn) restoreBtn.removeAttribute("hidden");
          root.setAttribute("data-state", "absent-ready");
        } else {
          if (lineEl) lineEl.textContent = "Your table is booked.";
          updateKeepMark(true, t2);
          root.setAttribute("data-state", "intact-done");
        }
        return;
      }

      if (removed) {
        if (lineEl) lineEl.textContent = "You took the sisters off the label.";
        onsets.forEach((ms, idx) => {
          timers.push(window.setTimeout(() => {
            if (pulses[idx]) {
              pulses[idx].classList.remove("is-lit");
              void pulses[idx].offsetWidth;
              pulses[idx].classList.add("is-lit");
            }
          }, ms));
        });
        // Wait for one COMPLETE silent cycle before offering "Bring them back"
        timers.push(window.setTimeout(() => {
          if (restoreBtn) restoreBtn.removeAttribute("hidden");
          root.setAttribute("data-state", "absent-ready");
        }, 660 + 360));
      } else {
        if (lineEl) lineEl.textContent = "";
        onsets.forEach((ms, idx) => {
          timers.push(window.setTimeout(() => {
            if (pulses[idx]) pulses[idx].classList.add("is-lit");
            if (emboss[idx]) emboss[idx].style.opacity = "0.85";
            if (sisters[idx]) sisters[idx].style.opacity = "1";
            timers.push(window.setTimeout(() => {
              if (emboss[idx]) emboss[idx].style.opacity = "0.18";
            }, 220));
          }, ms));
        });
        timers.push(window.setTimeout(() => {
          if (lineEl) lineEl.textContent = "Your table is booked.";
          updateKeepMark(true, t2);
          root.setAttribute("data-state", "intact-done");
        }, 660 + 260));
      }
    }

    function runRestore() {
      clearTimers();
      restoredLocally = true;
      const t2 = currentT2();
      const onsets = [0, t2, 660];
      if (restoreBtn) restoreBtn.setAttribute("hidden", "");
      root.setAttribute("data-state", "restoring");
      resetLayers(false);
      writeState({ step: 0 });
      window.dispatchEvent(new CustomEvent("fw:sisters-restored"));

      if (prefersReduced()) {
        sisters.forEach((el) => { if (el) el.style.opacity = "1"; });
        if (lineEl) lineEl.textContent = "Your table is booked.";
        updateKeepMark(true, t2);
        root.setAttribute("data-state", "restored");
        return;
      }

      // Sweep light across embossed letterpress impressions at the visitor's three onsets
      onsets.forEach((ms, idx) => {
        timers.push(window.setTimeout(() => {
          if (pulses[idx]) pulses[idx].classList.add("is-lit");
          if (emboss[idx]) emboss[idx].style.opacity = "1";
          timers.push(window.setTimeout(() => {
            if (sisters[idx]) sisters[idx].style.opacity = "1";
            if (emboss[idx]) emboss[idx].style.opacity = "0.22";
          }, 140));
        }, ms));
      });
      timers.push(window.setTimeout(() => {
        if (lineEl) lineEl.textContent = "Your table is booked.";
        updateKeepMark(true, t2);
        root.setAttribute("data-state", "restored");
      }, 660 + 300));
    }

    if (playBtn) playBtn.addEventListener("click", runReplay);
    if (restoreBtn) restoreBtn.addEventListener("click", runRestore);
    window.addEventListener("fw:marks-changed", (e) => {
      if (e && e.detail && e.detail.step >= 1) restoredLocally = false;
    });
    document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimers(); });
  });

  // ---- 7. Section 05 Companion (#mcp): Try your brand + 5 handoffs + live JSON-RPC console ----
  const brandForm = document.getElementById("mcp-brand-form");
  const brandInput = document.getElementById("mcp-brand-input");
  const challengeInput = document.getElementById("mcp-challenge");
  const lensBar = document.getElementById("mcp-lens-bar");
  const lensTextEl = document.getElementById("mcp-lens-text");
  const lensClearBtn = document.getElementById("mcp-lens-clear");
  const exampleToggle = document.getElementById("mcp-example-toggle");
  const examplePillsWrap = document.getElementById("mcp-example-pills");
  const brandPills = Array.from(document.querySelectorAll("[data-brand-pill]"));
  const promptPreview = document.getElementById("mcp-prompt-preview");
  const copyBriefBtn = document.getElementById("mcp-copy-brief");
  const openClaude = document.getElementById("mcp-open-claude");
  const openChatGpt = document.getElementById("mcp-open-chatgpt");
  const copyNoMcpBtn = document.getElementById("mcp-copy-nomcp");
  const copyPromptBtn = document.getElementById("mcp-copy-prompt");
  const promptStatus = document.getElementById("mcp-prompt-status");

  if (brandForm && brandInput) {
    const ALLOW_LENSES = new Set(["compression", "selection", "expansion", "translation"]);
    let activeLens = null;

    function readLensFromUrl() {
      try {
        const params = new URLSearchParams(window.location.search);
        const vals = params.getAll("lens");
        if (vals.length === 1) {
          const clean = vals[0].trim().toLowerCase();
          if (ALLOW_LENSES.has(clean)) return clean;
        }
      } catch {}
      return null;
    }

    function sanitize(s) {
      return (s || "").replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
    }

    function validateInputs() {
      const rawBrand = brandInput.value || "";
      const rawCh = challengeInput ? challengeInput.value || "" : "";
      if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(rawBrand + rawCh)) {
        return { ok: false, error: "Please remove control characters before copying." };
      }
      const brand = sanitize(rawBrand);
      const challenge = sanitize(rawCh);
      if (brand.length < 2 || brand.length > 120) {
        return { ok: false, error: "Enter a brand name (2–120 characters) first." };
      }
      if (challenge.length > 0 && (challenge.length < 5 || challenge.length > 600)) {
        return { ok: false, error: "Leave the asset/question blank, or enter 5–600 characters." };
      }
      return { ok: true, brand, challenge };
    }

    function buildTask(brand, challenge) {
      const lensQ = activeLens ? COMPANION_LENS_QUESTIONS[activeLens] : null;
      const lines = [];
      if (lensQ) lines.push("Question in focus: " + lensQ);
      lines.push("Brand: " + brand);
      if (challenge) {
        lines.push("Public asset URL or question: " + challenge);
      } else {
        lines.push("Asset: none supplied yet — ask me which public asset matters most for this brand, and offer one provisional test to start with.");
      }
      lines.push("");
      lines.push(COMPANION_CORE_TASK);
      return lines.join("\n");
    }

    function buildBrief(brand, challenge) {
      const origin = window.location.origin;
      return [
        buildTask(brand, challenge),
        "",
        "Scoped research context (jacksmyth.fyi — use as a framework, not evidence about this brand; cite outside research separately):",
        "- Compression (33 websites, 10 categories, 1,369 AI answers, 44 rival pairs): 72% of distinctive website words did not appear; rival lexical overlap was 52% higher in AI answers. Counterexample: Canva, Figma and Affinity showed 50% lower rival overlap; UK breakdown cover was already flat. Missing words cannot measure missing meaning.",
        "- Selection (767 AU YouTube videos, 412 cited): 396 independent creators, 8 brand channels, 8 retailers/publishers. In 28 same-creator pairs, direct-answer won 82%; polish was 50%. In 111 AU Meta Muse grocery runs, 94.6% routed to Coles, Woolworths or Aldi; in 86 repeat pairs, retailer overlap was 0.79 vs #1 brand kappa 0.24.",
        "- Expansion (16 matched AU pairs): cited videos carried 2.3x spoken comparisons/min; 8-frame visual checks showed no separation. BRXND 2025 talk is a single-video check, separate from retrieval lift. 12-ad Transcript Blindfold Test is proposed (v1.1, not yet run).",
        "- Translation: shopper refusal of cheaper substitutes is untested; US Profound named-brand benchmark is reported/unverified.",
        "",
        "Full index: " + origin + "/research.md",
      ].join("\n");
    }

    function buildSourcesPrompt(brand, challenge) {
      const origin = window.location.origin;
      return [
        buildTask(brand, challenge),
        "",
        "Public research context (use as a framework with all sample caveats and counterarguments intact; cite outside research separately; if you cannot inspect a source, say so):",
        ...PUBLIC_RESEARCH_PATHS.map((p) => origin + p),
      ].join("\n");
    }

    function buildConnectedPrompt(brand, challenge) {
      const mcpUrl = (document.getElementById("mcpurl")?.textContent || (window.location.origin + "/mcp")).trim();
      const lensQ = activeLens ? COMPANION_LENS_QUESTIONS[activeLens] : null;
      const args = ["brand: " + JSON.stringify(brand)];
      if (challenge) args.push("challenge: " + JSON.stringify(challenge));
      if (lensQ) args.push("context: " + JSON.stringify(lensQ));
      return [
        ...(lensQ ? ["Question in focus: " + lensQ] : []),
        "Use Jack Smyth’s read-only MCP server (" + mcpUrl + ") to call see_your_brand({ " + args.join(", ") + " }).",
        "",
        challenge
          ? COMPANION_CORE_TASK
          : "Ask which public asset matters most for " + brand + " and offer one provisional test. " + COMPANION_CORE_TASK,
        "",
        "Keep all sample limits and rival caveats intact; cite any outside research separately.",
      ].join("\n");
    }

    function selectPreviewText(text) {
      if (!promptPreview) return;
      promptPreview.textContent = text;
      const drawer = promptPreview.closest("details");
      if (drawer) drawer.open = true;
      try {
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(promptPreview);
        sel.removeAllRanges();
        sel.addRange(range);
      } catch {}
    }

    async function copyOrSelect(text, okMsg) {
      if (promptPreview) promptPreview.textContent = text;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(text);
          if (promptStatus) promptStatus.textContent = okMsg;
          return true;
        }
      } catch {}
      selectPreviewText(text);
      if (promptStatus) promptStatus.textContent = "Automatic copy was blocked — the complete prompt is selected below for manual copy.";
      return false;
    }

    function syncLensBar() {
      if (!lensBar) return;
      if (activeLens && COMPANION_LENS_LABELS[activeLens]) {
        lensBar.removeAttribute("hidden");
        if (lensTextEl) lensTextEl.textContent = COMPANION_LENS_LABELS[activeLens];
      } else {
        lensBar.setAttribute("hidden", "");
      }
    }

    function syncPreview(mode) {
      const b = sanitize(brandInput.value) || "your brand";
      const ch = sanitize(challengeInput ? challengeInput.value : "");
      if (promptPreview) {
        if (mode === "connected") promptPreview.textContent = buildConnectedPrompt(b, ch);
        else if (mode === "sources") promptPreview.textContent = buildSourcesPrompt(b, ch);
        else promptPreview.textContent = buildBrief(b, ch);
      }
    }

    activeLens = readLensFromUrl();
    syncLensBar();
    syncPreview("brief");

    if (lensClearBtn) {
      lensClearBtn.addEventListener("click", () => {
        activeLens = null;
        syncLensBar();
        syncPreview("brief");
        try {
          const url = new URL(window.location.href);
          url.searchParams.delete("lens");
          url.hash = "#mcp";
          window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
        } catch {}
      });
    }

    if (exampleToggle && examplePillsWrap) {
      exampleToggle.addEventListener("click", () => {
        const open = examplePillsWrap.hasAttribute("hidden");
        if (open) examplePillsWrap.removeAttribute("hidden");
        else examplePillsWrap.setAttribute("hidden", "");
        exampleToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    brandPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const name = pill.getAttribute("data-brand-pill") || DEFAULT_DEMO_BRAND;
        brandInput.value = name;
        brandPills.forEach((p) => p.setAttribute("aria-pressed", p === pill ? "true" : "false"));
        syncPreview("brief");
        brandInput.focus();
      });
    });

    brandInput.addEventListener("input", () => syncPreview("brief"));
    if (challengeInput) challengeInput.addEventListener("input", () => syncPreview("brief"));

    async function handleBriefSubmit() {
      const v = validateInputs();
      if (!v.ok) {
        if (promptStatus) promptStatus.textContent = v.error;
        brandInput.focus();
        return;
      }
      await copyOrSelect(buildBrief(v.brand, v.challenge), "Copied self-contained brief — paste into any assistant.");
    }

    brandForm.addEventListener("submit", (e) => {
      e.preventDefault();
      void handleBriefSubmit();
    });

    if (copyNoMcpBtn) {
      copyNoMcpBtn.addEventListener("click", () => {
        const v = validateInputs();
        if (!v.ok) { if (promptStatus) promptStatus.textContent = v.error; brandInput.focus(); return; }
        void copyOrSelect(buildSourcesPrompt(v.brand, v.challenge), "Copied prompt with public study links.");
      });
    }
    if (copyPromptBtn) {
      copyPromptBtn.addEventListener("click", () => {
        const v = validateInputs();
        if (!v.ok) { if (promptStatus) promptStatus.textContent = v.error; brandInput.focus(); return; }
        void copyOrSelect(buildConnectedPrompt(v.brand, v.challenge), "Copied prompt for a connected MCP assistant.");
      });
    }

    function wireExternalAssistant(linkEl, baseUrl, label) {
      if (!linkEl) return;
      linkEl.addEventListener("click", (e) => {
        const v = validateInputs();
        if (!v.ok) {
          e.preventDefault();
          if (promptStatus) promptStatus.textContent = v.error;
          brandInput.focus();
          return;
        }
        const prompt = buildSourcesPrompt(v.brand, v.challenge);
        if (promptPreview) promptPreview.textContent = prompt;
        const fullUrl = baseUrl + "?q=" + encodeURIComponent(prompt);
        if (fullUrl.length > MAX_ASSISTANT_URL_LEN) {
          e.preventDefault();
          selectPreviewText(prompt);
          linkEl.setAttribute("href", baseUrl);
          if (promptStatus) {
            promptStatus.innerHTML =
              'Prompt exceeds 2,000-character URL limit — complete text selected below for manual copy. <a href="' +
              baseUrl +
              '" target="_blank" rel="noopener">Open ' +
              label +
              " blank ↗</a>";
          }
          return;
        }
        linkEl.setAttribute("href", fullUrl);
      });
    }
    wireExternalAssistant(openClaude, "https://claude.ai/new", "Claude");
    wireExternalAssistant(openChatGpt, "https://chatgpt.com/", "ChatGPT");
  }

  // Developer JSON-RPC inspector inside closed disclosure
  const demoBtns = Array.from(document.querySelectorAll("[data-mcp-demo]"));
  const demoOut = document.getElementById("mcp-console-out");
  const demoMeta = document.getElementById("mcp-console-meta");
  const demoBadge = document.getElementById("mcp-console-badge");
  const DEMOS = {
    brand: {
      tool: "see_your_brand",
      args: { brand: DEFAULT_DEMO_BRAND, category: DEFAULT_DEMO_CATEGORY, challenge: DEFAULT_DEMO_CHALLENGE },
      badge: "WAYS OF SEEING · GENERATED SYNTHESIS",
    },
    profile: { tool: "get_profile", args: {}, badge: "SOURCE-BACKED · READ-ONLY" },
    strategy: {
      tool: "apply_strategy",
      args: { brief: "How should a brand keep distinctive details from disappearing in AI summaries?" },
      badge: "GENERATED SYNTHESIS · NOT JACK'S DIRECT WORDS",
    },
    youtube: { tool: "search", args: { query: "YouTube", limit: 4 }, badge: "DETERMINISTIC SEARCH · SOURCE-BACKED" },
  };
  if (demoBtns.length && demoOut) {
    demoBtns.forEach((btn) => {
      btn.addEventListener("click", async () => {
        const spec = DEMOS[btn.getAttribute("data-mcp-demo") || ""];
        if (!spec) return;
        demoBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
        if (demoMeta) demoMeta.textContent = "POST /mcp -> tools/call (" + spec.tool + ") …";
        if (demoBadge) demoBadge.textContent = "CALLING LIVE MCP…";
        demoOut.textContent = "// Sending JSON-RPC 2.0 request to /mcp ...";
        const t0 = performance.now();
        try {
          const res = await fetch("/mcp", {
            method: "POST",
            headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
            body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method: "tools/call", params: { name: spec.tool, arguments: spec.args } }),
          });
          const raw = await res.text();
          const dataLine = raw.split("\n").find((l) => l.startsWith("data:"));
          const rpc = JSON.parse(dataLine ? dataLine.slice(5) : raw);
          const payload = rpc && rpc.result && rpc.result.content && rpc.result.content[0] ? rpc.result.content[0].text : JSON.stringify(rpc, null, 2);
          let pretty = payload;
          try { pretty = JSON.stringify(JSON.parse(payload), null, 2); } catch {}
          const ms = Math.round(performance.now() - t0);
          if (demoMeta) demoMeta.textContent = "POST /mcp -> " + spec.tool + " · HTTP " + res.status + " · " + ms + "ms";
          if (demoBadge) demoBadge.textContent = spec.badge;
          demoOut.textContent = pretty.length > 2600 ? pretty.slice(0, 2600) + "\n// … truncated for preview" : pretty;
        } catch {
          if (demoBadge) demoBadge.textContent = "ERROR";
          demoOut.textContent = "// Could not reach /mcp right now. Try again.";
        }
      });
    });
  }

  // ---- 8. Section 06 Hash migration, ancestor <details> auto-open, nav disclosure, Command Palette ----
  const MOVED_HOME_HASHES = {
    "#studies": "/research#studies",
    "#three-bets": "/research#three-bets",
    "#f": "/research#f",
    "#q": "/research#q",
    "#answer": "/research#answer",
    "#brxnd-exhibit": "/expansion#brxnd-exhibit",
    "#species-pulse": "/reflections#pulse",
    "#pulse-humans": "/reflections#pulse",
    "#pulse-agents": "/reflections#pulse",
    "#pulse-bar": "/reflections#pulse",
    "#pulse-bots": "/reflections#pulse",
    "#pulse-cwv": "/reflections#pulse",
  };

  function revealTargetHash(hashStr, shouldFocus) {
    if (!hashStr || hashStr === "#") return;
    let id = hashStr.slice(1);
    try { id = decodeURIComponent(id); } catch {}
    if (!id) return;
    if (window.location.pathname === "/" && MOVED_HOME_HASHES[hashStr]) {
      const dest = MOVED_HOME_HASHES[hashStr];
      const [destPath, destHash] = dest.split("#");
      const q = window.location.search || "";
      window.location.replace(destPath + q + (destHash ? "#" + destHash : ""));
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    if (target.tagName === "DIALOG") {
      const opener = document.getElementById("cmd-open");
      if (opener) opener.focus();
      return;
    }
    // Open ancestor <details> outside-in
    const ancestors = [];
    let cur = target;
    while (cur && cur !== document.body) {
      if (cur.tagName === "DETAILS") ancestors.push(cur);
      cur = cur.parentElement;
    }
    ancestors.reverse().forEach((d) => { d.open = true; });
    if (id === "answer") {
      const f = document.getElementById("f");
      if (f) f.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth", block: "center" });
      return;
    }
    target.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth", block: "start" });
    if (shouldFocus) {
      const hadTab = target.hasAttribute("tabindex");
      if (!hadTab) target.setAttribute("tabindex", "-1");
      try { target.focus({ preventScroll: true }); } catch {}
    }
  }

  window.addEventListener("hashchange", () => revealTargetHash(window.location.hash, true));
  if (window.location.hash) {
    window.requestAnimationFrame(() => revealTargetHash(window.location.hash, false));
  }

  // Same-page hash click (including re-clicking the current hash)
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.classList.contains("sk") || a.hasAttribute("download")) return;
    const href = a.getAttribute("href") || "";
    if (!href.includes("#")) return;
    try {
      const u = new URL(a.href, window.location.href);
      if (u.origin === window.location.origin && u.pathname === window.location.pathname && u.hash) {
        if (window.location.pathname === "/" && MOVED_HOME_HASHES[u.hash]) {
          e.preventDefault();
          revealTargetHash(u.hash, true);
          return;
        }
        const navDetails = a.closest("details.nav-ways");
        if (navDetails) navDetails.open = false;
        window.requestAnimationFrame(() => revealTargetHash(u.hash, true));
      }
    } catch {}
  });

  // Responsive "Ways of seeing" disclosure: Escape closes and restores focus to summary
  const navWays = document.querySelector("details.nav-ways");
  if (navWays) {
    const navSummary = navWays.querySelector("summary");
    const closeOutside = (event) => {
      if (navWays.open && !navWays.contains(event.target)) navWays.open = false;
    };
    document.addEventListener("click", closeOutside);
    document.addEventListener("focusin", closeOutside);
    navWays.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navWays.open) {
        e.preventDefault();
        navWays.open = false;
        if (navSummary) navSummary.focus();
      }
    });
  }

  // Native <dialog> Command Palette (⌘K) with old-route aliases
  const dlg = document.getElementById("cmd-palette");
  const openBtn = document.getElementById("cmd-open");
  const filterInput = document.getElementById("cmd-filter");
  const cmdItems = Array.from(document.querySelectorAll("[data-cmd-item]"));
  if (dlg && typeof dlg.showModal === "function") {
    const filterCommands = (q) => {
      const needle = (q || "").trim().toLowerCase();
      cmdItems.forEach((item) => {
        const hay = ((item.textContent || "") + " " + (item.getAttribute("data-cmd-aliases") || "")).toLowerCase();
        if (!needle || hay.includes(needle)) item.removeAttribute("hidden");
        else item.setAttribute("hidden", "");
      });
    };
    const openPalette = () => {
      if (dlg.open) return;
      if (filterInput) { filterInput.value = ""; filterCommands(""); }
      dlg.showModal();
      if (filterInput) filterInput.focus();
    };
    if (openBtn) openBtn.addEventListener("click", openPalette);
    if (filterInput) filterInput.addEventListener("input", () => filterCommands(filterInput.value));
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dlg.open) dlg.close();
        else openPalette();
      }
    });
    cmdItems.forEach((item) => {
      item.addEventListener("click", () => {
        if (item.getAttribute("data-cmd-action") === "copy-mcp") {
          if (navigator.clipboard) navigator.clipboard.writeText(window.location.origin + "/mcp").catch(() => {});
          dlg.close();
        } else if (item.tagName === "A") {
          dlg.close();
        }
      });
    });
    dlg.addEventListener("close", () => { dlg.returnValue = ""; });
  }
})();
`;
