// Ultra-lean client-side interactive layer for jacksmyth.fyi (Two Sides: Seeing & Making).
// Zero telemetry beacons, zero forced reflows, zero third-party requests.
// Handles:
//   0. Sticky Wayfinder Rail: persistent desktop & mobile lifecycle position
//   1. Plate I   · Compression: 3 category tabs + 1 slider
//   2. Plate II  · Parallels:   Swiss-watch scroll-parallax modality teardown + 1 slider
//   3. Plate III · Affinity:    Zero-void responsive 121-voice mosaic + 1 slider + quiet modality lens tabs
//   4. Plate IV  · Expression:  3 category tabs + 1 slider morphing brand claim through modalities to refracted expression
//   5. Ways of Making: Interactive standalone specimen previews + copy MCP URL

import { PLATE1_CATEGORIES, PLATE3_CLUSTERS, PLATE4_REFRACTIONS } from "./plate-data.js";

export const homeClientScript =
  `const P1_DATA=${JSON.stringify(PLATE1_CATEGORIES)};\n` +
  `const P3_CLUSTERS=${JSON.stringify(PLATE3_CLUSTERS.map(({ id, layerName, label, line }) => ({ id, layerName, label, line })))};\n` +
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

  // ---- 0. Sticky Wayfinder Rail ----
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
      rail.setAttribute("data-visible", lcRect.bottom < 72 ? "1" : "0");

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

  // ---- Side A · Plate I (Compression: 3 category tabs + 1 slider) ----
  document.querySelectorAll('[data-fw-plate="compression"]').forEach((fig) => {
    const range = fig.querySelector("#smoothing-scrubber");
    const meter = fig.querySelector("[data-p1-meter]");
    const archEl = fig.querySelector("[data-p1-arch]");
    const catBtns = Array.from(fig.querySelectorAll("[data-p1-cat]"));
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
      if (nBrand) nBrand.textContent = c.notes.brand;
      if (nLatent) nLatent.textContent = c.notes.latent;
      if (nAnswer) nAnswer.textContent = c.notes.answer;
      applyProgress(val);
    }

    function applyProgress(nextVal) {
      val = Math.max(0, Math.min(100, Math.round(Number(nextVal) || 0)));
      const stage = val < 34 ? 0 : val < 68 ? 1 : 2;
      fig.setAttribute("data-stage", String(stage));
      if (range && range.value !== String(val)) range.value = String(val);

      const label = stage === 0 ? "01 Brand voice" : stage === 1 ? "02 Latent space" : "03 AI answer";
      if (meter) meter.textContent = label;
      if (range) range.setAttribute("aria-valuetext", label);

      cols.forEach((col, i) => {
        col.classList.toggle("is-active", i === stage);
        col.classList.toggle("is-crossed", i === 0 && val >= 28);
        col.classList.toggle("is-smoothed", i === 1 && val >= 72);
      });
    }

    catBtns.forEach((b) => b.addEventListener("click", () => applyCategory(b.getAttribute("data-p1-cat") || P1_DATA[0].id)));
    if (range) {
      range.addEventListener("input", () => applyProgress(range.value));
      range.addEventListener("change", () => applyProgress(range.value));
    }
    applyCategory(P1_DATA[0].id);
  });

  // ---- Shared Scroll-Parallax helper ----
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

  // ---- Side A · Plate III (Affinity: 121-voice mosaic + quiet Plate II modality tabs) ----
  document.querySelectorAll('[data-fw-plate="affinity"]').forEach((fig) => {
    const readout = fig.querySelector("[data-p3-readout]");
    const badge = fig.querySelector("[data-p3-badge]");
    const subEl = fig.querySelector("[data-p3-sub]");
    const lineEl = fig.querySelector("[data-p3-line]");
    const clBtns = Array.from(fig.querySelectorAll("[data-p3-cluster]"));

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
            badge.textContent = cl ? cl.layerName + " · " + cl.label : "1 of 121 voices";
          } else {
            badge.textContent = count === 1 ? "1 creator in frame" : "1 of " + count + " voices";
          }
        }
        if (readout) {
          readout.textContent =
            p < 0.15
              ? "1 voice · exact frame from Plate II"
              : p < 0.85
              ? count + " voices in view"
              : "121 voices in the room";
        }
      },
    });

    function selectCluster(id) {
      activeCluster = id;
      fig.setAttribute("data-active-cluster", id);
      clBtns.forEach((b) => b.setAttribute("aria-pressed", b.getAttribute("data-p3-cluster") === id ? "true" : "false"));

      if (id === "all") {
        const count = Math.max(1, Math.round(1 + Math.pow(lastProgress, 1.55) * 120));
        if (subEl) subEl.textContent = "All 121 voices";
        if (lineEl) lineEl.textContent = "121 independent voices in the room. Select any Plate II layer above to see how creators signal trust beyond what they say.";
        if (badge) badge.textContent = count === 1 ? "1 creator in frame" : "1 of " + count + " voices";
      } else {
        const cl = P3_CLUSTERS.find((x) => x.id === id);
        if (cl) {
          ctrl.setManual(100);
          if (subEl) subEl.textContent = cl.layerName + " · " + cl.label;
          if (lineEl) lineEl.textContent = cl.line;
          if (badge) badge.textContent = cl.layerName + " · " + cl.label;
        }
      }
    }

    clBtns.forEach((b) => b.addEventListener("click", () => selectCluster(b.getAttribute("data-p3-cluster") || "all")));
  });

  // ---- Side A · Plate IV (Expression: 3 category tabs + 1 slider) ----
  document.querySelectorAll('[data-fw-plate="expression"]').forEach((fig) => {
    const catBtns = Array.from(fig.querySelectorAll("[data-p4-cat]"));
    const indSteps = Array.from(fig.querySelectorAll("[data-p4-ind]"));
    const range = fig.querySelector("#expression-scrubber");
    const meter = fig.querySelector("[data-p4-meter]");
    const provEl = fig.querySelector("[data-p4-prov]");
    const liveEl = fig.querySelector("[data-p4-live]");
    const mapEl = fig.querySelector("[data-p4-map]");

    let current = P4_DATA[0];
    let val = 100;

    function buildSentenceHtml(stage) {
      const segs = stage === 0 ? current.originalSegments : stage === 1 ? current.membraneSegments : current.expressedSegments;
      const cls = stage === 0 ? "p4-term-orig" : stage === 1 ? "p4-term-mem" : "p4-term-exp";
      return segs
        .map((seg) => {
          if (typeof seg === "string") return esc(seg);
          const pair = current.pairs.find((p) => p.id === seg.pair) || current.pairs[0];
          const text = stage === 0 ? pair.original : stage === 1 ? seg.text : pair.expressed;
          return '<span class="p4-term ' + cls + '"><span class="p4-pin">' + pair.id + "</span>" + esc(text) + "</span>";
        })
        .join("");
    }

    function applyProgress(nextVal) {
      val = Math.max(0, Math.min(100, Math.round(Number(nextVal) || 0)));
      const stage = val < 34 ? 0 : val < 68 ? 1 : 2;
      fig.setAttribute("data-stage", String(stage));
      if (range && range.value !== String(val)) range.value = String(val);

      const label = stage === 0 ? "01 Brand claim" : stage === 1 ? "02 Through modalities" : "03 Refracted expression";
      if (meter) meter.textContent = label;
      if (range) range.setAttribute("aria-valuetext", label);
      indSteps.forEach((n, i) => n.classList.toggle("is-on", i === stage));
      if (liveEl) liveEl.innerHTML = buildSentenceHtml(stage);
    }

    function applyCat(id) {
      current = P4_DATA.find((x) => x.id === id) || P4_DATA[0];
      fig.setAttribute("data-cat", current.id);
      catBtns.forEach((b) => b.setAttribute("aria-pressed", b.getAttribute("data-p4-cat") === current.id ? "true" : "false"));
      if (provEl) provEl.textContent = current.archetype;
      if (mapEl) {
        mapEl.innerHTML = current.pairs
          .map(
            (p) =>
              '<li class="p4-map-row">' +
              '<span class="p4-map-left"><span class="p4-pin">' + p.id + '</span><span class="p4-orig-txt">“' + esc(p.original) + '”</span></span>' +
              '<span class="p4-map-mid"><span class="p4-map-mod">' + esc(p.modality) + '</span><span aria-hidden="true">→</span></span>' +
              '<span class="p4-map-right">“' + esc(p.expressed) + '”</span></li>',
          )
          .join("");
      }
      applyProgress(val);
    }

    catBtns.forEach((b) => b.addEventListener("click", () => applyCat(b.getAttribute("data-p4-cat") || P4_DATA[0].id)));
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
