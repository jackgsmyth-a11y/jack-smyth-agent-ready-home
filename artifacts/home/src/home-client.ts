// Ultra-lean client-side interactive layer for jacksmyth.fyi (Two Sides: Seeing & Making).
// Zero telemetry beacons, zero forced reflows, zero third-party requests.
// Handles:
//   0. Sticky Wayfinder Rail: persistent desktop & mobile lifecycle position + progress bar
//   1. Plate I   · Compression: 3-stage commercial copy scrubber (B2B SaaS / Beauty / Finserv)
//   2. Plate II  · Parallels:   Swiss-watch scroll-parallax modality teardown + manual scrub
//   3. Plate III · Affinity:    Zero-void responsive 121-creator mosaic + Layer Cake citation driver clusters
//   4. Plate IV  · Expression:  Slider-driven multimodal refraction explorer with linked term pairs
//   5. Ways of Making: Interactive standalone specimen previews + copy MCP URL

import { PLATE1_CATEGORIES, PLATE3_CLUSTERS, PLATE4_REFRACTIONS } from "./plate-data.js";

export const homeClientScript =
  `const P1_DATA=${JSON.stringify(PLATE1_CATEGORIES)};\n` +
  `const P3_CLUSTERS=${JSON.stringify(PLATE3_CLUSTERS.map(({ id, layerNum, layerName, title, tileCount, stat, tactic, layerLink }) => ({ id, layerNum, layerName, title, tileCount, stat, tactic, layerLink })))};\n` +
  `const P4_DATA=${JSON.stringify(PLATE4_REFRACTIONS)};\n` +
  String.raw`(() => {
  if (window.__fwClientInit) return;
  window.__fwClientInit = true;
  document.documentElement.classList.add("fw-js");

  const prefersReduced = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const supportsScrollTimeline = () =>
    Boolean(window.CSS && CSS.supports && CSS.supports("(animation-timeline: view()) and (animation-range: entry)"));
  const isMobileLayout = () =>
    Boolean(window.matchMedia && window.matchMedia("(max-width: 740px)").matches);

  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function renderTokensHtml(tokens) {
    return tokens
      .map((t) => (t.kind ? '<span class="p1-tok p1-tok-' + t.kind + '">' + esc(t.text) + "</span>" : esc(t.text)))
      .join("");
  }

  function modGlyphSvg(mod) {
    if (mod === "Image") return '<svg class="mod-glyph" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2" y="3" width="12" height="10" stroke="currentColor" stroke-width="1.4"/><circle cx="6" cy="6.8" r="1.3" fill="currentColor"/><path d="M3 12L7 8.5L10 11L12 9.2L14 11.5" stroke="currentColor" stroke-width="1.2"/></svg>';
    if (mod === "Voice") return '<svg class="mod-glyph" viewBox="0 0 16 16" fill="none" aria-hidden="true"><line x1="3" y1="6" x2="3" y2="10" stroke="currentColor" stroke-width="1.6"/><line x1="6.5" y1="3.5" x2="6.5" y2="12.5" stroke="currentColor" stroke-width="1.6"/><line x1="10" y1="5" x2="10" y2="11" stroke="currentColor" stroke-width="1.6"/><line x1="13.5" y1="6.5" x2="13.5" y2="9.5" stroke="currentColor" stroke-width="1.6"/></svg>';
    if (mod === "Video") return '<svg class="mod-glyph" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2" y="3" width="12" height="10" stroke="currentColor" stroke-width="1.4"/><polygon points="6.5,5.5 11.2,8 6.5,10.5" fill="currentColor"/></svg>';
    return '<svg class="mod-glyph" viewBox="0 0 16 16" fill="none" aria-hidden="true"><line x1="2.5" y1="4.5" x2="13.5" y2="4.5" stroke="currentColor" stroke-width="1.5"/><line x1="2.5" y1="8" x2="11.5" y2="8" stroke="currentColor" stroke-width="1.5"/><line x1="2.5" y1="11.5" x2="8.5" y2="11.5" stroke="currentColor" stroke-width="1.5"/></svg>';
  }

  // ---- 0. Sticky Wayfinder Rail (persistent desktop & mobile orientation) ----
  const rail = document.querySelector("[data-fw-rail]");
  const lifecycleEl = document.getElementById("lifecycle");
  const chapters = ["compression", "parallels", "affinity", "expression"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (rail && lifecycleEl && chapters.length) {
    const wfLinks = Array.from(rail.querySelectorAll("[data-wf-step]"));
    let wfRaf = 0;

    function setActiveStage(id) {
      wfLinks.forEach((a) => {
        if (a.getAttribute("data-wf-step") === id) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    }

    function updateWayfinder() {
      wfRaf = 0;
      const lcRect = lifecycleEl.getBoundingClientRect();
      const pastFramework = lcRect.bottom < 72;
      rail.setAttribute("data-visible", pastFramework ? "1" : "0");

      const probeY = window.innerHeight * 0.34;
      let currentId = chapters[0].id;
      for (const ch of chapters) {
        if (ch.getBoundingClientRect().top <= probeY) currentId = ch.id;
      }
      setActiveStage(currentId);
    }

    const onWfScroll = () => {
      if (!wfRaf) wfRaf = window.requestAnimationFrame(updateWayfinder);
    };
    window.addEventListener("scroll", onWfScroll, { passive: true });
    window.addEventListener("resize", onWfScroll, { passive: true });
    updateWayfinder();
  }

  // ---- Side A · Plate I (Compression: 3-stage commercial copy scrubber) ----
  document.querySelectorAll('[data-fw-plate="compression"]').forEach((fig) => {
    const range = fig.querySelector("#smoothing-scrubber");
    const meter = fig.querySelector("[data-p1-meter]");
    const archEl = fig.querySelector("[data-p1-arch]");
    const catBtns = Array.from(fig.querySelectorAll("[data-p1-cat]"));
    const jumpBtns = Array.from(fig.querySelectorAll("[data-p1-jump]"));
    const cols = Array.from(fig.querySelectorAll("[data-p1-col]"));
    const tBrand = fig.querySelector('[data-p1-text="brand"]');
    const tLatent = fig.querySelector('[data-p1-text="latent"]');
    const tAnswer = fig.querySelector('[data-p1-text="answer"]');
    const nBrand = fig.querySelector('[data-p1-note="brand"]');
    const nLatent = fig.querySelector('[data-p1-note="latent"]');
    const nAnswer = fig.querySelector('[data-p1-note="answer"]');

    let catId = P1_DATA[0].id;
    let val = 0;

    function activeCat() {
      return P1_DATA.find((c) => c.id === catId) || P1_DATA[0];
    }

    function applyCategory(nextId) {
      catId = nextId;
      const c = activeCat();
      fig.setAttribute("data-cat", c.id);
      catBtns.forEach((b) => b.setAttribute("aria-pressed", b.getAttribute("data-p1-cat") === c.id ? "true" : "false"));
      if (archEl) archEl.textContent = c.archetype;
      if (tBrand) tBrand.innerHTML = renderTokensHtml(c.brandTokens);
      if (tLatent) tLatent.innerHTML = renderTokensHtml(c.latentTokens);
      if (tAnswer) tAnswer.innerHTML = renderTokensHtml(c.answerTokens);
      if (nBrand) nBrand.textContent = c.metrics.brand.note;
      if (nLatent) nLatent.textContent = c.metrics.latent.note;
      if (nAnswer) nAnswer.textContent = c.metrics.answer.note;
      applyProgress(val);
    }

    function applyProgress(nextVal) {
      val = Math.max(0, Math.min(100, Math.round(Number(nextVal) || 0)));
      const p = val / 100;
      const c = activeCat();
      const stage = val < 34 ? 0 : val < 68 ? 1 : 2;
      fig.setAttribute("data-stage", String(stage));
      fig.style.setProperty("--p1-p", p.toFixed(3));

      if (range && range.value !== String(val)) range.value = String(val);

      const bPct = c.metrics.brand.distinctPct;
      const lPct = c.metrics.latent.distinctPct;
      const aPct = c.metrics.answer.distinctPct;
      const dist = p <= 0.5
        ? Math.round(bPct + (lPct - bPct) * (p * 2))
        : Math.round(lPct + (aPct - lPct) * ((p - 0.5) * 2));
      const stageName = stage === 0 ? "Brand stage" : stage === 1 ? "Latent space" : "AI answer";

      if (meter) meter.textContent = dist + "% distinctive · " + stageName;
      if (range) range.setAttribute("aria-valuetext", stageName + ", " + dist + " percent distinctive");

      cols.forEach((col, i) => {
        col.classList.toggle("is-active", i === stage);
        col.classList.toggle("is-crossed", i === 0 && val >= 28);
        col.classList.toggle("is-smoothed", i === 1 && val >= 72);
      });

      jumpBtns.forEach((b) => {
        const target = Number(b.getAttribute("data-p1-jump") || "0");
        const isHit = (target === 0 && stage === 0) || (target === 50 && stage === 1) || (target === 100 && stage === 2);
        b.setAttribute("aria-pressed", isHit ? "true" : "false");
      });
    }

    catBtns.forEach((b) => b.addEventListener("click", () => applyCategory(b.getAttribute("data-p1-cat") || P1_DATA[0].id)));
    jumpBtns.forEach((b) => b.addEventListener("click", () => applyProgress(Number(b.getAttribute("data-p1-jump") || "0"))));
    if (range) {
      range.addEventListener("input", () => applyProgress(range.value));
      range.addEventListener("change", () => applyProgress(range.value));
    }
    applyCategory(P1_DATA[0].id);
  });

  // ---- Shared Scroll-Parallax helper (native CSS view-timeline + IO/scroll fallback + manual scrub) ----
  function wireParallaxPlate(fig, runwaySel, rangeSel, opts) {
    const runway = fig.querySelector(runwaySel);
    const range = fig.querySelector(rangeSel);
    if (!runway) return { setManual: () => {} };

    const nativeCss = supportsScrollTimeline() && !prefersReduced();
    let manualMode = false;
    let rafId = 0;

    function setManual(pct) {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      manualMode = true;
      fig.setAttribute("data-manual", "1");
      const p = clamped / 100;
      fig.style.setProperty("--p", p.toFixed(4));
      if (range && range.value !== String(clamped)) range.value = String(clamped);
      opts.onUpdate(p);
    }

    function computeScrollProgress() {
      const rect = runway.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight * 0.72);
      const raw = (window.innerHeight * 0.18 - rect.top) / travel;
      return Math.max(0, Math.min(1, raw));
    }

    function syncFromScroll() {
      rafId = 0;
      if (manualMode) return;
      if (opts.mobileStatic && isMobileLayout()) return;
      const p = computeScrollProgress();
      if (!nativeCss && !prefersReduced()) {
        fig.style.setProperty("--p", p.toFixed(4));
      }
      if (range) range.value = String(Math.round(p * 100));
      opts.onUpdate(p);
    }

    function onScroll() {
      if (manualMode) return;
      if (opts.mobileStatic && isMobileLayout()) return;
      if (!rafId) rafId = window.requestAnimationFrame(syncFromScroll);
    }

    if (range) {
      range.addEventListener("input", () => setManual(range.value));
      range.addEventListener("change", () => setManual(range.value));
    }

    if (opts.mobileStatic && isMobileLayout()) {
      // Zero dead space on mobile: land cleanly zoomed-out on the 121-creator mosaic so clusters are immediately legible
      setManual(opts.mobileDefaultPct ?? 100);
    } else if (!prefersReduced()) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            window.addEventListener("scroll", onScroll, { passive: true });
            syncFromScroll();
          } else {
            window.removeEventListener("scroll", onScroll);
          }
        });
      }, { threshold: 0 });
      io.observe(runway);
      window.addEventListener("wheel", () => {
        if (manualMode && !(opts.lockWhileFiltered && opts.lockWhileFiltered())) {
          manualMode = false;
          fig.removeAttribute("data-manual");
          onScroll();
        }
      }, { passive: true });
    } else {
      setManual(opts.reducedPct ?? 100);
    }

    return { setManual };
  }

  // ---- Side A · Plate II (Parallels: Swiss-watch modality teardown) ----
  document.querySelectorAll('[data-fw-plate="parallels"]').forEach((fig) => {
    const readout = fig.querySelector("[data-p2-readout]");
    wireParallaxPlate(fig, "[data-p2-runway]", "#p2-scrub", {
      reducedPct: 70,
      onUpdate: (p) => {
        if (!readout) return;
        if (p < 0.15) readout.textContent = "Unified 16:9 clip · scroll to pull apart";
        else if (p < 0.55) readout.textContent = "Separating layers · " + Math.round(p * 100) + "% exploded";
        else readout.textContent = "4 parallel streams · Image · Voice · Video · Text";
      },
    });
  });

  // ---- Side A · Plate III (Affinity: 121-creator mosaic + Layer Cake citation driver clusters) ----
  document.querySelectorAll('[data-fw-plate="affinity"]').forEach((fig) => {
    const readout = fig.querySelector("[data-p3-readout]");
    const badge = fig.querySelector("[data-p3-badge]");
    const clBtns = Array.from(fig.querySelectorAll("[data-p3-cluster]"));
    const clTitle = fig.querySelector("[data-p3-cl-title]");
    const clStat = fig.querySelector("[data-p3-cl-stat]");
    const clTactic = fig.querySelector("[data-p3-cl-tactic]");
    const clLink = fig.querySelector("[data-p3-cl-link]");

    let activeCluster = "all";
    let lastProgress = isMobileLayout() ? 1 : 0;

    const ctrl = wireParallaxPlate(fig, "[data-p3-runway]", "#p3-scrub", {
      mobileStatic: true,
      mobileDefaultPct: 100,
      reducedPct: 100,
      lockWhileFiltered: () => activeCluster !== "all",
      onUpdate: (p) => {
        lastProgress = p;
        const count = Math.max(1, Math.round(1 + Math.pow(p, 1.55) * 120));
        if (badge) {
          if (activeCluster !== "all") {
            const cl = P3_CLUSTERS.find((x) => x.id === activeCluster);
            badge.textContent = cl ? cl.layerName + " cluster · " + cl.title : "1 of 121 voices";
          } else {
            badge.textContent = count === 1 ? "1 creator in frame" : "1 of " + count + " voices in frame";
          }
        }
        if (readout) {
          readout.textContent =
            p < 0.15
              ? "1 voice · exact frame from Plate II"
              : p < 0.85
              ? "Zooming out · " + count + " YouTube voices visible"
              : "121 voices · tap a modality above";
        }
      },
    });

    function selectCluster(id) {
      activeCluster = id;
      fig.setAttribute("data-active-cluster", id);
      clBtns.forEach((b) => b.setAttribute("aria-pressed", b.getAttribute("data-p3-cluster") === id ? "true" : "false"));

      if (id === "all") {
        const count = Math.max(1, Math.round(1 + Math.pow(lastProgress, 1.55) * 120));
        if (clTitle) clTitle.textContent = "121 independent voices · Four multimodal citation drivers";
        if (clStat) clStat.textContent = "2,409 AI-cited Australian videos";
        if (clTactic) clTactic.textContent = "Select any Plate II modality above — Text, Voice, Video, or Image — to isolate how different groups of creators earn AI citations through distinct on-camera tactics.";
        if (clLink) clLink.textContent = "Center tile in vermilion combines all four parallel layers from Plate II.";
        if (badge) badge.textContent = count === 1 ? "1 creator in frame" : "1 of " + count + " voices in frame";
      } else {
        const cl = P3_CLUSTERS.find((x) => x.id === id);
        if (cl) {
          ctrl.setManual(100);
          if (clTitle) clTitle.textContent = "Layer " + cl.layerNum + " · " + cl.layerName + " — " + cl.title;
          if (clStat) clStat.textContent = cl.stat;
          if (clTactic) clTactic.textContent = cl.tactic;
          if (clLink) clLink.textContent = cl.layerLink;
          if (badge) badge.textContent = cl.layerName + " cluster · " + cl.title;
        }
      }
    }

    clBtns.forEach((b) => b.addEventListener("click", () => selectCluster(b.getAttribute("data-p3-cluster") || "all")));
  });

  // ---- Side A · Plate IV (Expression: Intuitive slider-driven multimodal refraction plate) ----
  document.querySelectorAll('[data-fw-plate="expression"]').forEach((fig) => {
    const catBtns = Array.from(fig.querySelectorAll("[data-p4-cat]"));
    const jumpBtns = Array.from(fig.querySelectorAll("[data-p4-jump]"));
    const range = fig.querySelector("#expression-scrubber");
    const meter = fig.querySelector("[data-p4-meter]");
    const provEl = fig.querySelector("[data-p4-prov]");
    const stageTag = fig.querySelector("[data-p4-stage-tag]");
    const stageHint = fig.querySelector(".p4-stage-hint");
    const liveEl = fig.querySelector("[data-p4-live]");
    const numsEl = fig.querySelector("[data-p4-nums]");
    const segKeep = fig.querySelector('[data-p4-seg="keep"]');
    const segSmooth = fig.querySelector('[data-p4-seg="smooth"]');
    const segNew = fig.querySelector('[data-p4-seg="new"]');
    const pairsWrap = fig.querySelector("[data-p4-pairs]");
    const inspTitle = fig.querySelector("[data-p4-insp-title]");
    const inspMod = fig.querySelector("[data-p4-insp-mod]");
    const inspWhy = fig.querySelector("[data-p4-insp-why]");

    let current = P4_DATA[0];
    let val = 100;
    let activePairId = 1;

    function buildSentenceHtml(stage) {
      const segs = stage === 0 ? current.originalSegments : stage === 1 ? current.membraneSegments : current.expressedSegments;
      const cls = stage === 0 ? "p4-term-orig" : stage === 1 ? "p4-term-mem" : "p4-term-exp";
      return segs
        .map((seg) => {
          if (typeof seg === "string") return esc(seg);
          const pair = current.pairs.find((p) => p.id === seg.pair) || current.pairs[0];
          const text = stage === 0 ? pair.original : stage === 1 ? seg.text : pair.expressed;
          const focus = pair.id === activePairId ? " is-focus" : "";
          return '<button type="button" class="p4-term ' + cls + focus + '" data-p4-pair="' + pair.id + '"><span class="p4-pin">' + pair.id + "</span>" + esc(text) + "</button>";
        })
        .join("");
    }

    function bindPairTriggers() {
      fig.querySelectorAll("[data-p4-pair]").forEach((el) => {
        el.addEventListener("click", () => {
          const nextPair = Number(el.getAttribute("data-p4-pair") || "1");
          selectPair(nextPair);
        });
      });
    }

    function selectPair(pairId) {
      activePairId = pairId;
      fig.setAttribute("data-pair", String(pairId));
      const p = current.pairs.find((x) => x.id === pairId) || current.pairs[0];
      if (!p) return;

      if (pairsWrap) {
        pairsWrap.querySelectorAll(".p4-pair-row").forEach((row) => {
          row.setAttribute("aria-pressed", Number(row.getAttribute("data-p4-pair")) === pairId ? "true" : "false");
        });
      }
      if (liveEl) {
        liveEl.querySelectorAll(".p4-term").forEach((btn) => {
          btn.classList.toggle("is-focus", Number(btn.getAttribute("data-p4-pair")) === pairId);
        });
      }
      if (inspTitle) inspTitle.textContent = p.id + " · “" + p.original + "” → “" + p.expressed + "”";
      if (inspMod) inspMod.textContent = "Layer " + p.modalityNum + " · " + p.modality;
      if (inspWhy) inspWhy.textContent = p.shiftNote;
    }

    function applyProgress(nextVal) {
      val = Math.max(0, Math.min(100, Math.round(Number(nextVal) || 0)));
      const stage = val < 34 ? 0 : val < 68 ? 1 : 2;
      fig.setAttribute("data-stage", String(stage));
      if (range && range.value !== String(val)) range.value = String(val);

      if (meter) {
        meter.textContent =
          stage === 0
            ? "Stage 1 of 3 · Original brand claim"
            : stage === 1
            ? "Stage 2 of 3 · Passing through modalities"
            : "Stage 3 of 3 · " + current.emergentPct + "% newly refracted";
      }
      if (range) {
        range.setAttribute(
          "aria-valuetext",
          stage === 0
            ? "Stage 1 of 3, original brand claim"
            : stage === 1
            ? "Stage 2 of 3, passing through modalities"
            : "Stage 3 of 3, " + current.emergentPct + " percent newly refracted",
        );
      }
      if (stageTag) {
        stageTag.textContent =
          stage === 0
            ? "01 · What the brand wrote"
            : stage === 1
            ? "02 · Passing through Image, Voice & Video"
            : "03 · What emerges through the membrane";
      }
      if (stageHint) {
        stageHint.textContent =
          stage === 2
            ? "Slide left to compare the original brand claim"
            : "Slide right to see what emerges through the membrane";
      }

      jumpBtns.forEach((b) => {
        const target = Number(b.getAttribute("data-p4-jump") || "0");
        const isHit = (target === 0 && stage === 0) || (target === 50 && stage === 1) || (target === 100 && stage === 2);
        b.setAttribute("aria-pressed", isHit ? "true" : "false");
      });

      if (liveEl) {
        liveEl.innerHTML = buildSentenceHtml(stage);
        liveEl.querySelectorAll("[data-p4-pair]").forEach((el) => {
          el.addEventListener("click", () => selectPair(Number(el.getAttribute("data-p4-pair") || "1")));
        });
      }
    }

    function applyCat(id) {
      current = P4_DATA.find((x) => x.id === id) || P4_DATA[0];
      activePairId = 1;
      fig.setAttribute("data-cat", current.id);
      catBtns.forEach((b) => b.setAttribute("aria-pressed", b.getAttribute("data-p4-cat") === current.id ? "true" : "false"));
      if (provEl) provEl.textContent = current.archetype + " · Multimodal analysis";
      if (numsEl) {
        numsEl.innerHTML =
          current.retentionPct + "% kept · " +
          current.smoothedPct + "% smoothed · <strong>" +
          current.emergentPct + "% newly refracted</strong>";
      }
      if (segKeep) segKeep.style.width = current.retentionPct + "%";
      if (segSmooth) segSmooth.style.width = current.smoothedPct + "%";
      if (segNew) segNew.style.width = current.emergentPct + "%";

      if (pairsWrap) {
        pairsWrap.innerHTML = current.pairs
          .map(
            (p, idx) =>
              '<button type="button" class="p4-pair-row" data-p4-pair="' + p.id + '" aria-pressed="' + (idx === 0 ? "true" : "false") + '">' +
              '<span class="p4-pair-left"><span class="p4-pin">' + p.id + '</span><span class="p4-orig-txt">“' + esc(p.original) + '”</span></span>' +
              '<span class="p4-pair-bridge">' + modGlyphSvg(p.modality) + "<span>" + esc(p.modality) + '</span><span class="p4-bridge-arr" aria-hidden="true">→</span></span>' +
              '<span class="p4-pair-right">“' + esc(p.expressed) + '”</span></button>',
          )
          .join("");
      }
      applyProgress(val);
      bindPairTriggers();
      selectPair(1);
    }

    catBtns.forEach((b) => b.addEventListener("click", () => applyCat(b.getAttribute("data-p4-cat") || P4_DATA[0].id)));
    jumpBtns.forEach((b) => b.addEventListener("click", () => applyProgress(Number(b.getAttribute("data-p4-jump") || "0"))));
    if (range) {
      range.addEventListener("input", () => applyProgress(range.value));
      range.addEventListener("change", () => applyProgress(range.value));
    }
    applyCat(P4_DATA[0].id);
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

  // ---- Side B · Specimen 02: Layer Cake Modality Attribution ----
  const LC_DATA = {
    headphones: {
      verdict: '<strong>65% non-text signal</strong> drives the AI Mode verdict.',
      img: 22, voi: 15, vid: 28, txt: 35,
      delta: "Blindfold delta: Text misses two-handed control fumbling, squinting at an ambiguous LED, and magnetic cushion swaps.",
    },
    skincare: {
      verdict: '<strong>75% non-text signal</strong> drives the AI Mode verdict.',
      img: 25, voi: 20, vid: 30, txt: 25,
      delta: "Blindfold delta: Text misses translucent amber gel viscosity, suspended pumice grit, creamy lather, and audible sniff relief.",
    },
    workspace: {
      verdict: '<strong>58% non-text signal</strong> reveals zero live UI proof.',
      img: 24, voi: 14, vid: 20, txt: 42,
      delta: "Blindfold delta: Text assumes real testing occurred; visuals expose 100% vector illustrations with zero live software screens.",
    },
  };
  document.querySelectorAll("[data-lc-sp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.getAttribute("data-lc-sp");
      const d = k && LC_DATA[k]; if (!d) return;
      const root = btn.closest('[data-specimen="layer-cake"]'); if (!root) return;
      root.querySelectorAll("[data-lc-sp]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      const v = root.querySelector("[data-lc-sp-verdict]"); if (v) v.innerHTML = d.verdict;
      const set = (sel, txt) => { const el = root.querySelector(sel); if (el) el.textContent = txt; };
      const bar = (sel, w) => { const el = root.querySelector(sel); if (el) el.style.width = w + "%"; };
      set("[data-lc-sp-img]", d.img + "%"); bar("[data-lc-sp-img-bar]", d.img);
      set("[data-lc-sp-voi]", d.voi + "%"); bar("[data-lc-sp-voi-bar]", d.voi);
      set("[data-lc-sp-vid]", d.vid + "%"); bar("[data-lc-sp-vid-bar]", d.vid);
      set("[data-lc-sp-txt]", d.txt + "%"); bar("[data-lc-sp-txt-bar]", d.txt);
      set("[data-lc-sp-delta]", d.delta);
    });
  });
  document.querySelectorAll('[data-specimen="layer-cake"] [data-lc-sp="headphones"]').forEach((b) => b.click());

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
