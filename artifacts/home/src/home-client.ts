// Client-side interactive layer for jacksmyth.fyi (Ways of Seeing Canon):
// 1. .js-scrubber — Unstacked -> The Stack pixel-locked plate crossfade + copy dissolution
// 2. .js-ruler    — 28-day physical slide-rule with AUD spend odometer & phase notches
// 3. .js-screening — Warm-framed dark cinema room with annotated 30s proof pins
// 4. .js-gate / segmented tabs — Facts with Flair & Leaderbored interactive previews
// 5. Live Humans-vs-Agents Dual-Species Pulse strip (from /api/self-opt/summary)
// 6. Live "Try My MCP" interactive console (real POST /mcp JSON-RPC calls)
// 7. Native <dialog> Command Palette (⌘K) mapped 1:1 to WebMCP/MCP tools

import {
  DEFAULT_DEMO_BRAND,
  DEFAULT_DEMO_CATEGORY,
  DEFAULT_DEMO_CHALLENGE,
  PUBLIC_RESEARCH_PATHS,
} from "./demo-config.js";

export const homeClientScript =
  `const DEFAULT_DEMO_BRAND=${JSON.stringify(DEFAULT_DEMO_BRAND)};` +
  `const DEFAULT_DEMO_CATEGORY=${JSON.stringify(DEFAULT_DEMO_CATEGORY)};` +
  `const DEFAULT_DEMO_CHALLENGE=${JSON.stringify(DEFAULT_DEMO_CHALLENGE)};` +
  `const PUBLIC_RESEARCH_PATHS=${JSON.stringify(PUBLIC_RESEARCH_PATHS)};\n` +
  String.raw`(() => {
  // 1. Tactile Instrument: .js-scrubber (Unstacked -> The Stack)
  const scrubRange = document.querySelector("[data-scrubber-range]");
  if (scrubRange) {
    const bottomPlate = document.querySelector("[data-scrubber-plate-bottom]");
    const topPlate = document.querySelector("[data-scrubber-plate-top]");
    const metricEl = document.querySelector("[data-scrubber-metric]");
    const readoutEl = document.querySelector("[data-scrubber-readout]");
    const TOKENS = [
      { distinct: "Cold-pressed", smoothed: "Quality", at: 15 },
      { distinct: "Barossa Grenache", smoothed: "red wine", at: 28 },
      { distinct: "fermented on skins for 18 days", smoothed: "crafted with care", at: 44 },
      { distinct: "with wild fennel and crushed granite", smoothed: "with a smooth, balanced finish", at: 60 },
      { distinct: "bottled unfined by three sisters in Marananga.", smoothed: "trusted by customers who value great taste.", at: 76 },
    ];
    function renderScrub(val) {
      const pct = Math.max(0, Math.min(100, Number(val) || 0));
      const ratio = pct / 100;
      const flattened = TOKENS.filter((tok) => pct >= tok.at).length;
      if (bottomPlate) bottomPlate.style.opacity = String((1 - ratio).toFixed(2));
      if (topPlate) topPlate.style.opacity = String(ratio.toFixed(2));
      if (metricEl) {
        metricEl.textContent = pct === 0
          ? "Illustrative slider: 0% · all 5 distinctive phrases intact"
          : pct === 100
          ? "Illustrative slider: 100% · all 5 phrases flattened to shorthand"
          : "Illustrative slider: " + pct + "% · " + flattened + " of 5 distinctive phrases flattened";
      }
      if (readoutEl) {
        readoutEl.innerHTML = TOKENS.map((tok) => {
          if (pct >= tok.at) return '<span class="tok-smoothed">' + tok.smoothed + "</span>";
          return '<span class="tok-distinct">' + tok.distinct + "</span>";
        }).join(" ");
      }
    }
    scrubRange.addEventListener("input", () => {
      stopFlicker();
      renderScrub(scrubRange.value);
    });
    const flickerBtn = document.querySelector("[data-scrubber-flicker]");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let flickerTimer = null;
    const STEPS = [0, 35, 72, 100];
    let stepIdx = 2;
    function stopFlicker() {
      if (flickerTimer) { clearInterval(flickerTimer); flickerTimer = null; }
      if (flickerTimer) { clearInterval(flickerTimer); flickerTimer = null; }
    }
    const BREATHE = [62, 72, 84, 72];
    let userTouched = false;
    scrubRange.addEventListener("pointerdown", () => { userTouched = true; stopFlicker(); });
    scrubRange.addEventListener("keydown", () => { userTouched = true; stopFlicker(); });
    if (!reduced && typeof IntersectionObserver === "function") {
      const stage = scrubRange.closest(".js-scrubber");
      const startAuto = () => {
        if (userTouched || flickerTimer || document.hidden) return;
        flickerTimer = setInterval(() => {
          if (userTouched || document.hidden) { stopFlicker(); return; }
          stepIdx = (stepIdx + 1) % BREATHE.length;
          scrubRange.value = String(BREATHE[stepIdx]);
          renderScrub(BREATHE[stepIdx]);
        }, 720);
      };
      if (stage) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) startAuto();
            else stopFlicker();
          });
        }, { threshold: 0.25 });
        io.observe(stage);
      }
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) stopFlicker();
      });
    }
    renderScrub(scrubRange.value);
  }

  // 2. Tactile Instrument: .js-ruler (28-day Field Lab slide-rule + AUD odometer)
  const rulerRange = document.querySelector("[data-ruler-range]");
  if (rulerRange) {
    const dayOut = document.querySelector("[data-ruler-day-out]");
    const spendOut = document.querySelector("[data-ruler-spend-out]");
    const titleOut = document.querySelector("[data-ruler-title-out]");
    const bodyOut = document.querySelector("[data-ruler-body-out]");
    const metaOut = document.querySelector("[data-ruler-meta-out]");
    const notches = Array.from(document.querySelectorAll("[data-ruler-day]"));

    const PHASES = [
      {
        day: 1,
        maxDay: 4,
        spend: 0,
        title: "Day 1–4 · Industry Pulse sets the monthly CMO brief",
        body: "Search and trends grounding surfaces the sharpest live marketer debate—no vanity prompts. In Cycle 02 (Dec 2026): does visibly human-crafted B2B creative beat slick generative-AI polish on Demand Gen CTR and >50% scroll depth?",
        metaLabel: "Active cycle · Dec 2026",
        metaValue: "A$0.00 spent · 3 teams preparing pitches",
      },
      {
        day: 5,
        maxDay: 9,
        spend: 0,
        title: "Day 5–9 · Three agent teams pitch for the A$100 grant",
        body: "Modelled on frontier AI labs where researchers pitch for compute: Team Differentiation (86/100), Team Multimodality (87/100 ★), and Team Anticipation (84/100) each submit a falsifiable hypothesis and paired ad variants.",
        metaLabel: "Cycle 02 leader",
        metaValue: "Team Multimodality · 87/100",
      },
      {
        day: 10,
        maxDay: 17,
        spend: 18.4,
        title: "Day 10–17 · Calibrated Judge + A$95/A$100 spend breaker",
        body: "A calibrated Judge rubric scores actionability, statistical feasibility, novelty, and policy safety. Down-funnel CPA tests are automatically rejected at A$100 scale. Hard Google Ads caps lock spend at A$10/day and A$100/month.",
        metaLabel: "Hard spend breaker",
        metaValue: "A$10/day · A$95 auto-pause · A$100 cap",
      },
      {
        day: 18,
        maxDay: 24,
        spend: 68.9,
        title: "Day 18–24 · Live Australian Demand Gen flight & zero-PII telemetry",
        body: "Real Australian B2B buyers see the paired variants. First-party, zero-PII telemetry tracks clicks, landing views, and >50% scroll depth while a Sceptic guardrail halts the flight if click-to-landing drops below 35%.",
        metaLabel: "Bayesian honesty",
        metaValue: "Verified lift odds · zero PII",
      },
      {
        day: 28,
        maxDay: 28,
        spend: 100.38,
        title: "Day 25–28 · Post-flight verdict film & open CMO evidence",
        body: "When the cap lands (e.g. A$100.38 in Cycle 01), the Field Lab publishes the full Bayesian verdict, Markdown report, and YouTube breakdown—Cycle 01 proved third-party stats lifted CTR +29.4% while losing on-site scroll depth (3.8% vs 6.3%).",
        metaLabel: "Cycle 01 published verdict",
        metaValue: "A$100.38 settled · +29.4% CTR · verdict film live",
      },
    ];

    function spendForDay(d) {
      if (d <= 9) return 0;
      if (d >= 27) return 100.38;
      const t = (d - 9) / 18;
      return Math.round(t * 100.38 * 100) / 100;
    }

    function renderRuler(rawDay) {
      const day = Math.max(1, Math.min(28, Number(rawDay) || 1));
      const phase = PHASES.find((p) => day <= p.maxDay) || PHASES[PHASES.length - 1];
      const spend = spendForDay(day);
      if (dayOut) dayOut.textContent = "Day " + String(day).padStart(2, "0") + " / 28";
      if (spendOut) spendOut.textContent = "A$" + spend.toFixed(2);
      if (titleOut) titleOut.textContent = phase.title;
      if (bodyOut) bodyOut.textContent = phase.body;
      if (metaOut) metaOut.innerHTML = "<strong>" + phase.metaLabel + "</strong>" + phase.metaValue;
      notches.forEach((btn) => {
        const nd = Number(btn.getAttribute("data-ruler-day"));
        const active = (nd === phase.day);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    rulerRange.addEventListener("input", () => renderRuler(rulerRange.value));
    notches.forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = btn.getAttribute("data-ruler-day") || "1";
        rulerRange.value = d;
        renderRuler(d);
      });
    });
    renderRuler(rulerRange.value);
  }

  // 3. Tactile Instrument: .js-screening (Annotated 30-second proof pins)
  const pinBtns = Array.from(document.querySelectorAll("[data-screening-pin]"));
  const pinPanels = Array.from(document.querySelectorAll("[data-screening-panel]"));
  if (pinBtns.length && pinPanels.length) {
    pinBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-screening-pin");
        pinBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
        pinPanels.forEach((p) => {
          if (p.getAttribute("data-screening-panel") === id) p.removeAttribute("hidden");
          else p.setAttribute("hidden", "");
        });
      });
    });
  }

  // 4. Live Humans-vs-Agents Dual-Species Pulse
  const pulseEl = document.getElementById("species-pulse");
  if (pulseEl) {
    fetch("/api/self-opt/summary", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !d.human || !d.agents) return;
        const h = Number(d.human.totalPageViews || 0);
        const a = Number(d.agents.totalRequests || 0);
        const total = h + a;
        const setTxt = (id, v) => { const n = document.getElementById(id); if (n) n.textContent = String(v); };
        if (h < 50) {
          setTxt("pulse-humans", "baseline");
          setTxt("pulse-agents", "collecting");
          setTxt("pulse-bar", "▒▒▒▒▒▒▒▒▒▒");
          setTxt("pulse-bots", "Monthly baseline (<50 views)");
          setTxt("pulse-cwv", "Raw counts on /reflections");
          return;
        }
        setTxt("pulse-humans", h);
        setTxt("pulse-agents", a);
        const hBlocks = total > 0 ? Math.max(1, Math.round((h / total) * 10)) : 5;
        const aBlocks = Math.max(0, 10 - hBlocks);
        setTxt("pulse-bar", "█".repeat(hBlocks) + "░".repeat(aBlocks));
        const topBots = Object.entries(d.agents.byAgent || {})
          .sort((x, y) => Number(y[1]) - Number(x[1]))
          .slice(0, 3)
          .map(([k, v]) => k + " (" + v + ")")
          .join(" · ");
        if (topBots) setTxt("pulse-bots", topBots);
        const lcp = d.human.cwvP75 && d.human.cwvP75.lcpMs;
        if (lcp) setTxt("pulse-cwv", "p75 LCP " + lcp + "ms");
      })
      .catch(() => {});
  }

  // 5. Honest MCP Prompt Launcher + Developer JSON-RPC Console
  const brandForm = document.getElementById("mcp-brand-form");
  const brandInput = document.getElementById("mcp-brand-input");
  const brandPills = Array.from(document.querySelectorAll("[data-brand-pill]"));
  const promptPreview = document.getElementById("mcp-prompt-preview");
  const copyPromptBtn = document.getElementById("mcp-copy-prompt");
  const openChatGpt = document.getElementById("mcp-open-chatgpt");
  const openClaude = document.getElementById("mcp-open-claude");
  const promptStatus = document.getElementById("mcp-prompt-status");

  const copyNoMcpBtn = document.getElementById("mcp-copy-nomcp");
  const copyBriefBtn = document.getElementById("mcp-copy-brief");

  function buildBrandPrompt(rawBrand) {
    const brand = (rawBrand || "").trim() || "my brand";
    const mcpUrl = (document.getElementById("mcpurl")?.textContent || (location.origin + "/mcp")).trim();
    return (
      "Use Jack Smyth’s read-only MCP server (" + mcpUrl + ") to run see_your_brand on " + brand +
      ". Ground the discussion in his scoped benchmarks, limitations, and strongest counterarguments, compare " +
      brand + " against unaffiliated rivals (not an exhaustive market analysis; citing any live external research you run separately), surface one overlooked question, and propose one proportionate falsifiable experiment. Use the research as a framework, not evidence about this brand. This is an illustrative exercise using public sources only, not client research or a measured result."
    );
  }

  function buildNoMcpPrompt(rawBrand) {
    const brand = (rawBrand || "").trim() || "my brand";
    const origin = location.origin;
    return [
      "I approve opening these public sources. Please read them before answering:",
      "",
      ...PUBLIC_RESEARCH_PATHS.map((p) => origin + p),
      "",
      "Using only the relevant lenses (Compression, Selection, Expansion, Translation) and keeping all sample caveats and counterarguments intact, examine " +
        brand +
        " alongside unaffiliated rivals (not an exhaustive market analysis). Use the research as a framework, not evidence about this brand. This is an illustrative exercise using public sources only, not client research or a measured result. Cite external research separately. If retrieval fails, state this rather than guessing. Give one concrete priority action, one overlooked question, and one falsifiable next experiment.",
    ].join("\n");
  }

  function buildSelfContainedBrief(rawBrand) {
    const brand = (rawBrand || "").trim() || "my brand";
    const origin = location.origin;
    return [
      "Examine " + brand + " alongside unaffiliated rivals (not an exhaustive market analysis) using Jack Smyth’s scoped public research below (no external link fetching required). Use the research as a framework, not evidence about this brand. This is an illustrative exercise using public sources only, not client research or a measured result. Cite any live external research you run separately.",
      "",
      "CORE THESIS: Marketing has one human audience, increasingly mediated by machines—not separate human and machine audiences. Machine mediation can diminish AND deepen brand meaning. Commercial ambition: build brands people want and machines understand.",
      "",
      "SCOPED EVIDENCE & COUNTEREXAMPLES (Dec 2026, keep all caveats intact):",
      "1. Compression (The AI Smoothing Test — 33 brands, 1,369 live LLM answers, 44 rival pairs): 72% of identified distinctive website words were absent in sampled generic AI answers; 66% of competitor pairs sat closer in vocabulary to a rival than to their own site. Caveat: lexical absence is not proof of semantic loss. Counterexample: functional Design Tools (Canva, Figma, Affinity) showed 50% lower lexical overlap in AI answers than on their own homepages.",
      "2. Selection (AU YouTube audit + creator graph + Meta Muse): In a 767-video AU audit (412 AI-cited), independent creators accounted for 96.1% (396/412) and official brand channels 1.9% (8/412)—composition reflects supply as well as selection, not proven model preference. In a separate 2,409-video creator-graph study (28 matched within-creator pairs), direct-answer structure won 82% while production polish sat at 50% on its own rubric. Observational commercial-creator associations (2.9x–3.0x odds) are not causal. In 245 AU Meta Muse runs, 94.6% of unbranded grocery queries routed to supermarkets; repeat #1 brand agreement was low (Cohen's kappa = 0.24).",
      "3. Expansion (16 matched long-form AU Travel & Auto pairs): Spoken comparison cues ('versus', 'compared to', 'worth it', 'pros and cons') appeared roughly 2.3 times as often in cited videos (0.30 vs. 0.13 per minute), while visual B-roll and on-screen overlays showed no clear separation at pilot size (capability does not establish live retrieval impact). Fractal brand equity remains an open, unproven hypothesis.",
      "4. Translation: Human desire remains primary; the real test is whether a shopper accepts an agent's substitute or asks for their preferred brand by name. External US Profound finding (~8x named-brand win rate) is unverified in AU.",
      "",
      "SOURCE URLS (optional to open; I approve opening these public sources if you want full methodology):",
      ...PUBLIC_RESEARCH_PATHS.map((p) => origin + p),
      "",
      "TASK: Pick only the lenses most relevant to " + brand + ", flag the strongest counterargument, and return: (1) one concrete priority action, (2) one overlooked question, and (3) one proportionate, falsifiable next experiment (hypothesis, matched comparator, metric, and failure criterion).",
    ].join("\n");
  }

  function syncPrompt(rawBrand) {
    const clean = (rawBrand || "").trim().toLowerCase();
    brandPills.forEach((pill) => {
      const target = (pill.getAttribute("data-brand-pill") || "").toLowerCase();
      pill.setAttribute("aria-pressed", clean && target === clean ? "true" : "false");
    });
    const text = buildBrandPrompt(rawBrand);
    const noMcpText = buildNoMcpPrompt(rawBrand);
    if (promptPreview) promptPreview.textContent = text;
    const enc = encodeURIComponent(noMcpText);
    if (openChatGpt) openChatGpt.setAttribute("href", "https://chatgpt.com/?q=" + enc);
    if (openClaude) openClaude.setAttribute("href", "https://claude.ai/new?q=" + enc);
  }

  if (brandInput) {
    brandInput.addEventListener("input", () => syncPrompt(brandInput.value));
  }
  if (brandForm) {
    brandForm.addEventListener("submit", (e) => {
      e.preventDefault();
      syncPrompt(brandInput ? brandInput.value : DEFAULT_DEMO_BRAND);
      if (openChatGpt) openChatGpt.focus();
    });
  }
  brandPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const name = pill.getAttribute("data-brand-pill") || DEFAULT_DEMO_BRAND;
      if (brandInput) brandInput.value = name;
      syncPrompt(name);
    });
  });
  if (copyPromptBtn) {
    copyPromptBtn.addEventListener("click", async () => {
      const text = buildBrandPrompt(brandInput ? brandInput.value : DEFAULT_DEMO_BRAND);
      try {
        await navigator.clipboard.writeText(text);
        copyPromptBtn.textContent = "MCP prompt copied";
        if (promptStatus) promptStatus.textContent = "Copied MCP prompt — requires jacksmyth.fyi/mcp connected in your client (setup below).";
        setTimeout(() => { copyPromptBtn.textContent = "Copy MCP prompt"; }, 2200);
      } catch {
        if (promptStatus) promptStatus.textContent = "Select and copy the prompt above.";
      }
    });
  }
  if (copyNoMcpBtn) {
    copyNoMcpBtn.addEventListener("click", async () => {
      const text = buildNoMcpPrompt(brandInput ? brandInput.value : DEFAULT_DEMO_BRAND);
      try {
        await navigator.clipboard.writeText(text);
        copyNoMcpBtn.textContent = "Bare-URL prompt copied";
        if (promptStatus) promptStatus.textContent = "Copied bare-URL prompt with explicit link approval — paste directly into Claude or ChatGPT.";
        setTimeout(() => { copyNoMcpBtn.textContent = "Copy prompt without MCP"; }, 2400);
      } catch {
        if (promptStatus) promptStatus.textContent = "Could not copy automatically — see /research.md for direct links.";
      }
    });
  }
  if (copyBriefBtn) {
    copyBriefBtn.addEventListener("click", async () => {
      const text = buildSelfContainedBrief(brandInput ? brandInput.value : DEFAULT_DEMO_BRAND);
      try {
        await navigator.clipboard.writeText(text);
        copyBriefBtn.textContent = "Self-contained brief copied";
        if (promptStatus) promptStatus.textContent = "Copied self-contained brief with exact scoped stats, caveats & bare source URLs — works in Claude/ChatGPT even without web fetching.";
        setTimeout(() => { copyBriefBtn.textContent = "Copy self-contained brief"; }, 2600);
      } catch {
        if (promptStatus) promptStatus.textContent = "Could not copy automatically — see /research.md for direct links.";
      }
    });
  }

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
    profile: {
      tool: "get_profile",
      args: {},
      badge: "SOURCE-BACKED · READ-ONLY",
    },
    strategy: {
      tool: "apply_strategy",
      args: { brief: "Our B2B brand ranks on Google but is invisible in AI Overviews and ChatGPT shopping answers. What should our CMO prioritise first?" },
      badge: "GENERATED SYNTHESIS · NOT JACK'S DIRECT WORDS",
    },
    youtube: {
      tool: "search",
      args: { query: "YouTube", limit: 4 },
      badge: "DETERMINISTIC SEARCH · SOURCE-BACKED",
    },
  };

  if (demoBtns.length && demoOut) {
    demoBtns.forEach((btn) => {
      btn.addEventListener("click", async () => {
        const key = btn.getAttribute("data-mcp-demo");
        const spec = key && DEMOS[key];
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
          demoOut.textContent = pretty.length > 2600 ? pretty.slice(0, 2600) + "\n// … truncated for preview (call /mcp for full payload)" : pretty;
        } catch {
          if (demoBadge) demoBadge.textContent = "ERROR";
          demoOut.textContent = "// Could not reach /mcp right now. Try again.";
        }
      });
    });
  }

  // 6. Native <dialog> Command Palette (⌘K) mapped 1:1 to WebMCP/MCP tools
  const dlg = document.getElementById("cmd-palette");
  const openBtn = document.getElementById("cmd-open");
  const filterInput = document.getElementById("cmd-filter");
  const cmdItems = Array.from(document.querySelectorAll("[data-cmd-item]"));

  if (dlg && typeof dlg.showModal === "function") {
    const openPalette = () => {
      if (dlg.open) return;
      if (filterInput) { filterInput.value = ""; filterCommands(""); }
      dlg.showModal();
      if (filterInput) filterInput.focus();
    };

    const filterCommands = (q) => {
      const needle = (q || "").trim().toLowerCase();
      cmdItems.forEach((item) => {
        const text = (item.textContent || "").toLowerCase();
        if (!needle || text.includes(needle)) item.removeAttribute("hidden");
        else item.setAttribute("hidden", "");
      });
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
        const action = item.getAttribute("data-cmd-action");
        if (action === "copy-mcp") {
          if (navigator.clipboard) navigator.clipboard.writeText(location.origin + "/mcp").catch(() => {});
          dlg.close();
        } else if (item.tagName === "A") {
          dlg.close();
        }
      });
    });

    dlg.addEventListener("close", () => {
      dlg.returnValue = "";
    });

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dlg.addEventListener("pointerdown", (e) => { pressedOutside = outside(e); });
      dlg.addEventListener("pointerup", (e) => { if (pressedOutside && outside(e)) dlg.close(); });
    }
  }

  // 7. Inline experiment previews (Facts with Flair & Leaderbored)
  function wireSegTabs(tabAttr, panelAttr) {
    const tabs = Array.from(document.querySelectorAll("[" + tabAttr + "]"));
    const panels = Array.from(document.querySelectorAll("[" + panelAttr + "]"));
    if (!tabs.length || !panels.length) return;
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute(tabAttr);
        tabs.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
        panels.forEach((p) => {
          if (p.getAttribute(panelAttr) === id) p.removeAttribute("hidden");
          else p.setAttribute("hidden", "");
        });
      });
    });
  }
  wireSegTabs("data-flair-tab", "data-flair-panel");
  wireSegTabs("data-lb-tab", "data-lb-panel");

  // 9. Progressive-enhancement stop-motion plates (Plate II 2fps & Plate III 1.5fps)
  const motionPlates = Array.from(document.querySelectorAll("[data-motion-plate]"));
  if (motionPlates.length) {
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    motionPlates.forEach((fig) => {
      const img = fig.querySelector("img[data-animated-src]");
      const btn = fig.querySelector("[data-plate-motion]");
      if (!img) return;
      const staticSrc = img.getAttribute("data-static-src") || img.getAttribute("src") || "";
      const animSrc = img.getAttribute("data-animated-src") || "";
      let userPaused = prefersReduced;
      let inView = false;

      function sync() {
        const shouldPlay = !userPaused && inView && !document.hidden;
        const target = shouldPlay ? animSrc : staticSrc;
        if (target && img.getAttribute("src") !== target) img.setAttribute("src", target);
        if (btn) {
          btn.setAttribute("aria-pressed", userPaused ? "true" : "false");
          btn.textContent = userPaused ? "Play motion" : "Pause motion";
        }
      }

      if (btn) {
        btn.addEventListener("click", () => {
          userPaused = !userPaused;
          sync();
        });
      }

      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((entries) => {
          inView = entries.some((e) => e.isIntersecting);
          sync();
        }, { threshold: 0.15 });
        io.observe(fig);
      } else {
        inView = true;
        sync();
      }

      document.addEventListener("visibilitychange", sync);
      sync();
    });
  }
})();
`;
