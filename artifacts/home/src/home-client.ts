// Ultra-lean client-side interactive layer for jacksmyth.fyi (Two Sides: Seeing & Making).
// Zero telemetry beacons, zero forced reflows, zero third-party requests.
// Handles:
//   1. Ways of Seeing: Plates I–IV + The Return (same rich craft, rAF-batched, zero offsetWidth reflows)
//   2. Ways of Making: 4 interactive standalone specimen previews + copy MCP URL

import { WINE_STEPS } from "./plates.js";

export const homeClientScript =
  `const WINE_STEPS=${JSON.stringify(WINE_STEPS)};\n` +
  String.raw`(() => {
  if (window.__fwClientInit) return;
  window.__fwClientInit = true;
  document.documentElement.classList.add("fw-js");

  const prefersReduced = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const memState = { step: 0, t2: 180, zip: 0 };
  let sharedAudioCtx = null;
  function getAudioCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedAudioCtx) {
      try { sharedAudioCtx = new Ctx(); } catch { return null; }
    }
    if (sharedAudioCtx && sharedAudioCtx.state === "suspended") sharedAudioCtx.resume().catch(() => {});
    return sharedAudioCtx;
  }

  // ---- Side A · Plate I (Compression wine label) ----
  document.querySelectorAll('[data-fw-plate="compression"]').forEach((fig) => {
    const range = fig.querySelector('input[type="range"]');
    const copyEl = fig.querySelector("[data-fw-wine-text]");
    const countEl = fig.querySelector("[data-fw-wine-count]");
    const marks = Array.from(fig.querySelectorAll("[data-fw-mark]"));
    const stepBtns = Array.from(fig.querySelectorAll("[data-fw-step-dir]"));
    let step = 0;

    function render(next) {
      step = Math.max(0, Math.min(5, Math.round(Number(next) || 0)));
      memState.step = step;
      fig.setAttribute("data-step", String(step));
      if (range && range.value !== String(step)) range.value = String(step);
      const label = step + " of 5 details replaced";
      if (range) range.setAttribute("aria-valuetext", label);
      if (countEl) countEl.textContent = label;
      if (copyEl) copyEl.textContent = WINE_STEPS[step] || WINE_STEPS[0];
      marks.forEach((img) => {
        const idx = Number(img.getAttribute("data-fw-mark") || "0");
        img.style.opacity = step >= idx ? "0" : "1";
      });
      window.dispatchEvent(new CustomEvent("fw:marks-changed", { detail: { step } }));
    }

    if (range) {
      range.addEventListener("input", () => render(range.value));
      range.addEventListener("change", () => render(range.value));
    }
    stepBtns.forEach((b) => b.addEventListener("click", () => render(step + Number(b.getAttribute("data-fw-step-dir") || "0"))));
    window.addEventListener("fw:sisters-restored", () => { if (step >= 1) render(0); });
    render(0);
  });

  // ---- Side A · Plate II (Selection zip reveal) ----
  document.querySelectorAll('[data-fw-plate="selection"]').forEach((fig) => {
    const stage = fig.querySelector("[data-fw-bag-stage]");
    const reveal = fig.querySelector("[data-fw-mask-reveal]");
    const railFill = fig.querySelector("[data-fw-rail-fill]");
    const ring = fig.querySelector("[data-fw-ring]");
    const zipBtn = fig.querySelector("[data-fw-zip-btn]");
    const lineEl = fig.querySelector("[data-fw-bag-line]");
    const X_MIN = 256, X_MAX = 640;
    let progress = 0;

    function render(p) {
      progress = Math.max(0, Math.min(1, Number(p) || 0));
      memState.zip = progress;
      const pct = Math.round(progress * 100);
      const isOpen = progress >= 0.65;
      fig.setAttribute("data-open", isOpen ? "1" : "0");
      if (reveal) reveal.style.clipPath = "inset(0 " + Math.max(0, (1 - progress) * 100).toFixed(2) + "% 0 0)";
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
      if (lineEl) lineEl.textContent = isOpen ? "The tag makes a claim. The glove gives you something to check." : "";
    }

    if (zipBtn) zipBtn.addEventListener("click", () => render(progress >= 0.65 ? 0 : 1));
    if (ring && stage) {
      let dragging = false, startX = 0, startY = 0, locked = false;
      const update = (cx) => {
        const rect = stage.getBoundingClientRect();
        if (!rect.width) return;
        const l = rect.left + rect.width * (X_MIN / 1000);
        const r = rect.left + rect.width * (X_MAX / 1000);
        render((cx - l) / Math.max(1, r - l));
      };
      ring.addEventListener("pointerdown", (e) => {
        dragging = true; locked = false; startX = e.clientX; startY = e.clientY;
        try { ring.setPointerCapture(e.pointerId); } catch {}
      });
      ring.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = Math.abs(e.clientX - startX), dy = Math.abs(e.clientY - startY);
        if (!locked && dy > dx && dy > 10) { dragging = false; return; }
        if (dx > 4) locked = true;
        if (locked) { e.preventDefault(); update(e.clientX); }
      });
      ring.addEventListener("pointerup", (e) => {
        if (!dragging) return;
        dragging = false;
        if (locked) render(progress >= 0.5 ? 1 : 0);
        else if (Math.abs(e.clientX - startX) <= 4 && Math.abs(e.clientY - startY) <= 6) render(progress >= 0.65 ? 0 : 1);
      });
      ring.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); render(progress + 0.2); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); render(progress - 0.2); }
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); render(progress >= 0.65 ? 0 : 1); }
      });
    }
    render(0);
  });

  // ---- Side A · Plate III (Expansion door + Web Audio A/B) ----
  document.querySelectorAll('[data-fw-plate="expansion"]').forEach((fig) => {
    const shadowEl = fig.querySelector("[data-fw-door-shadow]");
    const latchEl = fig.querySelector("[data-fw-door-latch]");
    const barEl = fig.querySelector("[data-fw-strip-bar]");
    const statusEl = fig.querySelector("[data-fw-strip-status]");
    const audioBtns = Array.from(fig.querySelectorAll("[data-fw-audio]"));
    const DURATION = 6.0;
    let mode = "idle", rafId = 0, startedAt = 0, playheadSec = 0, nodes = [], loopTimer = 0;

    function stopAudio() {
      if (loopTimer) { clearTimeout(loopTimer); loopTimer = 0; }
      nodes.forEach((n) => { try { n.stop && n.stop(); } catch {} try { n.disconnect && n.disconnect(); } catch {} });
      nodes = [];
    }

    function scheduleTrack(track, offsetSec) {
      stopAudio();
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
      nodes.push(master);
      const events = track === "A"
        ? [{ t: 0, dur: 1.8, f: [261.63, 329.63, 392] }, { t: 1.5, dur: 1.8, f: [293.66, 369.99, 440] }, { t: 3, dur: 1.8, f: [329.63, 392, 493.88] }, { t: 4.5, dur: 1.45, f: [392, 493.88, 587.33] }]
        : [{ t: 0, dur: 1.8, f: [261.63, 277.18, 369.99] }, { t: 1.5, dur: 1.8, f: [246.94, 261.63, 349.23] }, { t: 3, dur: 1.8, f: [233.08, 246.94, 329.63] }, { t: 4.5, dur: 1.45, f: [220, 233.08, 311.13] }];
      events.forEach((ev) => {
        if (ev.t + ev.dur <= offsetSec) return;
        const startRel = Math.max(0, ev.t - offsetSec);
        const playDur = Math.max(0.05, ev.t + ev.dur - Math.max(offsetSec, ev.t));
        ev.f.forEach((hz) => {
          const osc = ctx.createOscillator(), g = ctx.createGain();
          osc.type = "sine"; osc.frequency.setValueAtTime(hz, now + startRel);
          g.gain.setValueAtTime(0.0001, now + startRel);
          g.gain.linearRampToValueAtTime(0.093, now + startRel + 0.14);
          g.gain.linearRampToValueAtTime(0.0001, now + startRel + playDur);
          osc.connect(g); g.connect(master);
          osc.start(now + startRel); osc.stop(now + startRel + playDur + 0.02);
          nodes.push(osc, g);
        });
      });
      loopTimer = window.setTimeout(() => {
        if (mode === "A" || mode === "B") { startedAt = performance.now(); playheadSec = 0; scheduleTrack(mode, 0); }
      }, Math.round(rem * 1000));
      return true;
    }

    function applyFrame(sec) {
      const s = ((sec % DURATION) + DURATION) % DURATION;
      if (barEl) barEl.style.width = ((s / DURATION) * 100).toFixed(2) + "%";
      if (prefersReduced()) return;
      if (shadowEl) {
        if (s >= 1.6 && s <= 4.0) {
          const u = (s - 1.6) / 2.4;
          shadowEl.style.opacity = (Math.sin(u * Math.PI) * 0.72).toFixed(3);
          shadowEl.style.transform = "translateX(" + (-30 + u * 130).toFixed(2) + "%)";
        } else shadowEl.style.opacity = "0";
      }
      if (latchEl) {
        if (s >= 4.5 && s <= 5.4) {
          const u = (s - 4.5) / 0.9;
          latchEl.style.opacity = (Math.sin(u * Math.PI) * 0.85).toFixed(3);
          latchEl.style.transform = "rotate(" + (Math.sin(u * Math.PI) * 14).toFixed(2) + "deg)";
        } else { latchEl.style.opacity = "0"; latchEl.style.transform = "rotate(0deg)"; }
      }
    }

    function tick() {
      if (mode === "idle") return;
      playheadSec = ((performance.now() - startedAt) / 1000) % DURATION;
      applyFrame(playheadSec);
      rafId = window.requestAnimationFrame(tick);
    }

    function stopAll() {
      mode = "idle"; playheadSec = 0;
      if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
      stopAudio(); applyFrame(0);
      audioBtns.forEach((b) => { if (b.getAttribute("data-fw-audio") !== "stop") b.setAttribute("aria-pressed", "false"); });
      if (statusEl) statusEl.textContent = "Still · 6 s loop";
    }

    audioBtns.forEach((b) => b.addEventListener("click", () => {
      const next = b.getAttribute("data-fw-audio") || "stop";
      if (next === "stop") { stopAll(); return; }
      if (mode === "idle") { playheadSec = 0; startedAt = performance.now(); }
      else { playheadSec = ((performance.now() - startedAt) / 1000) % DURATION; startedAt = performance.now() - playheadSec * 1000; }
      mode = next;
      scheduleTrack(mode, playheadSec);
      if (!rafId) rafId = window.requestAnimationFrame(tick);
      audioBtns.forEach((btn) => { if (btn.getAttribute("data-fw-audio") !== "stop") btn.setAttribute("aria-pressed", btn.getAttribute("data-fw-audio") === mode ? "true" : "false"); });
      if (statusEl) statusEl.textContent = mode === "A" ? "Playing A · warm rising chord" : mode === "B" ? "Playing B · unresolved close notes" : "Silent · 6 s loop";
    }));
    document.addEventListener("visibilitychange", () => { if (document.hidden && mode !== "idle") stopAll(); });
  });

  // ---- Side A · Plate IV (Translation 3-beat tick — rAF batched, zero forced reflow) ----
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
    const T_MIN = 100, T_MAX = 560, T_END = 660;
    let t2 = 180, timers = [], audioNodes = [];

    function clearPending() {
      timers.forEach((id) => clearTimeout(id)); timers = [];
      audioNodes.forEach((n) => { try { n.stop && n.stop(); } catch {} try { n.disconnect && n.disconnect(); } catch {} });
      audioNodes = [];
    }
    const clampT2 = (v) => Math.round(Math.max(T_MIN, Math.min(T_MAX, Number(v) || 180)) / 20) * 20;

    function updateBeat(val) {
      t2 = clampT2(val);
      memState.t2 = t2;
      fig.setAttribute("data-t2", String(t2));
      if (midDot) {
        midDot.style.left = ((t2 / T_END) * 100).toFixed(2) + "%";
        midDot.setAttribute("aria-valuenow", String(t2));
        midDot.setAttribute("aria-valuetext", t2 + " milliseconds");
      }
      if (readout) readout.textContent = "0 · " + t2 + " · 660 ms";
    }

    function playTick(custom) {
      clearPending();
      const beat2 = clampT2(custom !== undefined ? custom : t2);
      if (prefersReduced()) return;
      const dLen = 62, uLen = 136;
      if (downEl) { downEl.style.transition = "none"; downEl.style.strokeDasharray = String(dLen); downEl.style.strokeDashoffset = String(dLen); }
      if (upEl) { upEl.style.transition = "none"; upEl.style.strokeDasharray = String(uLen); upEl.style.strokeDashoffset = String(uLen); }
      if (settleEl) { settleEl.style.transition = "none"; settleEl.style.opacity = "0"; settleEl.style.transform = "scale(0.4)"; }
      // Use double-rAF instead of void fig.offsetWidth to prevent forced reflow
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const d1 = Math.max(80, Math.min(180, beat2 - 15));
        if (downEl) { downEl.style.transition = "stroke-dashoffset " + d1 + "ms cubic-bezier(0.22,1,0.36,1)"; downEl.style.strokeDashoffset = "0"; }
        const d2 = Math.max(110, Math.min(340, T_END - beat2));
        timers.push(window.setTimeout(() => {
          if (upEl) { upEl.style.transition = "stroke-dashoffset " + d2 + "ms cubic-bezier(0.22,1,0.36,1)"; upEl.style.strokeDashoffset = "0"; }
        }, beat2));
        timers.push(window.setTimeout(() => {
          if (settleEl) { settleEl.style.transition = "opacity 120ms ease, transform 140ms cubic-bezier(0.22,1,0.36,1)"; settleEl.style.opacity = "1"; settleEl.style.transform = "scale(1)"; }
        }, T_END));
      }));
    }

    function playAudio() {
      clearPending();
      const ctx = getAudioCtx(); if (!ctx) return;
      const now = ctx.currentTime + 0.02;
      [{ at: 0, hz: 392 }, { at: t2 / 1000, hz: 494 }, { at: T_END / 1000, hz: 587 }].forEach((n) => {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = "sine"; osc.frequency.setValueAtTime(n.hz, now + n.at);
        g.gain.setValueAtTime(0.0001, now + n.at);
        g.gain.linearRampToValueAtTime(0.22, now + n.at + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + n.at + 0.115);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + n.at); osc.stop(now + n.at + 0.13);
        audioNodes.push(osc, g);
      });
    }

    if (watchBtn) watchBtn.addEventListener("click", () => playTick());
    if (hearBtn) hearBtn.addEventListener("click", playAudio);
    if (resetBtn) resetBtn.addEventListener("click", () => { updateBeat(180); playTick(180); });
    if (rail && midDot) {
      let dragging = false;
      const fromX = (cx) => { const r = rail.getBoundingClientRect(); return r.width ? clampT2(((cx - r.left) / r.width) * T_END) : t2; };
      rail.addEventListener("pointerdown", (e) => { dragging = true; try { rail.setPointerCapture(e.pointerId); } catch {} updateBeat(fromX(e.clientX)); });
      rail.addEventListener("pointermove", (e) => { if (dragging) updateBeat(fromX(e.clientX)); });
      rail.addEventListener("pointerup", () => { if (!dragging) return; dragging = false; playTick(t2); });
      midDot.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); updateBeat(t2 + 20); playTick(t2); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); updateBeat(t2 - 20); playTick(t2); }
      });
    }
    updateBeat(180);
  });

  // ---- Side A · Return to the Label (IV -> I) ----
  document.querySelectorAll("[data-fw-return]").forEach((root) => {
    const playBtn = root.querySelector("[data-fw-return-play]");
    const crop = root.querySelector("[data-fw-return-crop]");
    const sisters = [1, 2, 3].map((i) => root.querySelector('[data-fw-sister="' + i + '"]'));
    const emboss = [1, 2, 3].map((i) => root.querySelector('[data-fw-emboss="' + i + '"]'));
    const pulses = [1, 2, 3].map((i) => root.querySelector('[data-fw-pulse="' + i + '"]'));
    const lineEl = root.querySelector("[data-fw-return-line]");
    const restoreBtn = root.querySelector("[data-fw-return-restore]");
    let timers = [];
    const clear = () => { timers.forEach((id) => clearTimeout(id)); timers = []; };
    const reset = (show) => {
      sisters.forEach((el) => { if (el) el.style.opacity = show ? "0.92" : "0"; });
      emboss.forEach((el) => { if (el) el.style.opacity = "0"; });
      pulses.forEach((el) => { if (el) el.classList.remove("is-lit"); });
    };

    if (playBtn) playBtn.addEventListener("click", () => {
      clear();
      if (crop) crop.removeAttribute("hidden");
      const removed = memState.step >= 1;
      const onsets = [0, memState.t2 || 180, 660];
      if (restoreBtn) restoreBtn.setAttribute("hidden", "");
      reset(!removed);
      if (removed) {
        if (lineEl) lineEl.textContent = "You took the sisters off the label.";
        onsets.forEach((ms, idx) => timers.push(window.setTimeout(() => { if (pulses[idx]) pulses[idx].classList.add("is-lit"); }, ms)));
        timers.push(window.setTimeout(() => { if (restoreBtn) restoreBtn.removeAttribute("hidden"); }, 960));
      } else {
        if (lineEl) lineEl.textContent = "";
        onsets.forEach((ms, idx) => timers.push(window.setTimeout(() => {
          if (pulses[idx]) pulses[idx].classList.add("is-lit");
          if (emboss[idx]) emboss[idx].style.opacity = "0.85";
          if (sisters[idx]) sisters[idx].style.opacity = "1";
        }, ms)));
        timers.push(window.setTimeout(() => { if (lineEl) lineEl.textContent = "Your table is booked."; }, 900));
      }
    });
    if (restoreBtn) restoreBtn.addEventListener("click", () => {
      clear();
      memState.step = 0;
      window.dispatchEvent(new CustomEvent("fw:sisters-restored"));
      restoreBtn.setAttribute("hidden", "");
      reset(true);
      if (lineEl) lineEl.textContent = "Your table is booked.";
    });
  });

  // ---- Side B · Specimen 01: Brand Smoothing Test ----
  const SMOOTH_DATA = {
    "cotton-on": {
      verdict: 'AI kept two words: <strong>affordable &amp; basics.</strong>',
      left: ["sun-drenched", "effortless", "Aussie vibe"],
      mid: ["affordable", "basics"],
      right: ["fast fashion", "return window", "click & collect"],
      surv: "13%", mult: "1.8×",
    },
    subaru: {
      verdict: 'AI kept two words: <strong>all-wheel &amp; reliable.</strong>',
      left: ["do more", "adventure-led", "boxer feel"],
      mid: ["all-wheel", "reliable"],
      right: ["safety rating", "SUV family", "resale value"],
      surv: "20%", mult: "1.5×",
    },
  };
  document.querySelectorAll("[data-smooth-brand]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-smooth-brand");
      const d = key && SMOOTH_DATA[key]; if (!d) return;
      const root = btn.closest('[data-specimen="smoothing"]'); if (!root) return;
      root.querySelectorAll("[data-smooth-brand]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      const v = root.querySelector("[data-smooth-verdict]"); if (v) v.innerHTML = d.verdict;
      const s = root.querySelector("[data-smooth-surv]"); if (s) s.textContent = d.surv;
      const m = root.querySelector("[data-smooth-mult]"); if (m) m.textContent = d.mult;
      root.querySelectorAll("[data-smooth-left] text").forEach((t, i) => { t.textContent = d.left[i] || ""; });
      root.querySelectorAll("[data-smooth-mid] text").forEach((t, i) => { t.textContent = d.mid[i] || ""; });
      root.querySelectorAll("[data-smooth-right] text").forEach((t, i) => { t.textContent = d.right[i] || ""; });
    });
  });

  // ---- Side B · Specimen 02: Myna Receipt / MCP Toggle ----
  document.querySelectorAll("[data-myna-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.getAttribute("data-myna-view");
      const root = btn.closest('[data-specimen="myna"]'); if (!root) return;
      root.querySelectorAll("[data-myna-view]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      root.querySelectorAll("[data-myna-panel]").forEach((p) => {
        if (p.getAttribute("data-myna-panel") === view) p.removeAttribute("hidden");
        else p.setAttribute("hidden", "");
      });
    });
  });

  // ---- Side B · Specimen 03: Invisibility Audit Dual-Axis Gauge ----
  const INV_DATA = {
    distinct: { score: "19", band: "Distinctive", note: "Low category convergence · anchored to declared voice", a: 16, b: 24 },
    smoothed: { score: "78", band: "Invisible", note: "High convergence toward category centroid · drifting into price-only copy", a: 84, b: 67 },
  };
  document.querySelectorAll("[data-inv-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-inv-mode");
      const d = mode && INV_DATA[mode]; if (!d) return;
      const root = btn.closest('[data-specimen="invisibility"]'); if (!root) return;
      root.querySelectorAll("[data-inv-mode]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      const set = (sel, txt) => { const el = root.querySelector(sel); if (el) el.textContent = txt; };
      set("[data-inv-score]", d.score); set("[data-inv-band]", d.band); set("[data-inv-note]", d.note);
      set("[data-inv-a]", d.a + " / 100"); set("[data-inv-b]", d.b + " / 100");
      const barA = root.querySelector("[data-inv-a-bar]"); if (barA) barA.style.width = d.a + "%";
      const barB = root.querySelector("[data-inv-b-bar]"); if (barB) barB.style.width = d.b + "%";
    });
  });

  // ---- Side B · Specimen 04: Australian Agent Audit Brand Inspector ----
  const AA_DATA = {
    hnry: { name: "Hnry (Lorikeet Concierge)", score: "4.1 / 5", detail: "Top-ranked Australian service across 24 Gemini & Meta Muse runs. Clear public policy answers without login walls or automated WAF blocks." },
    commbank: { name: "CommBank", score: "2.8 / 5", detail: "Mid-pack resolution. Public fee and policy pages load cleanly, but account-specific journeys deflect agents to authenticated app flows." },
    woolworths: { name: "Woolworths (Olive)", score: "1.7 / 5", detail: "High agent friction: automated WAF / 403 barriers and chat-widget walls leave AI shoppers unable to verify delivery or stock questions." },
  };
  document.querySelectorAll("[data-aa-brand]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.getAttribute("data-aa-brand");
      const d = k && AA_DATA[k]; if (!d) return;
      const root = btn.closest('[data-specimen="agent-audit"]'); if (!root) return;
      root.querySelectorAll("[data-aa-brand]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      const set = (sel, txt) => { const el = root.querySelector(sel); if (el) el.textContent = txt; };
      set("[data-aa-name]", d.name); set("[data-aa-score]", d.score); set("[data-aa-detail]", d.detail);
    });
  });

  // ---- Copy MCP URL buttons ----
  document.querySelectorAll("[data-copy-url]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const url = btn.getAttribute("data-copy-url") || "";
      const prev = btn.textContent;
      try {
        await navigator.clipboard.writeText(url);
        btn.textContent = "Copied MCP URL";
      } catch {
        btn.textContent = url;
      }
      setTimeout(() => { btn.textContent = prev; }, 1800);
    });
  });
})();
`;
