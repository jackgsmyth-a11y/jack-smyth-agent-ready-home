// Client-side interactive layer for jacksmyth.fyi (Ways of Seeing Canon):
// 1. .js-scrubber — Unstacked -> The Stack pixel-locked plate crossfade (5 exact 20% stops + snap pills)
// 2. .person-proof — Chapter II 1-tap "Same question, different person" AU Meta Muse routing playback
// 3. .js-screening — Warm-framed dark cinema room with annotated 30s proof pins
// 4. Live Humans-vs-Agents Dual-Species Pulse strip (from /api/self-opt/summary)
// 5. Live "Try My MCP" prompt launcher + Developer JSON-RPC console
// 6. Native <dialog> Command Palette (⌘K) mapped 1:1 to WebMCP/MCP tools
// 7. .brief-tool  — Chapter IV interactive "Asset -> Machine Brief" matrix
// 8. Progressive-enhancement stop-motion plates (Plate II & Plate III)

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
  // 1. Tactile Instrument: .js-scrubber (Unstacked -> The Stack · 5 exact 20% stops)
  const scrubRange = document.querySelector("[data-scrubber-range]");
  if (scrubRange) {
    const bottomPlate = document.querySelector("[data-scrubber-plate-bottom]");
    const topPlate = document.querySelector("[data-scrubber-plate-top]");
    const metricEl = document.querySelector("[data-scrubber-metric]");
    const readoutEl = document.querySelector("[data-scrubber-readout]");
    const snapBtns = Array.from(document.querySelectorAll("[data-scrubber-snap]"));
    const TOKENS = [
      { distinct: "Cold-pressed", smoothed: "Quality", at: 20 },
      { distinct: "Barossa Grenache,", smoothed: "red wine,", at: 40 },
      { distinct: "fermented on skins for 18 days,", smoothed: "carefully crafted,", at: 60 },
      { distinct: "wild fennel over crushed granite,", smoothed: "offering a smooth, balanced finish,", at: 80 },
      { distinct: "bottled unfined by three sisters in Marananga.", smoothed: "trusted by customers who value great taste.", at: 100 },
    ];
    function renderScrub(rawVal) {
      const snapped = Math.round(Math.max(0, Math.min(100, Number(rawVal) || 0)) / 20) * 20;
      const ratio = snapped / 100;
      const flattened = TOKENS.filter((tok) => snapped >= tok.at).length;
      if (scrubRange.value !== String(snapped)) scrubRange.value = String(snapped);
      if (bottomPlate) bottomPlate.style.opacity = String((1 - ratio).toFixed(2));
      if (topPlate) topPlate.style.opacity = String(ratio.toFixed(2));
      if (metricEl) {
        metricEl.textContent = snapped === 0
          ? "0% smoothed · all 5 cues intact"
          : snapped === 100
          ? "100% smoothed · all 5 cues flattened"
          : snapped + "% smoothed · " + flattened + " of 5 cues flattened";
      }
      if (readoutEl) {
        readoutEl.innerHTML = TOKENS.map((tok) => {
          if (snapped >= tok.at) return '<span class="tok-smoothed">' + tok.smoothed + "</span>";
          return '<span class="tok-distinct">' + tok.distinct + "</span>";
        }).join(" ");
      }
      snapBtns.forEach((btn) => {
        const target = Number(btn.getAttribute("data-scrubber-snap"));
        btn.setAttribute("aria-pressed", target === snapped ? "true" : "false");
      });
    }
    scrubRange.addEventListener("input", () => renderScrub(scrubRange.value));
    scrubRange.addEventListener("change", () => renderScrub(scrubRange.value));
    snapBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-scrubber-snap") || "80";
        renderScrub(target);
      });
    });
    renderScrub(scrubRange.value);
  }

  // 2. Chapter II Medium Proof: "Same prompt, asked twice" vs "Different shopper context" (observed AU Meta Muse)
  const personAskBtns = Array.from(document.querySelectorAll("[data-person-ask]"));
  const personWhoBtns = Array.from(document.querySelectorAll("[data-person-who]"));
  if (personAskBtns.length && personWhoBtns.length) {
    const outLabel = document.querySelector("[data-person-out-label]");
    const outVal = document.querySelector("[data-person-out-val]");
    const outNote = document.querySelector("[data-person-out-note]");
    const cmpLabel = document.querySelector("[data-person-cmp-label]");
    const cmpVal = document.querySelector("[data-person-cmp-val]");
    const cmpNote = document.querySelector("[data-person-cmp-note]");
    const footEl = document.querySelector("[data-person-foot]");
    const SCENARIOS = {
      repeat: {
        foot: "Same prompt, asked twice → #1 brand pick shifts · no static shortlist.",
        a: {
          who: "Run 1",
          outLabel: "Active · Run 1",
          val: "#1 brand pick shifts",
          note: "no static shortlist",
          cmpLabel: "Run 1 ↔ Run 2",
          cmpVal: "Retailer routing · 79%",
          cmpNote: "stays steady across repeats",
        },
        b: {
          who: "Run 2",
          outLabel: "Active · Run 2 (same prompt)",
          val: "Different #1 pick",
          note: "no static shortlist",
          cmpLabel: "Run 1 ↔ Run 2",
          cmpVal: "Retailer routing · 79%",
          cmpNote: "stays steady across repeats",
        },
      },
      context: {
        foot: "Different shopper context → Coles 85–92% vs Woolworths 80–93%.",
        a: {
          who: "Coles shopper",
          outLabel: "Active · Coles shopper",
          val: "Coles · 85–92%",
          note: "supermarket routing",
          cmpLabel: "Same ask · Woolworths shopper",
          cmpVal: "Woolworths · 80–93%",
          cmpNote: "supermarket routing",
        },
        b: {
          who: "Woolworths shopper",
          outLabel: "Active · Woolworths shopper",
          val: "Woolworths · 80–93%",
          note: "supermarket routing",
          cmpLabel: "Same ask · Coles shopper",
          cmpVal: "Coles · 85–92%",
          cmpNote: "supermarket routing",
        },
      },
    };
    let activeAsk = "repeat";
    let activeWho = "a";
    const renderPerson = () => {
      const scenario = SCENARIOS[activeAsk] || SCENARIOS.repeat;
      const primary = scenario[activeWho] || scenario.a;
      personAskBtns.forEach((b) => b.setAttribute("aria-pressed", b.getAttribute("data-person-ask") === activeAsk ? "true" : "false"));
      personWhoBtns.forEach((b) => {
        const key = b.getAttribute("data-person-who");
        b.textContent = key === "b" ? scenario.b.who : scenario.a.who;
        b.setAttribute("aria-pressed", key === activeWho ? "true" : "false");
      });
      if (outLabel) outLabel.textContent = primary.outLabel;
      if (outVal) outVal.textContent = primary.val;
      if (outNote) outNote.textContent = primary.note;
      if (cmpLabel) cmpLabel.textContent = primary.cmpLabel;
      if (cmpVal) cmpVal.textContent = primary.cmpVal;
      if (cmpNote) cmpNote.textContent = primary.cmpNote;
      if (footEl) footEl.textContent = scenario.foot;
    };
    personAskBtns.forEach((b) => {
      b.addEventListener("click", () => {
        activeAsk = b.getAttribute("data-person-ask") || "repeat";
        activeWho = "a";
        renderPerson();
      });
    });
    personWhoBtns.forEach((b) => {
      b.addEventListener("click", () => {
        activeWho = b.getAttribute("data-person-who") || "a";
        renderPerson();
      });
    });
    renderPerson();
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
          setTxt("pulse-cwv", "Zero-PII telemetry");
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
      "CORE THESIS: Billions of people now look through AI Overviews and assistants every month (Google reports 1.5B–2B+ monthly AI Overviews reach alongside conversational assistants). Marketing has one human audience, increasingly mediated by machines. AI is both a filter and an active medium—Marshall McLuhan (1964) showed the medium is the message, and John Berger (1972) showed the frame changes what we value. Every asset is now a brief. Commercial discipline: Generative Engine Marketing (GEM), not Generative Engine Optimisation (GEO)—putting budget behind brand media, creator partnership ads, and retail media to build brands people want and machines understand.",
      "",
      "SCOPED EVIDENCE & COUNTEREXAMPLES (Dec 2026, keep all caveats intact):",
      "1. Compression (The AI Smoothing Test — 10 categories, 33 brands, 1,369 live LLM answers, 44 rival pairs): 72% of a brand's distinctive website words were absent in sampled generic AI answers; 66% of competitor pairs sat closer in vocabulary to a rival than to their own website. Caveat: lexical absence is not proof of semantic loss. Counterexample: three Design Tools brands (Canva, Figma, Affinity) showed 50% less rival overlap in AI answers than on their own websites.",
      "2. Selection & Medium (AU YouTube benchmark + creator study + Meta Muse): In a 767-video AU benchmark (412 AI-cited across 7 brands, alongside 2,409 cited videos in our separate 38-brand Australian study), only 8 of 412 AI-cited videos were brand-owned (1.9%), while 396 came from independent creators (96.1%) and 8 from retailers/publishers (1.9%)—composition reflects supply as well as selection. In 28 matched within-creator pairs (from 113 scored videos), direct-answer structure won 82% while production polish sat at 50% (79 vs 78). Across 245 AU Meta Muse journeys (111 unbranded grocery runs), assistants named multiple brands yet routed 94.6% of unbranded grocery paths to Coles, Woolworths, or Aldi: Coles-aligned shoppers were sent to Coles 85–92% of the time, and Woolworths-aligned shoppers to Woolworths 80–93%. Separately across 86 paired prompts repeated identically, retailer overlap stayed steady (79%) while #1 brand agreement stayed low (Cohen's kappa = 0.24—measuring run-to-run instability, not per-person copy re-composition, which remains an open test).",
      "3. Expansion (Capability visible; retrieval lift unproven): Direct model inspection shows native multimodal capability—Gemini watched an 11-minute talk with an 11-word description and pulled on-screen charts and a Bud Light leaf-blower visual gag straight from the frames. In live retrieval today, however, our 16-pair AU Travel & Auto pilot found spoken product trade-offs ('worth it', 'pros and cons') appeared 2.3x more often per minute in cited videos (0.30 vs. 0.13/min, captured via speech/transcripts), while lightweight keyframe checks (Qwen2.5-VL-3B) showed no visual retrieval lift yet. Capability is visible; retrieval lift is still unproven until the proposed 12-ad Transcript Blindfold Test (not yet run) isolates visual lift over transcripts. Cross-fragment brand cohesion remains an open, unproven hypothesis.",
      "4. Translation: Human desire remains primary—equity shows up when a shopper refuses a cheaper AI-suggested swap, which we have not measured in an AI checkout yet (a buyer-choice study is next). External US Profound finding (~8x named-brand win rate) is unverified in AU.",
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
        copyPromptBtn.textContent = "Prompt copied";
        if (promptStatus) promptStatus.textContent = "Copied prompt for a connected AI assistant — connect jacksmyth.fyi/mcp in your assistant settings (setup below).";
        setTimeout(() => { copyPromptBtn.textContent = "Copy prompt for connected assistants"; }, 2200);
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
        copyNoMcpBtn.textContent = "Prompt copied";
        if (promptStatus) promptStatus.textContent = "Copied prompt with public study links — paste directly into Claude or ChatGPT.";
        setTimeout(() => { copyNoMcpBtn.textContent = "Copy prompt (works in any chat)"; }, 2400);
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
        copyBriefBtn.textContent = "Brief copied";
        if (promptStatus) promptStatus.textContent = "Copied self-contained brief with scoped stats, caveats, and source links — works in Claude or ChatGPT even without web access.";
        setTimeout(() => { copyBriefBtn.textContent = "Copy brief"; }, 2600);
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

  // 7. Chapter IV Instrument: Interactive "Asset -> Machine Brief" matrix
  const briefAssetBtns = Array.from(document.querySelectorAll("[data-brief-asset]"));
  const briefPersonBtns = Array.from(document.querySelectorAll("[data-brief-person]"));
  if (briefAssetBtns.length && briefPersonBtns.length) {
    const droppedOut = document.querySelector("[data-brief-dropped]");
    const composedOut = document.querySelector("[data-brief-composed]");
    const subOut = document.querySelector("[data-brief-sub]");
    const BRIEFS = {
      "page:dry": {
        dropped: "“Deeply nourishing hydration for radiant, modern skin.”",
        composed: "5% urea + ceramides, fragrance-free; heavy balm for cracked winter skin, not under makeup.",
        sub: "Shopper remembers the winter-balm fit and refuses a generic swap.",
      },
      "page:sensitive": {
        dropped: "“Dermatologist-inspired luxury care for every routine.”",
        composed: "Zero essential oils, A$18 chemist pump tube—skips heavy glass packaging to keep cost per mL low.",
        sub: "Price-matched generic triggers doubt—the plain zero-fragrance chemist spec gives the shopper a reason to hold.",
      },
      "creator:dry": {
        dropped: "“Obsessed with this glow—link in bio for 15% off!”",
        composed: "Spoken caveat at 02:14: “Pills under silicone primer, so I only wear it over damp skin after windburn.”",
        sub: "An honest downside reads like human proof—shopper recalls the caveat and pushes back on a generic substitute.",
      },
      "creator:sensitive": {
        dropped: "“Honestly the best moisturiser on the shelf right now.”",
        composed: "Chemist aisle comparison: “Didn’t sting on eczema knuckles; thicker than the A$14 store brand, lasts twice as long.”",
        sub: "The model surfaces the head-to-head test—shopper already heard the store-brand match-up and names the tube.",
      },
      "film:dry": {
        dropped: "Slow-motion water droplets over an unlabelled white jar.",
        composed: "Cobalt-cap chemist tin cracked open on a frosty dashboard—same unmistakable silhouette on screen and shelf.",
        sub: "Visual shorthand travels straight into the prompt (“that blue-cap tin”), blocking an easy generic swap.",
      },
      "film:sensitive": {
        dropped: "Soft piano montage with “Gentle enough for everyone.”",
        composed: "On-screen ingredient card stripped to six plain names—visually sharp against crowded supermarket packs.",
        sub: "When an assistant suggests a cheaper dupe, the shopper remembers the six-ingredient rule and asks for yours.",
      },
    };
    let activeAsset = "page";
    let activePerson = "dry";
    const renderBrief = () => {
      const entry = BRIEFS[activeAsset + ":" + activePerson] || BRIEFS["page:dry"];
      if (droppedOut) droppedOut.textContent = entry.dropped;
      if (composedOut) composedOut.textContent = entry.composed;
      if (subOut) subOut.textContent = entry.sub;
      briefAssetBtns.forEach((b) => b.setAttribute("aria-pressed", b.getAttribute("data-brief-asset") === activeAsset ? "true" : "false"));
      briefPersonBtns.forEach((b) => b.setAttribute("aria-pressed", b.getAttribute("data-brief-person") === activePerson ? "true" : "false"));
    };
    briefAssetBtns.forEach((b) => {
      b.addEventListener("click", () => {
        activeAsset = b.getAttribute("data-brief-asset") || "page";
        renderBrief();
      });
    });
    briefPersonBtns.forEach((b) => {
      b.addEventListener("click", () => {
        activePerson = b.getAttribute("data-brief-person") || "dry";
        renderBrief();
      });
    });
    renderBrief();
  }

  // 8. Progressive-enhancement stop-motion plates (Plate II 2fps & Plate III 1.5fps)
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
