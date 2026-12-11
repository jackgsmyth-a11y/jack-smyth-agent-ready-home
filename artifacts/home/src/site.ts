import { createHash } from "node:crypto";
import { BETS, CLAIMS, SITE, SOURCES, SOURCE_GAPS, STYLE_PRINCIPLES, VIDEO_BRIEFS, WORKS, sourceRefs, type Bet } from "./knowledge.js";
import { homeClientScript } from "./home-client.js";
import flairData from "./data/flair.json" with { type: "json" };
import leaderboredData from "./data/leaderbored.json" with { type: "json" };

const HOME_UI_VER = createHash("sha256").update(homeClientScript).digest("hex").slice(0, 8);

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const bets = Object.keys(BETS) as Bet[];
export interface PageView { path: string; title: string; description: string; body: string; script?: string; agentSpec?: string; agentHref?: string; agentLinkLabel?: string }

function highlightFlair(text: string, highlights: Array<{ phrase: string }>) {
  let out = esc(text);
  for (const h of highlights) {
    const target = esc(h.phrase);
    if (target && out.includes(target)) out = out.replace(target, `<mark>${target}</mark>`);
  }
  return out;
}

const HOME_FLAIR_IDS = ["bambino-plus", "sony-xm5", "ordinary-niacinamide", "kathmandu-litehaul"];
const HOME_LB_IDS = ["automotive", "banking", "beauty", "travel"];

function renderHomeFlairSpotlight() {
  const examples = HOME_FLAIR_IDS
    .map((id) => flairData.examples.find((x) => x.id === id))
    .filter((x): x is (typeof flairData.examples)[number] => Boolean(x));
  const tabs = examples.map((x, i) =>
    `<button type="button" data-flair-tab="${esc(x.id)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(x.category)}</button>`
  ).join("");
  const panels = examples.map((x, i) => {
    const factsLine = x.facts.map((f) => `${esc(f.label)}: ${esc(f.value)}`).join(" · ");
    return `<div class="flair-panel" data-flair-panel="${esc(x.id)}"${i === 0 ? "" : " hidden"}>
      <div class="flair-compare">
        <div class="flair-col flair-before">
          <div class="flair-col-label">Retailer copy · ${esc(x.retailer)}</div>
          <h4>${esc(x.productName)}</h4>
          <p class="flair-excerpt">${esc(x.sourceExcerpt)}</p>
          <small><a href="${esc(x.sourceUrl)}" rel="noopener">Source snapshot (${esc(x.sourceCheckedAt)}) ↗</a></small>
        </div>
        <div class="flair-col flair-after">
          <div class="flair-col-label">Reframed with the same facts</div>
          <h4>${esc(x.headline)}</h4>
          <p>${highlightFlair(x.description, x.highlights)}</p>
          <p class="flair-facts"><strong>Locked facts:</strong> ${factsLine}</p>
          <small>${esc(x.meaningfulChange)}</small>
        </div>
      </div>
    </div>`;
  }).join("");
  return `<aside class="spotlight spotlight-flair">
    <div class="spotlight-bar">
      <div>
        <h3>Facts with flair.</h3>
        <p>Being legible is the starting point. Giving an agent a real reason to choose you is the work. Switch products below to compare verbatim retailer copy against a source-locked reframing.</p>
      </div>
      <div class="seg-tabs" role="group" aria-label="Facts with Flair product examples">${tabs}</div>
    </div>
    ${panels}
    <div class="spotlight-foot">
      <a class="btn" href="/experiments/facts-with-flair">Try your own product URL →</a>
      <small>Powered by Flint from Springboards. Dated retailer snapshots; no measured ranking claim.</small>
    </div>
  </aside>`;
}

function renderHomeMultimodalitySpotlight() {
  return `<aside class="spotlight spotlight-mm">
    <figure class="js-plate plate-strip">
      <div class="js-plate-frame">
        <img src="/plates/the-strip.jpg" alt="Editorial halftone collage splicing a human eye, a 16mm optical audio waveform, a vermilion bar chart, and a mouth mid-sentence under one cobalt attention bracket." width="1200" height="675" loading="lazy" decoding="async">
      </div>
      <figcaption><span><strong>Plate II · The Strip</strong> — Sight, sound, data, and speech are one flat currency.</span><span>Multimodal attention</span></figcaption>
    </figure>
    <div class="js-screening">
      <div class="spotlight-bar">
        <div>
          <h3>Beyond the metadata.</h3>
          <p>Text tells an AI what a brand claims; video shows it. Inspect the three moments Gemini extracted from Jack’s 11-minute BRXND LA talk—none of which exist in the 11-word YouTube description.</p>
        </div>
      </div>
      <div class="js-screening-grid">
        <div class="js-screening-room">
          <a class="js-screening-frame" href="https://www.youtube.com/watch?v=MHm_zAgki1s" rel="noopener" aria-label="Watch on YouTube · 11 min — Jack Smyth's BRXND LA 2025 talk: The Most Important Audience You'll Never Meet">
            <img src="/lab/brxnd-la-2025.jpg" alt="Jack Smyth presenting The Most Important Audience You'll Never Meet at BRXND Marketing X AI Conf LA 2025" width="1280" height="720" loading="lazy" decoding="async">
          </a>
          <div class="js-screening-bar">
            <span>BRXND LA 2025 · 11:22 · Zero third-party embeds</span>
            <a href="https://www.youtube.com/watch?v=MHm_zAgki1s" rel="noopener">Watch full talk ↗</a>
          </div>
        </div>
        <div class="js-screening-pins">
          <div class="flair-col-label">Annotated 30-second proof pins (0% present in YouTube metadata)</div>
          <div class="js-screening-pin-list" role="group" aria-label="Annotated moments in BRXND LA 2025 talk">
            <button type="button" class="js-screening-pin" data-screening-pin="p1" aria-pressed="true">05:12 · Shortlist brutality</button>
            <button type="button" class="js-screening-pin" data-screening-pin="p2" aria-pressed="false">06:01 · Model divergence</button>
            <button type="button" class="js-screening-pin" data-screening-pin="p3" aria-pressed="false">10:45 · Visual humour</button>
          </div>
          <div class="js-screening-excerpt" data-screening-panel="p1">
            <h4>Delta’s 91% mention rate vs. average rank 7</h4>
            <p>On-screen Share of Model chart shows Delta mentioned in 91% of airline answers yet averaging position 7—effectively invisible when an AI shortlist surfaces only two or three options.</p>
            <a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=312s" rel="noopener">Jump to 05:12 on YouTube ↗</a>
          </div>
          <div class="js-screening-excerpt" data-screening-panel="p2" hidden>
            <h4>American Airlines’ Llama vs. Gemini gap</h4>
            <p>Reading the stacked bar chart directly from the video frame reveals a wide share of top recommendations in Meta Llama 3.1 compared to a sliver in Gemini 1.5—invisible to any text-only crawler.</p>
            <a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=361s" rel="noopener">Jump to 06:01 on YouTube ↗</a>
          </div>
          <div class="js-screening-excerpt" data-screening-panel="p3" hidden>
            <h4>Gemini scoring a Bud Light Super Bowl visual gag</h4>
            <p>Asset Evaluation screen (7.5 overall, 8.0 humour) where Gemini recognises the physical gag of using leaf blowers to shoo guests out of a house party and critiques its comedic timing.</p>
            <a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=645s" rel="noopener">Jump to 10:45 on YouTube ↗</a>
          </div>
          <p class="js-scrubber-note">In the Field Lab, Team Multimodality (87/100) leads Cycle 02 testing raw screen-recorded human craft against generative-AI studio polish on Demand Gen video (A$100 AUD), following Cycle 01’s published verdict (<a href="https://www.youtube.com/watch?v=bhs_VLUqDkc" rel="noopener">watch the Cycle 01 verdict film ↗</a>).</p>
        </div>
      </div>
    </div>
    <div class="spotlight-foot">
      <a class="btn" href="/experiments/field-lab">Inspect Team Multimodality in the Field Lab →</a>
      <small>Source talk: <a href="https://www.youtube.com/watch?v=MHm_zAgki1s" rel="noopener">BRXND LA 2025 (YouTube) ↗</a> · Zero third-party cookies.</small>
    </div>
  </aside>`;
}

function renderHomeLeaderboredSpotlight() {
  const categories = HOME_LB_IDS
    .map((id) => leaderboredData.find((c) => c.id === id))
    .filter((c): c is (typeof leaderboredData)[number] => Boolean(c));
  const tabs = categories.map((c, i) =>
    `<button type="button" data-lb-tab="${esc(c.id)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(c.name)}</button>`
  ).join("");
  const panels = categories.map((c, i) => {
    const p = c.patterns[0];
    const challenge = p?.notes?.challenges?.[0] || "";
    const exampleCopy = p?.notes?.exampleCopy?.[0] || "";
    const rawDir = p?.notes?.creativeDirection?.[0] || "";
    const direction = rawDir.replace(/\s*Generate three divergent[\s\S]*$/i, "").trim();
    const verify = p?.notes?.factsToVerify?.[0] || "";
    return `<div class="lb-panel" data-lb-panel="${esc(c.id)}"${i === 0 ? "" : " hidden"}>
      <div class="js-gate-split">
        <div class="js-gate-col">
          <span class="js-gate-kicker">Category cliché · ${esc(c.name)} (sample data)</span>
          <strong>${esc(p?.theme || "")}</strong>
          <p>${esc(challenge)}${exampleCopy ? ` Example: “${esc(exampleCopy)}”` : ""}</p>
        </div>
        <div class="js-gate-col is-divergent">
          <span class="js-gate-kicker">Divergent agent brief</span>
          <p>${esc(direction)}</p>
        </div>
      </div>
      <div class="js-gate-stopbar">
        <div>
          <div class="js-gate-cost">Human approval gate · <strong>A$0.10 / credit</strong> (10 credits for A$1.00)</div>
          <ul class="js-gate-checks">
            <li>✓ Browse categories free</li>
            <li>✓ Explicit human approval before spend</li>
            ${verify ? `<li>✓ Verify before publishing: ${esc(verify)}</li>` : ""}
          </ul>
        </div>
        <a class="btn" href="/experiments/leaderbored">Open Leaderbored (A$1.00 / 10 credits) →</a>
      </div>
    </div>`;
  }).join("");
  return `<aside class="spotlight spotlight-lb js-gate">
    <div class="spotlight-bar">
      <div>
        <h3>Leaderbored.</h3>
        <p>What does an agency look like when its next client is an agent? Inspect a category cliché alongside the brief an agent uses to diverge—before a single cent is spent.</p>
      </div>
      <div class="seg-tabs" role="group" aria-label="Leaderbored sample categories">${tabs}</div>
    </div>
    ${panels}
    <div class="spotlight-foot">
      <small>Powered natively by Gemini and Stripe on Google Cloud. Category patterns are sample data. Human approves budget.</small>
    </div>
  </aside>`;
}

function srcLinks(ids: string[]) {
  return sourceRefs(ids)
    .filter((s) => s.id !== "s-owner")
    .map((s) => `<a href="${esc(s.url)}" rel="noopener">${esc(s.publisher)}</a>`)
    .join(" · ");
}

function claimLi(c: (typeof CLAIMS)[number]) {
  const kindLabel = c.kind === "synthesis" ? `<span class="claim-kind syn">Generated synthesis</span>` : c.kind === "reported" ? `<span class="claim-kind">Reported figure</span>` : c.kind === "quote" ? `<span class="claim-kind">Quote</span>` : "";
  const text = c.kind === "quote" ? `<q>${esc(c.text)}</q>` : esc(c.text);
  const src = srcLinks(c.sources);
  return `<li class="${c.kind}">${kindLabel}<p>${text}</p>${src ? `<small>${src}</small>` : ""}</li>`;
}

function workCard(w: (typeof WORKS)[number]) {
  const body = w.humanSummary || w.summary;
  const prov = w.provenanceNote
    ? `<span class="prov" title="${esc(w.relationship || "")}">${esc(w.provenanceNote)}${w.authors ? ` · Byline: ${esc(w.authors.join(", "))}` : ""}</span>`
    : "";
  const footer = w.status === "pending-details"
    ? `<em>Awaiting details from Jack</em>`
    : `<small>${srcLinks(w.sources)}</small>`;
  const typeLabel = w.type.charAt(0).toUpperCase() + w.type.slice(1);
  const metaLine = w.access ? `${esc(typeLabel)} · ${esc(w.access)}` : esc(typeLabel);
  return `<li class="${w.status}">
    <div class="work-kicker"><span class="work-meta">${metaLine}</span></div>
    <h4>${w.url ? `<a href="${esc(w.url)}" rel="noopener">${esc(w.title)}</a>` : esc(w.title)}</h4>
    <p>${esc(body)}</p>
    <div class="work-foot">${prov}${footer}</div>
  </li>`;
}

function betSection(b: Bet) {
  const B = BETS[b];
  const betClaims = CLAIMS.filter((c) => c.bet === b);
  const archiveWork = WORKS.filter((w) => w.bet === b && !w.experiment);
  const spotlight = b === "differentiation"
    ? renderHomeFlairSpotlight()
    : b === "multimodality"
    ? renderHomeMultimodalitySpotlight()
    : b === "anticipation"
    ? renderHomeLeaderboredSpotlight()
    : "";
  const agentSpec = b === "differentiation"
    ? 'MCP: get_positions({ bet: "differentiation" }) · BUILD: /experiments/facts-with-flair'
    : b === "multimodality"
    ? 'MCP: get_positions({ bet: "multimodality" }) · LAB: /experiments/field-lab/mcp'
    : 'MCP: get_positions({ bet: "anticipation" }) · ACTION MCP: /experiments/leaderbored/mcp';
  const initialClaims = betClaims.slice(0, 3);
  const moreClaims = betClaims.slice(3);
  const initialWork = archiveWork.slice(0, 3);
  const moreWork = archiveWork.slice(3);
  const claimsBlock = `<div class="thinking-band">
      <h3>The thinking</h3>
      <ul class="claims claims-grid">${initialClaims.map(claimLi).join("")}</ul>
      ${moreClaims.length ? `<details><summary>All ${betClaims.length} sourced positions &amp; evidence (+${moreClaims.length} more)</summary><ul class="claims claims-grid">${moreClaims.map(claimLi).join("")}</ul></details>` : ""}
    </div>`;
  const workBlock = `<div class="work-band">
      <h3>Writing, talks &amp; research</h3>
      <ul class="work work-grid">${initialWork.map(workCard).join("")}</ul>
      ${moreWork.length ? `<details><summary>Full archive (${archiveWork.length} works · +${moreWork.length} more)</summary><ul class="work work-grid">${moreWork.map(workCard).join("")}</ul></details>` : ""}
      ${b === "multimodality" ? `<details><summary>Video briefs (${VIDEO_BRIEFS.length} structured briefs · Cycle 01 verdict film live)</summary><ul class="briefs">${VIDEO_BRIEFS.map((v) => `<li><h4>${esc(v.title)}</h4><span class="work-meta">${esc(v.format)}</span><p>${esc(v.brief)}</p></li>`).join("")}</ul></details>` : ""}
    </div>`;

  if (b === "anticipation") {
    return `<section class="bet bet-workbench" id="${b}" data-bet="${b}" data-agent-spec="${esc(agentSpec)}">
  <div class="bet-head-plate">
    <div>
      <div class="bet-head-main"><span class="num">0${B.n}</span><div><h2>${B.title}</h2><p class="q">${esc(B.question)}</p></div></div>
      <p class="thesis">${esc(B.thesis)}</p>
    </div>
    <figure class="js-plate">
      <div class="js-plate-frame">
        <img src="/plates/the-fan.jpg" alt="Riveted printer's swatch-fan of heavy grey cliché strips clustered together with one crisp Signal-Vermilion slip pulled upward in cobalt brackets." width="1080" height="810" loading="lazy" decoding="async">
      </div>
      <figcaption><span><strong>Plate IV · The Fan</strong> — Diverging from the category cliché.</span><span>Next-token agency</span></figcaption>
    </figure>
  </div>
  ${spotlight}
  <div class="bet-bands">
    ${claimsBlock}
    ${workBlock}
  </div>
</section>`;
  }

  return `<section class="bet" id="${b}" data-bet="${b}" data-agent-spec="${esc(agentSpec)}">
  <div class="bet-head-main"><span class="num">0${B.n}</span><div><h2>${B.title}</h2><p class="q">${esc(B.question)}</p></div></div>
  <p class="thesis">${esc(B.thesis)}</p>
  ${spotlight}
  <div class="bet-bands">
    ${claimsBlock}
    ${workBlock}
  </div>
</section>`;
}

function renderRulerInstrument() {
  const ticks = Array.from({ length: 28 }, (_, i) => {
    const day = i + 1;
    const isMajor = day === 1 || day === 5 || day === 10 || day === 18 || day === 28;
    return `<span${isMajor ? ' class="major"' : ""}></span>`;
  }).join("");
  return `<section class="js-ruler" id="field-lab-ruler" aria-label="28-day Agentic Field Lab slide-rule">
    <div class="js-ruler-top">
      <div>
        <h2 class="js-ruler-title">The live proving ground: testing whether AI and humans agree.</h2>
        <p class="js-ruler-sub">Don’t take my word for how machines see—watch us bet real media money on it every month. Every 28 days, three AI teams pitch for an A$100 AUD Google Ads grant while humans and agents call the winner before the data lands.</p>
      </div>
      <div class="js-ruler-odometer" aria-live="polite">
        <div class="js-ruler-odo-item">
          <span class="js-ruler-odo-label">Cycle clock</span>
          <span class="js-ruler-odo-val" data-ruler-day-out>Day 10 / 28</span>
        </div>
        <div class="js-ruler-odo-item">
          <span class="js-ruler-odo-label">Media spend</span>
          <span class="js-ruler-odo-val is-spend" data-ruler-spend-out>A$5.58</span>
        </div>
      </div>
    </div>
    <div class="js-ruler-track-wrap">
      <div class="js-ruler-ticks" aria-hidden="true">${ticks}</div>
      <label class="sk" for="fl-ruler-input">Scrub through the 28-day Field Lab cycle</label>
      <input id="fl-ruler-input" class="js-ruler-range" type="range" min="1" max="28" value="10" step="1" data-ruler-range>
    </div>
    <div class="js-ruler-notches" role="group" aria-label="Field Lab cycle phases">
      <button type="button" class="js-ruler-notch" data-ruler-day="1" aria-pressed="false">Day 01 · Brief</button>
      <button type="button" class="js-ruler-notch" data-ruler-day="5" aria-pressed="false">Day 05 · Pitch Swarm</button>
      <button type="button" class="js-ruler-notch" data-ruler-day="10" aria-pressed="true">Day 10 · Judge &amp; Cap</button>
      <button type="button" class="js-ruler-notch" data-ruler-day="18" aria-pressed="false">Day 18 · Live Flight</button>
      <button type="button" class="js-ruler-notch" data-ruler-day="28" aria-pressed="false">Day 28 · Verdict</button>
    </div>
    <div class="js-ruler-readout" aria-live="polite">
      <div>
        <h3 data-ruler-title-out>Day 10–17 · Calibrated Judge + A$95/A$100 spend breaker</h3>
        <p data-ruler-body-out>A calibrated Judge rubric scores actionability, statistical feasibility, novelty, and policy safety. Down-funnel CPA tests are automatically rejected at A$100 scale. Hard Google Ads caps lock spend at A$10/day and A$100/month.</p>
      </div>
      <div class="js-ruler-readout-meta" data-ruler-meta-out>
        <strong>Hard spend breaker</strong>A$10/day · A$95 auto-pause · A$100 cap
      </div>
    </div>
    <div class="spotlight-foot">
      <a class="btn" href="/experiments/field-lab">Inspect active Cycle 02 &amp; Cycle 01 verdict →</a>
      <small>Cycle 02 leader: Team Multimodality (87/100) · Cycle 01 settled at A$100.38 (+29.4% CTR, <a href="https://www.youtube.com/watch?v=bhs_VLUqDkc" rel="noopener">bhs_VLUqDkc ↗</a>).</small>
    </div>
  </section>`;
}

export function page(base: string, view?: PageView, nonce = "") {
  const pageUrl = `${base}${view?.path || "/"}`;
  const pageTitle = view?.title || "Jack Smyth — How machines see brands";
  const pageDesc = view?.description || SITE.tagline;
  const ogImage = `${base}/og-image.png`;
  const lastMod = "2026-12-10";
  const isFieldLab = !view || view.path === "/experiments/field-lab";
  const isInteractiveApp = view?.path === "/experiments/facts-with-flair" || view?.path === "/experiments/leaderbored";
  const agentationEnabled = process.env.NODE_ENV !== "production" || process.env.ENABLE_AGENTATION === "1";
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person", "@id": `${base}/#jack`, name: "Jack Smyth", url: base,
        jobTitle: "Country Lead: Australia", worksFor: { "@type": "Organization", name: "The Brandtech Group", url: "https://thebrandtechgroup.com" },
        sameAs: ["https://linkedin.com/in/jtsmyth"],
        knowsAbout: ["Generative engine marketing", "Brand-to-agent (B2A) marketing", "Share of Model", "Agentic AI", "Agentic marketing", "Multimodal brand content", "YouTube AI citations", "Google Ads automation"],
        description: SITE.tagline,
      },
      { "@type": "WebSite", "@id": `${base}/#site`, url: base, name: "Jack Smyth", about: { "@id": `${base}/#jack` } },
      ...(!view ? [{
        "@type": "ProfilePage",
        "@id": `${base}/#profile-page`,
        url: `${base}/`,
        name: pageTitle,
        description: pageDesc,
        dateCreated: "2026-11-20",
        dateModified: lastMod,
        mainEntity: { "@id": `${base}/#jack` },
        isPartOf: { "@id": `${base}/#site` },
      },
      { "@type": "ImageObject", contentUrl: `${base}/plates/the-stack.jpg`, width: 1080, height: 810, name: "Plate I · The Stack — Embedding Space & AI Smoothing", caption: "Five rivals stacked on a light table blur into a single silhouette; only the razor-cut vermilion bottle refuses to register.", creator: { "@id": `${base}/#jack` }, creditText: "Jack Smyth (jacksmyth.fyi)", copyrightNotice: "Jack Smyth", license: `${base}/design.md` },
      { "@type": "ImageObject", contentUrl: `${base}/plates/the-mask.jpg`, width: 1080, height: 810, name: "Plate III · The Mask — Context Window & Shortlist Brutality", caption: "A charcoal crop mask blacks out the contact sheet; only two or three fragments survive inside the vermilion aperture.", creator: { "@id": `${base}/#jack` }, creditText: "Jack Smyth (jacksmyth.fyi)", copyrightNotice: "Jack Smyth", license: `${base}/design.md` },
      { "@type": "ImageObject", contentUrl: `${base}/plates/the-strip.jpg`, width: 1200, height: 675, name: "Plate II · The Strip — Multimodal Attention", caption: "Four fragments spliced edge-to-edge under one cobalt bracket: sight, sound, data, and speech read as one continuous surface.", creator: { "@id": `${base}/#jack` }, creditText: "Jack Smyth (jacksmyth.fyi)", copyrightNotice: "Jack Smyth", license: `${base}/design.md` },
      { "@type": "ImageObject", contentUrl: `${base}/plates/the-fan.jpg`, width: 1080, height: 810, name: "Plate IV · The Fan — Divergent Agency", caption: "Twelve archival prints fanned around one brass pin: breaking category clichés before they harden into default answers.", creator: { "@id": `${base}/#jack` }, creditText: "Jack Smyth (jacksmyth.fyi)", copyrightNotice: "Jack Smyth", license: `${base}/design.md` }] : []),
      ...(isFieldLab ? [{
        "@type": "Dataset",
        "@id": `${base}/experiments/field-lab#dataset`,
        name: "Agentic Field Lab — Open CMO Ad Experiments",
        description: "Modelled on frontier AI research teams pitching for compute: monthly autonomous marketing experiments devised by three competing AI agent teams, scored by a calibrated Judge Agent, and executed within a hard-capped A$100 AUD Google Ads media grant.",
        url: `${base}/experiments/field-lab`,
        creator: { "@id": `${base}/#jack` },
        isAccessibleForFree: true,
      }] : []),
      ...(view ? [
        { "@type": "WebPage", "@id": pageUrl, url: pageUrl, name: pageTitle, description: pageDesc, isPartOf: { "@id": `${base}/#site` }, about: { "@id": `${base}/#jack` } },
        {
          "@type": "TechArticle",
          "@id": `${pageUrl}#article`,
          headline: pageTitle,
          description: pageDesc,
          url: pageUrl,
          image: ogImage,
          dateModified: lastMod,
          author: { "@id": `${base}/#jack` },
          publisher: { "@id": `${base}/#jack` },
          mainEntityOfPage: { "@id": pageUrl },
        },
        ...(isInteractiveApp ? [{
          "@type": "WebApplication",
          "@id": `${pageUrl}#app`,
          name: pageTitle,
          description: pageDesc,
          url: pageUrl,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          author: { "@id": `${base}/#jack` },
        }] : []),
        {
          "@type": "BreadcrumbList",
          "@id": `${pageUrl}#breadcrumb`,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Jack Smyth", item: `${base}/` },
            { "@type": "ListItem", position: 2, name: pageTitle, item: pageUrl },
          ],
        },
      ] : []),
      ...WORKS.filter((w) => w.status === "documented" && w.url && (w.type === "writing" || w.type === "research")).map((w) => {
        const primarySrc = sourceRefs(w.sources).find((s) => s.id !== "s-owner");
        return {
          "@type": "Article",
          headline: w.title,
          url: w.url,
          ...(primarySrc?.publisher ? { publisher: { "@type": "Organization", name: primarySrc.publisher } } : {}),
          ...(primarySrc?.date ? { datePublished: primarySrc.date } : {}),
          ...(w.authors ? { author: w.authors.map((name) => name === "Jack Smyth" ? { "@id": `${base}/#jack` } : { "@type": "Person", name }) } : {}),
        };
      }),
    ],
  };

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#F5F0E6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0B0E14" media="(prefers-color-scheme: dark)">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(pageDesc)}">
<link rel="canonical" href="${esc(pageUrl)}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/fonts/spacegrotesk-0640890476.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/dmsans-9fea608a94.woff2" as="font" type="font/woff2" crossorigin>
<link rel="alternate" type="text/markdown" href="/index.md"><link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt"><link rel="describedby" type="text/markdown" title="Ways of Seeing Design Contract" href="/design.md">
<meta property="og:type" content="${view ? "article" : "website"}"><meta property="og:site_name" content="Jack Smyth"><meta property="og:url" content="${esc(pageUrl)}">
<meta property="og:title" content="${esc(pageTitle)}"><meta property="og:description" content="${esc(pageDesc)}">
<meta property="og:image" content="${esc(ogImage)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Jack Smyth — How machines see brands: four ways AI reads, shortlists, watches, and acts on brands.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(pageTitle)}"><meta name="twitter:description" content="${esc(pageDesc)}"><meta name="twitter:image" content="${esc(ogImage)}">
<script nonce="${nonce}">try{if(localStorage.getItem('js-lens')==='agent')document.documentElement.setAttribute('data-lens','agent')}catch{}</script>
<script nonce="${nonce}" type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="stylesheet" href="/brand.css">
<style nonce="${nonce}">
@font-face{font-family:"DM Sans";font-style:normal;font-weight:400 800;font-display:swap;src:url("/fonts/dmsans-9fea608a94.woff2") format("woff2")}
@font-face{font-family:"Space Grotesk";font-style:normal;font-weight:400 700;font-display:swap;src:url("/fonts/spacegrotesk-0640890476.woff2") format("woff2")}
@font-face{font-family:"DM Mono";font-style:normal;font-weight:400;font-display:swap;src:url("/fonts/dmmono-e1896b13b2.woff2") format("woff2")}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:84px}
body{margin:0;font:400 var(--text-body)/1.65 var(--sans);font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;overflow-wrap:break-word}
h1,h2,h3,h4{font-family:var(--display);font-weight:600}h1,h2,h3{text-wrap:balance}p{text-wrap:pretty}
:where(a,code){overflow-wrap:anywhere}
a{color:inherit;text-decoration-color:var(--vermilion);text-underline-offset:3px}a:hover{color:var(--vermilion)}
body[data-lens=agent] a{text-decoration-color:var(--cobalt)}body[data-lens=agent] a:hover{color:var(--cobalt)}
.sk{position:absolute;left:-999px}.sk:focus{left:12px;top:12px;background:var(--cobalt);color:#FDFBF7;padding:8px 12px;z-index:9}
header.top{position:sticky;top:0;z-index:5;background:rgba(245,240,230,0);border-bottom:1px solid transparent;transition:background-color 180ms var(--ease),border-color 180ms var(--ease),backdrop-filter 180ms var(--ease)}
header.top[data-scrolled=true]{background:rgba(245,240,230,.95);backdrop-filter:blur(10px);border-bottom-color:var(--line)}
body[data-lens=agent] header.top[data-scrolled=true]{background:rgba(11,14,20,.95);border-bottom-color:var(--line)}
nav{max-width:1180px;margin:auto;padding:12px 20px;display:flex;gap:18px;align-items:center;flex-wrap:wrap;font:500 var(--text-sm) var(--sans)}
nav b{margin-right:auto;font:700 1.35rem var(--display);letter-spacing:-.045em}
nav a{text-decoration:none;color:var(--mut);transition:color 160ms var(--ease);display:inline-flex;align-items:center;min-height:32px;padding:4px 0;white-space:nowrap;flex-shrink:0;overflow-wrap:normal}nav a:hover,nav a.on{color:var(--fg)}
nav b a{color:var(--fg)}.bet-nav{display:flex;gap:22px;align-items:center}
.nav-agent{border:1px solid var(--line);border-radius:2px;padding:3px 10px;font:600 0.8125rem var(--mono);background:var(--surface)}.nav-agent:hover,.nav-agent.on{border-color:var(--fg);color:var(--fg)}
main{max-width:1180px;margin:auto;padding:0 20px}
.hero{padding:36px 0 36px}
.hero-header{margin-bottom:28px}
.hero h1{font-size:clamp(3rem,6.8vw,5.75rem);line-height:.94;letter-spacing:-.055em;margin:0 0 20px;font-weight:600;max-width:14ch}
.hero h1 em{font-style:normal;color:var(--fg);box-shadow:inset 0 -0.11em 0 var(--vermilion-plate);padding-bottom:2px}
body[data-lens=agent] .hero h1 em{color:var(--cobalt);box-shadow:inset 0 -0.11em 0 var(--cobalt)}
.hero-sub{display:grid;grid-template-columns:minmax(0,1.25fr) auto;gap:20px 36px;align-items:end}
.hero p.lead{font-size:1.125rem;max-width:58ch;color:var(--body-ink);margin:0;line-height:1.6}
.hero p.lead strong{color:var(--fg)}
.hero-actions{display:flex;gap:12px;flex-wrap:wrap;align-items:center}.hero-actions a.btn{text-decoration:none}
.hero-index{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:32px;padding-top:18px;border-top:1.5px solid var(--fg)}
.hero-index a{text-decoration:none;display:flex;flex-direction:column;gap:4px;padding:6px 0;transition:color 160ms var(--ease)}
.hero-index a:hover{color:var(--vermilion)}
.hero-index span{font:600 0.8125rem var(--mono);color:var(--vermilion)}
body[data-lens=agent] .hero-index span{color:var(--cobalt)}
.hero-index strong{font:600 1.05rem var(--display);color:var(--fg);letter-spacing:-.02em}
.hero-index small{font:400 0.875rem/1.4 var(--sans);color:var(--mut)}
.archive-drawer{margin-top:28px;border-top:1px solid var(--line);padding-top:8px}
.archive-drawer>details{border-bottom:1px solid var(--line);padding:6px 0}
.archive-drawer>details>summary{font:600 1rem var(--display);color:var(--fg);padding:12px 0}
.archive-drawer-inner{padding:12px 0 24px;display:flex;flex-direction:column;gap:28px}
@media (max-width:820px){.hero-sub{grid-template-columns:1fr}.hero-index{grid-template-columns:1fr 1fr}}
.lens-switch{display:inline-flex;border:1px solid var(--line);border-radius:2px;padding:2px;background:var(--surface);gap:2px}
.lens-switch button{background:transparent!important;color:var(--mut)!important;border:0!important;border-radius:2px!important;padding:5px 12px!important;min-height:32px;font:600 0.8125rem var(--sans)!important;margin:0!important;line-height:1.1;transition:background-color 160ms var(--ease),color 160ms var(--ease)}
.lens-switch button[aria-pressed=true]{background:var(--fg)!important;color:var(--paper)!important}
body[data-lens=agent] .lens-switch button[aria-pressed=true]{background:var(--cobalt)!important;color:#0B0E14!important}
.xray-banner{display:none;align-items:center;justify-content:space-between;gap:8px 14px;flex-wrap:wrap;margin:12px 0 0;padding:8px 12px;border:1px dashed var(--cobalt);border-radius:2px;background:var(--cobalt-wash);font:500 0.8125rem/1.4 var(--mono);color:var(--cobalt)}
.xray-banner a{color:var(--fg);text-decoration:underline;white-space:nowrap}
body[data-lens=agent] .xray-banner,:root[data-lens=agent] .xray-banner{display:flex}
body[data-lens=agent] [data-agent-spec]::before{content:"[ AGENT X-RAY ]  " attr(data-agent-spec);display:block;font:500 var(--text-sm)/1.5 var(--mono);color:var(--cobalt);border:1px dashed var(--cobalt);background:var(--cobalt-wash);padding:7px 12px;border-radius:2px;margin-bottom:18px;letter-spacing:.02em;overflow-wrap:anywhere}
body[data-lens=agent] section.hero[data-agent-spec]::before,body[data-lens=agent] article.essay[data-agent-spec]::before,body[data-lens=agent] .experiment[data-agent-spec]::before{display:none}
.cmd-trigger{background:var(--surface)!important;color:var(--mut)!important;border:1px solid var(--line)!important;border-radius:2px!important;padding:5px 10px!important;font:600 0.8125rem var(--mono)!important;margin:0!important;line-height:1;min-block-size:30px;transition:color 160ms var(--ease),border-color 160ms var(--ease)}
.cmd-trigger:hover{color:var(--fg)!important;border-color:var(--fg)!important}
.research-strip{margin:32px 0 36px;padding-top:24px;border-top:2px solid var(--fg)}
.research-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:4px 12px;margin-bottom:20px}
.research-head h2{font:600 clamp(1.35rem,2.4vw,1.85rem) var(--display);color:var(--fg);margin:0;letter-spacing:-.025em}
.research-spread{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,0.8fr);gap:28px 40px;align-items:start}
.research-list{display:flex;flex-direction:column}
.research-item{padding:18px 0;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:8px}
.research-item:first-child{border-top:0;padding-top:0}
.research-item.featured{border-left:4px solid var(--vermilion-plate);padding-left:18px}
.research-item h3{font-family:var(--display);font-size:1.35rem;line-height:1.18;letter-spacing:-.025em;margin:0;color:var(--fg)}
.research-item h3 a{color:inherit;text-decoration:none}
.research-item h3 a:hover{color:var(--vermilion);text-decoration:underline;text-underline-offset:3px}
.research-item p{margin:0;font-size:0.98rem;line-height:1.58;color:var(--body-ink)}
.research-item p strong{color:var(--fg)}
.r-meta{font:500 0.8125rem var(--mono);color:var(--mut)}
.bet-head-main{display:flex;gap:18px;align-items:flex-start;min-inline-size:0}
.bet-head-plate{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,0.9fr);gap:28px 36px;align-items:center;margin-bottom:28px}
.bet-head-plate .thesis{margin:18px 0 0}
.plate-strip{margin:0 0 24px}
.species-pulse{margin:24px 0 0;padding:14px 18px;border:1px solid var(--line);border-radius:2px;background:var(--surface);display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;font:400 var(--text-sm) var(--sans);color:var(--body-ink)}
.species-pulse strong{color:var(--fg);font-weight:600}.pulse-bar{font-family:var(--mono);letter-spacing:.08em;color:var(--vermilion);font-weight:700}
body[data-lens=agent] .pulse-bar{color:var(--cobalt)}
.species-pulse a{font-weight:600;color:var(--fg);text-decoration:none}.species-pulse a:hover{text-decoration:underline}
.mcp-console{border:1px solid var(--fg);border-radius:2px;background:var(--surface);padding:22px;margin:22px 0 28px}
.mcp-console-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.mcp-console-top strong{font-family:var(--display);font-size:var(--text-body);font-weight:600}
.mcp-console-btns{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:2px;padding:3px;background:var(--plate);gap:3px;margin-bottom:14px}
.mcp-console-btns button{background:transparent!important;color:var(--mut)!important;border:0!important;border-radius:2px!important;padding:8px 13px!important;font:500 var(--text-sm) var(--mono)!important;margin:0!important;min-block-size:36px;transition:background-color 160ms var(--ease),color 160ms var(--ease)}
.mcp-console-btns button:hover{color:var(--fg)!important}
.mcp-console-btns button[aria-pressed=true]{background:var(--fg)!important;color:var(--paper)!important}
body[data-lens=agent] .mcp-console-btns button[aria-pressed=true]{background:var(--cobalt)!important;color:#0B0E14!important}
.mcp-console-badge{font:500 var(--text-sm) var(--mono);color:var(--cobalt)}
.mcp-console-meta{font:400 var(--text-sm) var(--mono);color:var(--mut);margin-bottom:10px}
.mcp-console pre{max-height:280px;margin:0}
dialog.cmd-palette{padding:0;border:1.5px solid var(--fg);border-radius:2px;background:var(--surface);color:var(--fg);width:min(560px,calc(100vw - 32px));max-height:min(78vh,560px);box-shadow:0 24px 64px rgba(0,0,0,.22)}
dialog.cmd-palette:modal{overscroll-behavior:contain}
dialog.cmd-palette::backdrop{background:rgba(22,21,19,.56);backdrop-filter:blur(3px);overflow:hidden;overscroll-behavior:contain}
dialog.cmd-palette[open]{display:flex;flex-direction:column}
.cmd-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line)}
.cmd-head h2{margin:0;font:600 var(--text-sm) var(--sans);color:var(--mut)}
.cmd-head form{margin:0}.cmd-head button{background:transparent!important;color:var(--mut)!important;border:1px solid var(--line)!important;padding:4px 10px!important;font:500 var(--text-sm) var(--sans)!important;margin:0!important;min-block-size:28px}
.cmd-search-wrap{padding:12px 16px;border-bottom:1px solid var(--line)}
.cmd-search-wrap input{width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:2px;background:var(--bg);color:var(--fg);font:400 var(--text-body) var(--sans)}
.cmd-list{overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:4px}
.cmd-item{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;text-align:left;text-decoration:none;padding:10px 12px;border-radius:2px;border:1px solid transparent;background:transparent!important;color:var(--fg)!important;font:500 var(--text-sm) var(--sans);cursor:pointer;margin:0!important;min-block-size:40px;transition:background-color 140ms var(--ease),border-color 140ms var(--ease)}
.cmd-item:hover,.cmd-item:focus-visible{background:var(--plate)!important;border-color:var(--fg)!important;outline:none}
.cmd-item code{font:500 var(--text-sm) var(--mono);color:var(--mut);background:var(--plate);padding:2px 7px;border-radius:2px;white-space:nowrap}
.cmd-item[hidden]{display:none!important}
.sans,.tag,.wt,nav,.btn,button,small{font-family:var(--sans)}code,pre{font-family:var(--mono)}
.ask{margin:36px 0 0;border:1px solid var(--line);border-left:3px solid var(--cobalt);border-radius:2px;padding:22px;background:var(--plate)}
.ask h2{margin:0 0 6px;font-size:var(--text-body);font-weight:700}.ask p{margin:0 0 14px;color:var(--body-ink);max-width:65ch}
.ask form{display:flex;gap:10px;flex-wrap:wrap}
.ask input{flex:1 1 280px;min-width:0;background:var(--surface);color:var(--fg);border:1px solid var(--mut);border-radius:2px;padding:12px 14px;font:400 var(--text-body) var(--sans)}
.btn,button{background:var(--fg);color:var(--paper);border:1px solid var(--fg);border-radius:2px;padding:12px 18px;font-weight:600;font-size:var(--text-sm);cursor:pointer;transition:opacity 160ms var(--ease),background-color 160ms var(--ease),color 160ms var(--ease),border-color 160ms var(--ease)}
.btn:hover,button:hover{background:var(--vermilion);border-color:var(--vermilion);color:#FDFBF7}
.btn.ghost,button.secondary{background:transparent;color:var(--fg);border:1px solid var(--fg)}
.btn.ghost:hover,button.secondary:hover{background:var(--plate);color:var(--fg);border-color:var(--fg)}
body[data-lens=agent] .btn,body[data-lens=agent] button{background:var(--cobalt);border-color:var(--cobalt);color:#0B0E14}
body[data-lens=agent] .btn:hover,body[data-lens=agent] button:hover{opacity:.9}
body[data-lens=agent] .btn.ghost,body[data-lens=agent] button.secondary{background:transparent;color:var(--fg);border-color:var(--line)}
#answer{margin-top:16px;display:none}#answer .hit{border-top:1px solid var(--line);padding:12px 0}#answer small{color:var(--mut);font-size:var(--text-sm)}
.intro{padding:48px 0 8px}.intro h2{font-size:var(--text-heading);letter-spacing:-.03em;line-height:1.1;margin:0 0 14px}
.intro>p{color:var(--body-ink);max-width:65ch;margin:0 0 18px}
.bet{padding:64px 0;border-top:2px solid var(--fg);margin-top:36px}
.num{font:600 var(--text-heading)/1 var(--display);letter-spacing:-.04em}
#differentiation .num,#differentiation h3{color:var(--b1)}#multimodality .num,#multimodality h3{color:var(--b2)}#anticipation .num,#anticipation h3{color:var(--b3)}
.bet h2{font-size:var(--text-heading);margin:0;letter-spacing:-.03em;line-height:1.05}.bet .q{margin:6px 0 0;color:var(--mut);font-size:var(--text-body)}
.thesis{font-size:1.05rem;font-weight:500;line-height:1.65;max-width:62ch;margin:20px 0 28px;color:var(--fg)}
.bet-bands{display:flex;flex-direction:column;gap:36px}
.bet h3{font:600 var(--text-body) var(--display);margin:0 0 16px}
ul{list-style:none;padding:0;margin:0}
.claims-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 32px}
.claims li{padding:14px 0;border-top:1px solid var(--line)}.claims p{margin:4px 0 6px;font-size:var(--text-body);color:var(--body-ink);max-width:65ch}.claims small{color:var(--mut);font-size:var(--text-sm)}
.claims li.synthesis{border-left:3px solid var(--vermilion-plate);padding:14px 16px;background:var(--plate)}
.claim-kind{display:block;font:600 0.8125rem var(--mono);color:var(--mut);margin-bottom:4px}
.claim-kind.syn{color:var(--vermilion)}
.work-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(310px,100%),1fr));gap:16px}
.work li{border:1px solid var(--line);border-radius:2px;padding:18px;background:var(--surface);display:grid;grid-row:span 4;grid-template-rows:auto auto 1fr auto;grid-template-rows:subgrid;gap:8px;min-inline-size:0}
.work li.pending-details{border-style:dashed;opacity:.85}
.work-kicker{display:flex;align-items:center;justify-content:space-between;gap:8px}
.work-meta{font:500 0.8125rem var(--mono);color:var(--mut)}
.work h4,.briefs h4{margin:0;font-size:var(--text-body);font-weight:600;line-height:1.35}.work p,.briefs p{margin:0;font-size:var(--text-body);color:var(--body-ink);line-height:1.55}
.work-foot{display:flex;flex-direction:column;gap:4px;padding-top:10px;border-top:1px solid var(--line)}
.work-foot .prov{font:400 var(--text-sm)/1.45 var(--sans);color:var(--mut)}
.wt{font-size:var(--text-sm);font-weight:600;color:var(--mut)}
.briefs{margin-top:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:16px}.briefs li{padding:14px 0;border-top:1px solid var(--line)}
.work small,.work em{font-size:var(--text-sm);color:var(--mut)}
#mcp{padding:64px 0;border-top:2px solid var(--fg)}
#mcp h2{font-size:var(--text-heading);margin:0 0 12px;letter-spacing:-.03em}
#mcp h3{font-size:var(--text-body);font-weight:600;margin:24px 0 8px}
pre{background:var(--plate);border:1px solid var(--line);border-radius:2px;padding:16px;overflow:auto;font-size:var(--text-sm);line-height:1.6;margin:10px 0;color:var(--fg)}
code{background:var(--plate);padding:2px 6px;border-radius:2px;font-size:.9em}pre code{background:none;padding:0}
.tools{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin:18px 0}
.tools div{border:1px solid var(--line);border-radius:2px;padding:14px 16px;background:var(--surface);font-size:var(--text-sm);color:var(--body-ink)}.tools b{display:block;color:var(--fg);font:600 var(--text-sm) var(--mono);margin-bottom:4px}
.rules{color:var(--body-ink);max-width:65ch}
.spotlight{border:1px solid var(--fg);border-left:4px solid var(--vermilion-plate);border-radius:2px;background:var(--surface);padding:24px;margin:0 0 36px}
.spotlight-mm{border-left-color:var(--cobalt);background:transparent;border:0;padding:0}
.spotlight-lb{border-left-color:var(--sage)}
.spotlight h3{font-family:var(--display);font-size:var(--text-heading)!important;letter-spacing:-.035em!important;line-height:1.1!important;margin:0 0 10px!important;color:var(--fg)!important}
.spotlight p{max-width:60ch;margin:0 0 14px;color:var(--body-ink)}.spotlight .btn{display:inline-block;text-decoration:none;margin:4px 0 0}
.spotlight small{display:block;color:var(--mut);margin-top:14px;font-size:var(--text-sm)}
.spotlight-bar{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:18px}
.spotlight-bar p{margin:0;color:var(--body-ink)}
.seg-tabs{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:2px;padding:3px;background:var(--plate);gap:3px}
.seg-tabs button{background:transparent!important;color:var(--mut)!important;border:0!important;border-radius:2px!important;padding:7px 13px!important;font:600 var(--text-sm) var(--sans)!important;margin:0!important;min-block-size:34px;transition:background-color 160ms var(--ease),color 160ms var(--ease)}
.seg-tabs button:hover{color:var(--fg)!important}
.seg-tabs button[aria-pressed=true]{background:var(--fg)!important;color:var(--paper)!important}
body[data-lens=agent] .seg-tabs button[aria-pressed=true]{background:var(--cobalt)!important;color:#0B0E14!important}
.flair-panel[hidden],.lb-panel[hidden]{display:none!important}
.flair-compare{display:grid;grid-template-columns:1fr 1.15fr;border:1px solid var(--line);border-radius:2px;overflow:hidden;background:var(--surface)}
.flair-col{padding:20px 22px;display:flex;flex-direction:column;gap:10px;min-width:0}
.flair-before{background:var(--plate)}
.flair-after{background:var(--surface);border-left:3px solid var(--vermilion-plate)}
.flair-col-label{font:600 0.8125rem var(--mono);color:var(--mut)}
.flair-col h4{margin:0;font-size:var(--text-body);font-weight:600;line-height:1.35;color:var(--fg)}
.flair-col p{margin:0;font-size:var(--text-body);line-height:1.6;max-width:none;color:var(--body-ink)}
.flair-before .flair-excerpt{color:var(--body-ink);white-space:pre-line}
.flair-after mark{background:var(--vermilion-wash);color:var(--fg);padding:0 3px;border-bottom:1.5px solid var(--vermilion-plate)}
.flair-facts{font-size:var(--text-sm)!important;color:var(--mut);padding-top:10px;border-top:1px solid var(--line)}
.flair-facts strong{color:var(--fg);font-weight:600}
.flair-col small{margin-top:auto;color:var(--mut);font-size:var(--text-sm)}
.spotlight-foot{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:20px}
.spotlight-foot small{margin-top:0}
summary{cursor:pointer;font:600 var(--text-sm) var(--sans);padding:14px 0;color:var(--mut)}
.system{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin:28px 0 40px}.system a{padding:18px 0;border-top:1.5px solid var(--fg);text-decoration:none;transition:border-color 160ms var(--ease)}.system a:hover{border-top-color:var(--vermilion)}.system b{display:block;font-family:var(--display);font-size:var(--text-body);font-weight:600;margin-bottom:4px}.system small{color:var(--mut);font-size:var(--text-sm)}
.experiment{--tone:var(--b1);padding:28px 0 70px}.experiment[data-experiment=leaderbored]{--tone:var(--b3)}.experiment[data-experiment=field-lab]{--tone:var(--b2)}
.fieldlab-grid{display:grid;grid-template-columns:1fr;gap:20px;margin:22px 0}.fieldlab-pitch h3{margin:6px 0 10px}
.glassbox{margin:28px 0 16px}.gb-rail{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:0 0 16px}
.gb-node{text-align:left;background:var(--surface)!important;color:var(--fg)!important;border:1px solid var(--line)!important;border-radius:2px;padding:14px;margin:0!important;cursor:pointer;transition:border-color .15s}
.gb-node:hover{border-color:var(--fg)!important}.gb-node[aria-selected=true]{border-color:var(--fg)!important;background:var(--surface)!important;box-shadow:inset 0 -3px 0 var(--vermilion-plate)}
body[data-lens=agent] .gb-node[aria-selected=true]{box-shadow:inset 0 -3px 0 var(--cobalt)}
.gb-node .gb-step{display:block;font:600 var(--text-sm) var(--mono);color:var(--tone);margin-bottom:4px}
.gb-node strong{display:block;font:600 var(--text-body) var(--display);letter-spacing:-.02em;margin-bottom:2px}
.gb-node span.gb-sub{display:block;font:400 var(--text-sm)/1.35 var(--sans);color:var(--mut)}
.gb-panel{border:1px solid var(--fg);background:var(--surface);border-radius:2px;padding:24px}.gb-panel[hidden]{display:none!important}
.gb-meta{display:flex;flex-wrap:wrap;gap:8px 18px;margin:14px 0;padding-top:12px;border-top:1px solid var(--line)}.gb-meta span{font:500 var(--text-sm) var(--mono);color:var(--mut)}
.verdict-video{margin:18px 0;padding:0}
.yt-facade{position:relative;aspect-ratio:16/9;width:100%;overflow:hidden;border:1px solid var(--fg);border-radius:2px;background:#161513}
.yt-facade img{display:block;width:100%;height:100%;object-fit:cover}
.yt-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:10px;padding:12px 22px;border:1.5px solid #FDFBF7;border-radius:2px;background:#161513;color:#F5F0E6;font:600 var(--text-sm) var(--mono);letter-spacing:.02em;cursor:pointer;box-shadow:0 12px 32px rgba(22,21,19,.35);transition:transform .15s ease,background .15s ease,color .15s ease}
.yt-play:hover,.yt-play:focus-visible{transform:translate(-50%,-50%) scale(1.03);background:var(--vermilion-plate);color:#FDFBF7;border-color:var(--vermilion-plate)}
.yt-frame{display:block;width:100%;height:100%;border:0}
.verdict-video figcaption{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 16px;margin-top:10px;font:500 var(--text-sm) var(--mono);color:var(--mut)}
.creative-card{margin:0}.creative-card img,.creative-card video{width:100%;height:auto;border-radius:2px;display:block;margin-bottom:14px;border:1px solid var(--line)}.creative-card figcaption{font-size:var(--text-sm);line-height:1.5;color:var(--body-ink)}
.gb-sub-block{padding-top:14px;border-top:1px solid var(--line)}
.gb-sub-block strong{display:block;font-family:var(--display);font-size:var(--text-body);font-weight:600;margin-bottom:6px}
.rubric-row{display:grid;grid-template-columns:180px 1fr 54px;gap:12px;align-items:center;padding:8px 0;border-top:1px solid var(--line);font:400 var(--text-sm) var(--sans)}
.rubric-meter{width:100%;height:10px;accent-color:var(--cobalt)}.cap-track{display:grid;grid-template-columns:10fr 85fr 5fr;gap:3px;height:14px;margin:14px 0 8px}
.cap-seg{border-radius:2px}.cap-seg.day{background:var(--cobalt)}.cap-seg.run{background:var(--line)}.cap-seg.stop{background:var(--vermilion-plate);border:1px solid var(--fg)}
.gb-cols{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:16px}
.swarm-arena,.live-tracker{margin:34px 0 24px}
.swarm-controls,.tracker-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.swarm-steps{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:2px;padding:3px;background:var(--plate);gap:3px;margin:16px 0 14px}
.swarm-step-btn{background:transparent!important;color:var(--mut)!important;border:0!important;border-radius:2px!important;padding:8px 14px!important;min-block-size:36px;font:600 var(--text-sm) var(--sans)!important;cursor:pointer;margin:0!important;transition:color 160ms var(--ease),background-color 160ms var(--ease)}
.swarm-step-btn:hover{color:var(--fg)!important}
.swarm-step-btn[aria-pressed=true]{background:var(--fg)!important;color:var(--paper)!important}
body[data-lens=agent] .swarm-step-btn[aria-pressed=true]{background:var(--cobalt)!important;color:#0B0E14!important}
.swarm-step-btn .sym{color:var(--tone);margin-right:4px}.swarm-step-btn[aria-pressed=true] .sym{color:inherit}
.swarm-stage{border:1px solid var(--fg)!important;background:var(--surface)!important}
.ascii-theatre{position:relative;overflow:hidden;border:1px solid var(--line);border-radius:2px;background:var(--plate);margin-bottom:20px;padding:18px 20px 12px}
.ascii-whispers{display:none}
.ascii-grid{position:relative;z-index:1;margin:0;padding:0;background:transparent!important;border:none!important;font:500 12.5px/1.28 var(--mono);color:var(--cobalt);letter-spacing:.04em;overflow-x:auto;white-space:pre}
.ascii-hud{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:12px;padding-top:10px;border-top:1px dashed var(--line);font:500 var(--text-sm) var(--mono);color:var(--mut)}
.swarm-pane[hidden]{display:none!important}
.swarm-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-bottom:14px;margin-bottom:16px;border-bottom:1px solid var(--line);font:600 var(--text-sm) var(--mono)}
.swarm-badge{color:var(--fg);letter-spacing:.04em}.swarm-clock{color:var(--mut)}
.token-stream{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 16px}
.tok{display:inline-flex;align-items:center;font:500 var(--text-sm) var(--mono);padding:6px 10px;border:1px solid var(--line);border-radius:2px;background:var(--plate);color:var(--fg)}
.tok-arrow{border:none;background:transparent;color:var(--tone);font-weight:700;padding:0 4px}
.tok-out{background:var(--vermilion-wash);border-color:var(--vermilion-plate);font-weight:700}
.swarm-lanes{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:8px 0}
.swarm-lane{border:1px solid var(--line);border-radius:2px;padding:14px;background:var(--plate);display:flex;flex-direction:column;gap:6px}
.lane-id{font:700 var(--text-sm) var(--display);color:var(--fg);margin-bottom:4px}
.swarm-lane code{display:block;font:400 var(--text-sm)/1.45 var(--mono);background:var(--surface);border:1px solid var(--line);padding:4px 8px;border-radius:2px}
.swarm-debate{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.swarm-debate li{display:grid;grid-template-columns:150px 1fr auto;gap:12px;align-items:baseline;padding:12px 14px;border:1px solid var(--line);border-radius:2px;background:var(--plate);font-size:var(--text-sm)}
.swarm-debate li.judge-line{border-color:var(--fg);background:var(--surface);box-shadow:inset 4px 0 0 var(--vermilion-plate)}
.deb-who{font:700 var(--text-sm) var(--mono);color:var(--fg)}.deb-say{color:var(--fg);line-height:1.45}
.deb-delta{font:600 var(--text-sm) var(--mono);white-space:nowrap}
.deb-delta.pos{color:var(--sage)}
.deb-delta.warn{color:var(--amber)}
.deb-delta.win{color:#FDFBF7;background:var(--vermilion-plate);padding:2px 8px;border-radius:2px}
.logit-board{display:flex;flex-direction:column;gap:10px;margin:8px 0 16px}
.logit-row{display:grid;grid-template-columns:180px 1fr 64px 96px;gap:12px;align-items:center;padding:10px 12px;border:1px solid var(--line);border-radius:2px;background:var(--plate);font:400 var(--text-sm) var(--mono)}
.logit-row.is-winner{border-color:var(--fg);background:var(--surface);box-shadow:inset 4px 0 0 var(--vermilion-plate)}
.logit-team{font-weight:700;color:var(--fg)}.logit-score{text-align:right;font-weight:700}
.logit-tag{font-size:var(--text-sm);text-align:right;color:var(--mut)}
.logit-row.is-winner .logit-tag{color:var(--vermilion);font-weight:700}
.handoff-strip{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font:600 var(--text-sm) var(--mono);padding:10px 14px;border-radius:2px;background:var(--fg);color:var(--paper)}
body[data-lens=agent] .handoff-strip{background:var(--plate);color:var(--fg);border:1px solid var(--line)}
.handoff-strip span[aria-hidden=true]{color:var(--vermilion-plate)}
.stage-pill{display:inline-flex;align-items:center;gap:8px;font:600 var(--text-sm) var(--mono);color:var(--fg)}
.sync-badge{display:inline-flex;align-items:center;gap:4px;font:500 var(--text-sm) var(--mono);color:var(--mut);padding:4px 10px;border:1px solid var(--line);border-radius:2px;background:var(--plate)}
.sync-badge.sync-stale{color:var(--amber);border-color:var(--amber);background:var(--plate)}
.pulse-dot{width:8px;height:8px;border-radius:1px;background:var(--sage);display:inline-block}
.stage-live .pulse-dot{background:var(--sage)}
.tracker-card{border:1px solid var(--fg)!important;background:var(--surface)!important}
.tracker-summary{display:grid;grid-template-columns:1.35fr 1fr;gap:20px;align-items:center;padding-bottom:18px;border-bottom:1px solid var(--line)}
.spend-box{background:var(--plate);border:1px solid var(--line);border-radius:2px;padding:14px;display:flex;flex-direction:column;gap:8px}
.spend-nums strong{font:700 var(--text-heading) var(--display);letter-spacing:-.03em}
.table-wrap{overflow-x:auto;margin:18px 0;width:100%}
.tracker-table{width:100%;border-collapse:collapse;font:400 var(--text-sm) var(--sans)}
.tracker-table caption{text-align:left;font:500 var(--text-sm) var(--sans);color:var(--mut);margin-bottom:10px}
.tracker-table th,.tracker-table td{padding:10px 12px;border-bottom:1px solid var(--line);text-align:left;font-variant-numeric:tabular-nums}
.tracker-table thead th{font:600 var(--text-sm) var(--mono);color:var(--mut);background:var(--plate)}
.tracker-table tbody th{font-weight:600;color:var(--fg)}
.bayes-banner{padding:14px 16px;border-radius:2px;background:var(--plate);border-left:4px solid var(--vermilion-plate);margin-top:8px}
.bayes-banner p{margin:4px 0 6px;font-weight:600}
.next-roadmap{margin-top:22px}.next-roadmap h3{margin:0 0 12px}
.next-chain{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.next-chain li{border:1px solid var(--line);border-radius:2px;padding:14px;background:var(--surface);display:flex;flex-direction:column;gap:6px}
.next-step{font:600 var(--text-sm) var(--mono);color:var(--tone)}
.next-chain strong{font:600 var(--text-body) var(--display);color:var(--fg)}
.next-chain p{margin:0}
.work-cta{border-top:2px solid var(--fg);padding:56px 0 40px;margin-top:36px}
.work-cta .surface{border:1px solid var(--fg);background:var(--surface);border-radius:2px;padding:30px;display:grid;grid-template-columns:1.4fr auto;gap:24px;align-items:center}
.work-cta h2{font-size:var(--text-heading);letter-spacing:-.03em;margin:0 0 10px;line-height:1.08}
.work-cta p{margin:0;color:var(--body-ink);max-width:58ch}.work-cta .actions{display:flex;gap:10px;flex-wrap:wrap}.work-cta a.btn{text-decoration:none}
.crumb{font:500 var(--text-sm) var(--mono);display:flex;gap:10px;color:var(--mut);margin-bottom:24px;flex-wrap:wrap}.crumb a{text-decoration:none}.eyebrow{font:600 var(--text-sm) var(--mono);color:var(--tone);margin-bottom:12px}
.experiment h1{font-size:clamp(2.5rem,6vw,4.6rem);line-height:1.02;letter-spacing:-.04em;max-width:16ch;margin:8px 0 20px}.experiment .deck{color:var(--body-ink);font-size:1.0625rem;max-width:56ch}
.experiment .context{max-width:65ch;border-left:3px solid var(--tone);padding:0 0 0 20px;margin:20px 0 32px;font-size:var(--text-body)}.context small{display:block;color:var(--mut);font-size:var(--text-sm)}
.experiment h2{font-size:var(--text-heading);line-height:1.12;letter-spacing:-.025em;margin:0 0 14px}.experiment h3{font-size:var(--text-body);font-weight:600;line-height:1.3;margin:0 0 14px}.experiment section{scroll-margin-top:130px;margin-top:48px}
.experiment .section-top{display:flex;justify-content:space-between;align-items:baseline;gap:20px;flex-wrap:wrap}.section-top p{color:var(--body-ink);max-width:55ch}.experiment .section-no{font:600 var(--text-sm) var(--mono);color:var(--tone)}
.experiment .surface{border:1px solid var(--line);background:var(--surface);border-radius:2px;padding:24px;min-width:0}
.experiment .split{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:22px 0}.experiment .source-copy{white-space:pre-line;color:var(--body-ink);font-size:var(--text-body)}.experiment .reframed{font-size:var(--text-body);line-height:1.75}.experiment mark{background:var(--vermilion-wash);color:var(--fg);border-bottom:1.5px solid var(--vermilion-plate)}
.experiment .quiet{font:400 var(--text-sm)/1.6 var(--sans);color:var(--mut)}.experiment .fine{font:400 var(--text-sm)/1.6 var(--sans);color:var(--mut)}.experiment .muted{color:var(--mut)}
.experiment .picker{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:2px;padding:3px;background:var(--plate);gap:3px;margin:20px 0}.experiment .picker button{background:transparent;border:0;color:var(--mut);padding:8px 13px;border-radius:2px;font-size:var(--text-sm);margin:0}.experiment .picker button[aria-pressed=true]{background:var(--fg);color:var(--paper)}
.experiment .picker a{display:block;text-decoration:none;border:0;color:var(--mut);padding:8px 13px;border-radius:2px;font:600 var(--text-sm) var(--sans)}.experiment .picker a:hover{color:var(--fg)}.experiment .picker a[aria-current=true]{background:var(--fg);color:var(--paper)}
body[data-lens=agent] .experiment .picker a[aria-current=true],body[data-lens=agent] .experiment .picker button[aria-pressed=true]{background:var(--cobalt);color:#0B0E14}
.tag{font:600 0.8125rem var(--mono);color:var(--mut)}
.experiment label.field{display:block;font:600 var(--text-sm) var(--sans);margin:18px 0 8px}.experiment input:not([type=checkbox]),.experiment textarea,.experiment select{width:100%;background:var(--surface);border:1px solid var(--mut);color:var(--fg);padding:13px 14px;border-radius:2px;font:400 var(--text-body) var(--sans);min-width:0}.experiment textarea{min-height:150px;resize:vertical}
.experiment button{margin:10px 0}button:disabled{opacity:.45;cursor:not-allowed}
.experiment .actions{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.experiment .actions a.btn{display:inline-block;text-decoration:none;margin:10px 0}.experiment .notice{font:400 var(--text-sm)/1.65 var(--sans);padding:14px 18px;border:1px solid var(--line);border-left:3px solid var(--tone);border-radius:2px;margin:18px 0;overflow-wrap:anywhere;background:var(--plate)}.experiment .notice.error{border-left-color:var(--vermilion-plate)}
.experiment .facts{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:16px;padding-top:12px;border-top:1px solid var(--line)}.experiment .facts span{font:500 var(--text-sm) var(--mono);color:var(--mut)}
.experiment .reasons{counter-reset:reason}.experiment .reasons li{padding:12px 0;border-top:1px solid var(--line);font-size:var(--text-body)}.experiment .reasons b{font-weight:600;color:var(--tone)}
.experiment .split>article:first-child{background:var(--plate)}.experiment .split>article:nth-child(2){border-color:var(--fg);border-left:4px solid var(--vermilion-plate);background:var(--surface)}
.experiment .method{max-width:65ch}.experiment .method p{color:var(--body-ink);font-size:var(--text-body)}.experiment .next{margin-top:60px;border-top:1px solid var(--line);padding:28px 0;display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}.experiment .next a{font-size:var(--text-body);font-weight:600}
.experiment .theme{border-top:1px solid var(--line);padding:18px 0}.experiment .theme strong{display:block;font-size:var(--text-body)}.experiment .theme p{margin:6px 0;color:var(--body-ink);font:400 var(--text-sm)/1.6 var(--sans)}.experiment .price{font-size:var(--text-heading);line-height:1.1;letter-spacing:-.03em}.experiment .price small{font:400 var(--text-sm) var(--sans);letter-spacing:0;color:var(--mut)}.experiment .check{display:flex;gap:12px;font:400 var(--text-sm)/1.6 var(--sans);margin:20px 0}.experiment .check input{width:20px;height:20px;flex:0 0 20px;accent-color:var(--vermilion-plate)}
.experiment .gates li{padding:15px 0;border-top:1px solid var(--line);font:400 var(--text-sm)/1.6 var(--sans)}.experiment .gates b{display:block}.experiment [hidden]{display:none!important}.experiment .agent-box{margin-top:35px}
.copy{margin-left:8px;padding:6px 12px;font-size:var(--text-sm)}
@media (max-width:820px){.research-spread,.bet-head-plate,.flair-compare{grid-template-columns:1fr;gap:20px}.flair-compare{gap:0}.flair-after{border-left:0;border-top:3px solid var(--vermilion-plate)}.gb-rail{grid-template-columns:1fr 1fr}.gb-cols,.work-cta .surface,.swarm-lanes,.tracker-summary,.next-chain,.claims-grid{grid-template-columns:1fr}.rubric-row{grid-template-columns:1fr 1fr 48px}.swarm-debate li,.logit-row{grid-template-columns:1fr;gap:6px}.bet{padding:44px 0;margin-top:24px}.thesis{margin:16px 0 22px}.spotlight{padding:18px;margin-bottom:24px}.spotlight-mm{padding:0}.flair-col,.mcp-console{padding:16px}.hero{padding-top:24px}.hero-sub{flex-direction:column;align-items:flex-start}.cmd-trigger{display:none}.system{grid-template-columns:1fr;gap:0}.experiment .split{grid-template-columns:1fr}.experiment .surface{padding:20px}.experiment{padding-top:20px}}
@media (max-width:640px){html{scroll-padding-top:96px}nav{padding:6px 16px;gap:4px 12px}nav b{width:auto}.bet-nav{order:3;width:100%;justify-content:flex-start;gap:20px;font-size:0.875rem;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;border-top:1px solid var(--line);padding-top:2px}.bet-nav::-webkit-scrollbar{display:none}.nav-agent{font-size:0.875rem}.hero{padding-top:18px}.experiment .crumb{margin-bottom:14px}}
footer{border-top:2px solid var(--fg);padding:44px 20px 80px;max-width:1180px;margin:auto;color:var(--mut);font-size:var(--text-sm)}
footer h3{font:600 var(--text-sm) var(--display);color:var(--fg);margin:18px 0 8px}footer li{margin:4px 0}
@media (pointer:coarse){nav a{min-block-size:38px}.lens-switch button{min-block-size:38px}.seg-tabs button,.mcp-console-btns button,.swarm-step-btn,.js-ruler-notch,.js-screening-pin{min-block-size:44px}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
</style></head>
<body>
<a class="sk" href="#main">Skip to content</a>
<header class="top"><nav aria-label="Primary"><b><a href="/"${!view ? ' aria-current="page"' : ""}>Jack Smyth</a></b>
<div class="bet-nav"><a href="/#differentiation">The Essay</a><a href="/research"${view?.path === "/research" ? ' aria-current="page" class="on"' : ""}>Studies</a><a href="/experiments/field-lab"${view?.path === "/experiments/field-lab" ? ' aria-current="page" class="on"' : ""}>Living Lab</a></div>
<button type="button" class="cmd-trigger" id="cmd-open" aria-label="⌘K Open command palette">⌘K</button>
<a class="nav-agent" href="/#mcp">Bring a question</a></nav></header>
<main id="main" tabindex="-1">
<div class="xray-banner" aria-hidden="true"><span>[ AGENT X-RAY ]  ${esc(view?.agentSpec || "Single-reality surface · JSON-LD: Person + Dataset · 8 Read-Only MCP Tools · /design.md")}</span><a href="${esc(view?.agentHref || "/llms.txt")}">${esc(view?.agentLinkLabel || "Inspect /llms.txt ↗")}</a></div>
${view ? view.body : `
<section class="hero" data-agent-spec="ENTITY: schema.org/Person + Dataset · DISCOVERY: /llms.txt · /design.md · /.well-known/agent-card.json · /mcp">
  <div class="hero-frontispiece">
    <div class="hero-head">
      <h1>How machines see <em>brands</em>.</h1>
      <p class="lead">In 1972, John Berger asked us to look again at the images around us—and at how the frame around an image quietly changes what we value. Today, when someone asks a machine to help them find something they want, what does it actually see in the brands we have built? What gets lost along the way—and what might become visible for the first time?</p>
    </div>
    <figure class="js-plate hero-plate">
      <div class="js-plate-frame">
        <img src="/plates/the-stack.jpg" alt="Halftone frontispiece: layered everyday objects compressed into one silhouette with a single Signal-Vermilion cut refusing to register." width="1080" height="810" fetchpriority="high" decoding="async">
      </div>
      <figcaption>Before writing a word, I asked a model how it sees. Together we made four halftone plates—visual metaphors for four ways meaning shifts, not literal diagrams of what happens inside a model.</figcaption>
    </figure>
    <div class="hero-meta">
      <div class="hero-actions">
        <a class="btn ghost" href="/#differentiation">Read the essay ↓</a>
      </div>
      <p class="hero-byline">By Jack Smyth, Country Lead: Australia at <a href="https://thebrandtechgroup.com" rel="noopener">The Brandtech Group</a>. Most of the empirical studies below are enabled by Brandtech’s Share of Model platform, alongside small experiments I build to test what I’m still trying to understand.</p>
    </div>
  </div>
  <div class="hero-index" role="navigation" aria-label="Four transformations of meaning">
    <a href="/#differentiation"><span>I · THE STACK</span><strong>Compression</strong><small>What survives?</small></a>
    <a href="/#research"><span>II · THE MASK</span><strong>Selection</strong><small>What enters consideration?</small></a>
    <a href="/#multimodality"><span>III · THE STRIP</span><strong>Expansion</strong><small>What else becomes visible?</small></a>
    <a href="/#anticipation"><span>IV · THE FAN</span><strong>Translation</strong><small>How does desire become choice?</small></a>
  </div>
</section>

<section class="chapter" id="differentiation" data-bet="differentiation" data-agent-spec='MCP: get_positions({ bet: "differentiation" }) · BUILD: /experiments/facts-with-flair'>
  <div class="chapter-kicker">
    <div>
      <span class="chapter-num">I · THE STACK · COMPRESSION</span>
      <h2 class="chapter-title">What survives when a machine summarises you?</h2>
    </div>
  </div>
  <div class="essay-rhythm">
    <p>A quiet worry has started doing the rounds in marketing teams: if everyone rewrites their site for AI, do we sand our categories into grey sameness? Before worrying about what marketers might do over the next five years, I wanted to see what models are already doing to brand language today.</p>
    <p>Across 33 brand websites and 1,369 live answers from ChatGPT, Claude, Gemini, and Perplexity, <strong>72% of identified distinctive website vocabulary was absent in sampled responses</strong>, and in <strong>66%</strong> of direct competitor pairs a model’s summary sat closer in wording to a rival than to the brand’s own site. Yet functional software cut the opposite way: Design Tools (Canva, Figma, Affinity) showed <strong>50% lower lexical overlap</strong> in AI answers than on their own homepages—anchoring each product to its concrete job rather than interchangeable mission copy.</p>
    <p class="essay-bridge">Lexical absence is not proof of semantic loss—a model can explain what makes a brand useful in completely different words. Still, it leaves an uncomfortable question: how much of what we call brand voice actually travels, and how much only mattered inside the building?</p>
    <details class="method-note">
      <summary>Method &amp; sample note (n = 1,369 responses · 33 brands · 44 rival pairs)</summary>
      <p>Responses were collected via generic public category prompts in Brandtech’s Share of Model platform (Aug–Dec 2026) across ChatGPT, Claude, Gemini, and Perplexity. Every brand name, sub-brand alias, and domain was masked before scoring, rival co-mentions were excluded, and passages were length-matched across a 200× bootstrap. UK Baby Care also showed 28% lower overlap on functional cues, while regulated utilities (UK Breakdown Cover) were already near-indistinguishable on their own sites. Full protocol and limitations: <a href="/ai-smoothing">The AI Smoothing Test</a> · <a href="/research#compression">Research Catalogue</a>.</p>
    </details>
  </div>
  <div class="js-scrubber spotlight" aria-label="Illustrative compression sketch">
    <div class="js-scrubber-grid">
      <figure class="js-plate">
        <div class="js-scrubber-stage">
          <img data-scrubber-plate-bottom src="/plates/the-stack-unstacked.jpg" alt="Distinct halftone everyday objects spaced cleanly apart across uncoated warm paper before compression." width="1080" height="810" loading="lazy" decoding="async">
          <img class="js-scrubber-plate-top" data-scrubber-plate-top src="/plates/the-stack.jpg" alt="Layered halftone everyday objects stacked into one muddy grey silhouette with a single razor-cut Signal-Vermilion bottle refusing to register." width="1080" height="810" loading="lazy" decoding="async">
        </div>
        <figcaption><span><strong>Plate I · The Stack</strong> — Layered everyday objects blur toward one silhouette; only a distinct vermilion cut refuses to register.</span><span>Unstacked ↔ Stacked</span></figcaption>
      </figure>
      <div class="js-scrubber-copy">
        <div class="js-scrubber-head">
          <h3>Watch distinctive detail give way to category shorthand.</h3>
        </div>
        <p class="illustrative-note"><strong>Illustrative toy, not a live model:</strong> the study found 72% lexical absence across sampled answers; dragging below simply demonstrates how specific wine copy flattens into category shorthand.</p>
        <span class="js-scrubber-metric" data-scrubber-metric aria-live="polite">Illustrative slider: 72% · 4 of 5 distinctive phrases flattened</span>
        <div class="js-scrubber-readout" data-scrubber-readout aria-live="polite">
          <span class="tok-smoothed">Quality</span> <span class="tok-smoothed">red wine</span> <span class="tok-smoothed">crafted with care</span> <span class="tok-smoothed">with a smooth, balanced finish</span> <span class="tok-distinct">bottled unfined by three sisters in Marananga.</span>
        </div>
        <div class="js-scrubber-control">
          <label class="js-scrubber-hint" for="smoothing-scrubber">Drag the vermilion pin to test compression (0% original → 100% shorthand)</label>
          <input id="smoothing-scrubber" class="js-scrubber-range" type="range" min="0" max="100" value="72" step="1" data-scrubber-range>
          <div class="js-scrubber-labels"><span>0% · Original copy</span><span>72% · Study benchmark</span><span>100% · Shorthand</span></div>
        </div>
        <div class="spotlight-foot">
          <a class="btn" href="/ai-smoothing">Read The AI Smoothing Test →</a>
          <a class="inline-link" href="/experiments/facts-with-flair">Try Facts with Flair →</a>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="chapter" id="research" data-agent-spec="LATEST RESEARCH: /research (.md) · /content-or-creator (.md) · /ai-smoothing (.md) · /back-2-brand (.md)">
  <div class="chapter-kicker">
    <div>
      <span class="chapter-num">II · THE MASK · SELECTION</span>
      <h2 class="chapter-title">What matters enough to enter consideration?</h2>
    </div>
  </div>
  <div class="essay-rhythm">
    <p>When a model narrows a category to two or three options, it rarely takes a brand’s own word for it. In our recent Australian audit of <strong>767 YouTube videos</strong> across 7 brands and 6 categories, independent creators accounted for <strong>96.1%</strong> of the 412 videos cited by AI (396 videos), while official brand channels accounted for just <strong>1.9%</strong> (8 videos). Independent creators also publish far more videos than brand channels—a real supply-side confound—yet the practical reality for a marketer is blunt: if your case only lives on your own website, you are hoping a machine trusts your brochure over an independent witness.</p>
    <p>In a separate Australian creator-graph study (<strong>2,409</strong> AI-cited videos across 38 anonymised brands), we held the creator constant across <strong>28 matched observational pairs</strong>: <strong>direct-answer structure</strong> won <strong>82%</strong> of pairs, while <strong>production polish and audio-visual clarity</strong> sat at a <strong>50%</strong> pair win rate on its own rubric (78.8% vs. 77.8%). And being mentioned in the background is no guarantee of making the cut: in a dated 2025 Share of Model airline sample I showed at BRXND LA, Delta Airlines appeared in <strong>91%</strong> of responses yet averaged <strong>rank 7</strong>—effectively invisible whenever a buyer only sees two or three options.</p>
    <p class="essay-bridge">So far, machine mediation looks mostly like a filter—compressing language and tightening shortlists. What changed my mind was testing what happens when a model stops reading text and starts listening to—and watching—video.</p>
    <details class="method-note">
      <summary>Method, secondary measures &amp; caveats (767-video audit · 2,409 creator graph · Meta Muse)</summary>
      <p><strong>Two separate Australian YouTube datasets (Dec 2026):</strong> (1) The channel-share audit covers 767 Australian YouTube videos across 7 brands and 6 categories (412 AI-cited, 355 uncited; independent creators 396/412 = 96.1%, official brand channels 8/412 = 1.9%). <em>Supply-side confound:</em> independent creators publish far more total YouTube videos than official brand channels, so citation share reflects both supply volume and selection. (2) The separate Australian creator-graph study covers 2,409 AI-cited independent-creator YouTube videos across 38 anonymised brands and 6 verticals, 744 resolved 4-platform entities (779 with ad-library checks), 403 live-verified IG/TikTok profiles, and 113 paired videos scored natively via <code>gemini-decision-1</code> (28 complete within-creator observational pairs: direct-answer structure 51.9% vs. 26.2%, 82.1% pair win rate; production polish &amp; audio-visual clarity 78.8% vs. 77.8%, 50.0% win rate on its own rubric; perceived authenticity 51.1% vs. 54.3%, no lift). Raw YouTube subscriber count showed no positive lift (0.84× odds), whereas multi-platform presence showed 2.3× odds. In observational commercial-creator checks, commercial signals appeared in 26.5% of cited vs. 10.7% of uncited independent creator videos (3.0× odds ratio, n = 676), and creators running Meta Partnership Ads showed 2.9× higher YouTube citation odds controlling for subscribers and platform count (n = 779 entities)—an observational association, not proof that models access or reward ads. Separately, across 245 Australian Meta Muse runs, 94.6% of sampled unbranded grocery journeys routed to supermarkets; across 86 repeat runs, retailer routing held steady (79% overlap) while #1 brand agreement was low (Cohen’s κ = 0.24). Full methods, nulls, and counterarguments: <a href="/research#selection">Research Catalogue</a>.</p>
    </details>
  </div>
  <div class="chapter-spread is-reversed">
    <div class="toc-research studies-anchor" id="studies">
      <div class="studies-subhead">Underlying empirical studies · Dec 2026</div>
      <article class="toc-row">
        <span class="toc-stat">82%</span>
        <div>
          <h3><a href="/content-or-creator">Content or creator?</a></h3>
          <p>Direct-answer structure won <strong>82%</strong> of matched within-creator video pairs (production polish sat at <strong>50%</strong> on its own rubric); multi-platform presence showed <strong>2.3×</strong> odds; Meta Partnership Ads association (<strong>2.9×</strong> entity odds ratio) is observational, not causal.</p>
          <span class="r-meta">2,409 AU videos · 403 social profiles · 113 Gemini Decision scores</span>
        </div>
      </article>
      <article class="toc-row">
        <span class="toc-stat">72%</span>
        <div>
          <h3><a href="/ai-smoothing">The AI Smoothing Test</a></h3>
          <p><strong>72%</strong> of identified distinctive website vocabulary was absent in sampled LLM responses—yet functional Design Tools showed <strong>50%</strong> lower lexical overlap around concrete buying jobs.</p>
          <span class="r-meta">1,369 live AI answers · 10 categories · 44 rival pairs</span>
        </div>
      </article>
      <article class="toc-row">
        <span class="toc-stat">94.6%</span>
        <div>
          <h3><a href="/back-2-brand">B2A is really Back 2 Brand</a></h3>
          <p><strong>94.6%</strong> of sampled unbranded Australian grocery journeys routed to supermarkets; independent creators held <strong>96.1%</strong> of sampled YouTube citations.</p>
          <span class="r-meta">767 YouTube videos · 245 Australian Meta Muse journeys</span>
        </div>
      </article>
      <div class="studies-foot">
        <a href="/research">Browse all research in the Research Catalogue (evidence, nulls &amp; counterarguments) →</a>
      </div>
    </div>
    <figure class="js-plate" data-motion-plate>
      <div class="js-plate-frame">
        <img src="/plates/the-mask.jpg" data-static-src="/plates/the-mask.jpg" data-animated-src="/plates/the-mask-animated.webp" alt="Heavy charcoal-black masking-tape crop overlay obscuring a crowded halftone contact sheet except for one razor-cut vermilion aperture revealing two sharp fragments." width="1080" height="810" loading="lazy" decoding="async">
      </div>
      <figcaption><span><strong>Plate II · The Mask</strong> — Only two or three fragments survive inside the aperture.</span><button type="button" class="plate-motion-btn" data-plate-motion aria-pressed="false">Pause motion</button></figcaption>
    </figure>
  </div>
</section>

<section class="chapter" id="multimodality" data-bet="multimodality" data-agent-spec='MCP: get_positions({ bet: "multimodality" }) · LAB: /experiments/field-lab/mcp'>
  <div class="chapter-kicker">
    <div>
      <span class="chapter-num">III · THE STRIP · EXPANSION</span>
      <h2 class="chapter-title">What else becomes visible when machines watch and listen?</h2>
    </div>
  </div>
  <div class="essay-rhythm">
    <p>To test what actually drives AI retrieval inside video—not just what a model is capable of seeing in a demo—we split spoken audio from visual keyframes across <strong>16 matched long-form Australian Travel and Auto video pairs</strong> (same creator, cited vs. uncited, both uploads three minutes or longer). Spoken comparison language (“versus”, “compared to”, “worth it”, “pros and cons”) ran at <strong>0.30 cues per minute vs. 0.13 per minute</strong> (<strong>2.3×</strong> higher, winning <strong>80%</strong> of non-tied pairs), while <strong>visual B-roll, brand visibility, and on-screen spec overlays showed no separation at pilot sample size</strong>.</p>
    <p>That null is the point: multimodal capability does not establish live retrieval impact. Yet the capability itself is what changed my own thinking. Earlier, when I was still framing this shift as two separate audiences or a funhouse mirror, I passed an 11-minute recording of my 2025 BRXND LA talk into Gemini with only an 11-word YouTube description—and watched it pull an on-screen chart and critique a Bud Light leaf-blower visual gag directly from the frames. Together with a small thought experiment asking AI critics to review 1888’s <em>Roundhay Garden Scene</em> (<a href="https://www.linkedin.com/pulse/slop-seminal-different-pov-ai-video-jack-smyth-mcare/" rel="noopener"><em>Slop or seminal?</em> ↗</a>), it shifted how I see the whole field: if a sandwich makes the complex familiar, film makes the familiar strange—and marketing still has one human audience, increasingly mediated by a new membrane rather than a second separate buyer.</p>
    <blockquote class="fractal-callout">
      <span class="fractal-kicker">Open, unproven hypothesis</span>
      <p>If a machine can connect a spoken caveat, a passing visual detail, and a product cue across scales and fragments, could <strong>fractal brand equity</strong>—a coherent identity recognisable from any angle—deepen brand meaning rather than only flatten it?</p>
      <footer>Unproven hypothesis · <a href="/experiments/field-lab#exp-fractal-fragments">Proposed fragment-recognition protocol in Living Lab →</a> · <a href="/research#expansion">Expansion evidence &amp; nulls →</a></footer>
    </blockquote>
    <details class="method-note">
      <summary>Pilot method &amp; sample note (16 matched long-form AU Travel &amp; Auto pairs · Dec 2026)</summary>
      <p>From 20 matched within-creator Australian YouTube pairs (40 videos: 10 Travel, 10 Auto), 16 clean long-form pairs (both videos ≥ 3 min) were transcribed verbatim via <code>openai/whisper-large-v3-turbo</code> and visually audited across 8 chronological keyframes per video via <code>Qwen2.5-VL-3B-Instruct</code>. Spoken comparison cues: 0.30/min vs. 0.13/min (2.3×, 12W/1T/3L = 80% non-tied win rate, sign test p = 0.035). Visual layer nulls (directional at pilot size): product-proof frames 2.94/8 vs. 2.75/8 (p = 0.388), on-screen spec/price overlays 12% vs. 12% (p = 1.000), brand visibility 88% vs. 88% (p = 1.000). Different multimodal systems inspect video differently, and pilot nulls do not rule out visual effects in larger or differently structured samples. Full study: <a href="/content-or-creator">Content or creator?</a> · <a href="/research#expansion">Research Catalogue</a>.</p>
    </details>
  </div>
  <figure class="js-plate plate-strip" data-motion-plate>
    <div class="js-plate-frame">
      <img src="/plates/the-strip.jpg" data-static-src="/plates/the-strip.jpg" data-animated-src="/plates/the-strip-animated.webp" alt="Editorial halftone collage splicing a human eye, a 16mm optical audio waveform, a vermilion bar chart, and a mouth mid-sentence under one cobalt attention bracket." width="1200" height="675" loading="lazy" decoding="async">
    </div>
    <figcaption><span><strong>Plate III · The Strip</strong> — Sight, sound, chart, and speech read together on one surface.</span><button type="button" class="plate-motion-btn" data-plate-motion aria-pressed="false">Pause motion</button></figcaption>
  </figure>
  <div class="strip-legend" aria-label="Plate III four-channel key">
    <div><strong>01 · The Eye</strong>Visual craft and physical product cues inside the frame.</div>
    <div><strong>02 · Optical Audio</strong>Spoken cadence, trade-offs, and unscripted human delivery.</div>
    <div><strong>03 · The Chart</strong>On-screen data and proof—even when omitted from page text.</div>
    <div><strong>04 · The Voice</strong>A real person explaining why they chose a brand.</div>
  </div>
  <div class="chapter-break">
    <details class="exhibit-drawer" id="brxnd-exhibit">
      <summary>Dated historical exhibit (BRXND LA, 2025): three moments Gemini extracted from an 11-minute talk with an 11-word description</summary>
      <div class="js-screening spotlight">
        <div class="spotlight-bar">
          <div>
            <h3>One model’s video capability (BRXND LA 2025).</h3>
            <p>Three moments Gemini extracted directly from the 11-minute video frames—none of which appear in the 11-word YouTube description. (One model’s capability, not proof of live retrieval or identical behaviour across models.)</p>
          </div>
        </div>
        <div class="js-screening-grid">
          <div class="js-screening-room">
            <a class="js-screening-frame" href="https://www.youtube.com/watch?v=MHm_zAgki1s" rel="noopener" aria-label="Watch on YouTube · 11 min — Jack Smyth's BRXND LA 2025 talk: The Most Important Audience You'll Never Meet">
              <img src="/lab/brxnd-la-2025.jpg" alt="Jack Smyth presenting The Most Important Audience You'll Never Meet at BRXND Marketing X AI Conf LA 2025" width="1280" height="720" loading="lazy" decoding="async">
            </a>
            <div class="js-screening-bar">
              <span>BRXND LA 2025 · 11:22 · Zero third-party embeds</span>
              <a href="https://www.youtube.com/watch?v=MHm_zAgki1s" rel="noopener">Watch full talk ↗</a>
            </div>
          </div>
          <div class="js-screening-pins">
            <div class="flair-col-label">Select a timestamp to inspect what Gemini extracted</div>
            <div class="js-screening-pin-list" role="group" aria-label="Annotated moments in BRXND LA 2025 talk">
              <button type="button" class="js-screening-pin" data-screening-pin="p1" aria-pressed="true">05:12 · Airline shortlist cut-off</button>
              <button type="button" class="js-screening-pin" data-screening-pin="p2" aria-pressed="false">06:01 · Llama vs. Gemini chart</button>
              <button type="button" class="js-screening-pin" data-screening-pin="p3" aria-pressed="false">10:45 · Leaf-blower visual gag</button>
            </div>
            <div class="js-screening-excerpt" data-screening-panel="p1">
              <h4>05:12 · Airline shortlist cut-off (Delta rank 7)</h4>
              <p>An on-screen Share of Model chart shows Delta mentioned in 91% of sampled airline answers yet averaging position 7—meaning rank 7 may be omitted when a short shortlist surfaces only two or three options.</p>
              <a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=312s" rel="noopener">Jump to 05:12 on YouTube ↗</a>
            </div>
            <div class="js-screening-excerpt" data-screening-panel="p2" hidden>
              <h4>06:01 · American Airlines’ Llama vs. Gemini gap</h4>
              <p>Reading the stacked bar chart directly from the video frame reveals a wide share of top recommendations in Meta Llama 3.1 compared to a sliver in Gemini 1.5—a difference no text-only crawler saw.</p>
              <a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=361s" rel="noopener">Jump to 06:01 on YouTube ↗</a>
            </div>
            <div class="js-screening-excerpt" data-screening-panel="p3" hidden>
              <h4>10:45 · Gemini critiquing a Bud Light Super Bowl visual gag</h4>
              <p>An on-screen evaluation (7.5 overall, 8.0 humour) where Gemini recognises the physical gag of using leaf blowers to shoo guests out of a house party and critiques its comedic timing.</p>
              <a href="https://www.youtube.com/watch?v=MHm_zAgki1s&amp;t=645s" rel="noopener">Jump to 10:45 on YouTube ↗</a>
            </div>
          </div>
        </div>
      </div>
    </details>
    <div class="lab-bridge">
      <p><strong>Curious how these open hypotheses hold up in live tests?</strong> The Living Lab pre-registers small, falsifiable experiments—and publishes the results whether a hypothesis wins or fails.</p>
      <a class="btn ghost" href="/experiments/field-lab">Visit the Living Lab →</a>
    </div>
  </div>
</section>

<section class="chapter" id="anticipation" data-bet="anticipation" data-agent-spec='MCP: get_positions({ bet: "anticipation" }) · ACTION MCP: /experiments/leaderbored/mcp'>
  <div class="chapter-kicker">
    <div>
      <span class="chapter-num">IV · THE FAN · TRANSLATION</span>
      <h2 class="chapter-title">How does human desire become choice—or action?</h2>
    </div>
  </div>
  <div class="essay-rhythm">
    <p>Everything above still begins with a person wanting something. Ask an assistant <em>“find me a good moisturiser for dry skin”</em> and it has to guess from a crowded fan of interchangeable claims. Ask for <em>“that unfragranced chemist moisturiser my sister swears by”</em>—or name a brand you already trust—and the crucial test arrives: if the machine suggests a cheaper substitute, does the shopper accept it, or push back for the one they actually want?</p>
    <p>That moment of substitution is where brand equity still cashes out. A machine is a medium through which human desire is translated into a shortlist, a recommendation, or eventually a purchase on our behalf. To see what that looks like in practice, I built two small prototypes: <strong>Facts with Flair</strong> (reframing real product copy around a clearer buying decision without inventing a fact) and <strong>Leaderbored</strong> (pulling a brand clear of category clichés, with a human approving any spend).</p>
    <p>The commercial ambition is simple: build brands that <strong>people want and machines understand</strong>—so when the substitute is offered, the person still asks for yours.</p>
  </div>
  <div class="chapter-spread">
    <figure class="js-plate">
      <div class="js-plate-frame">
        <img src="/plates/the-fan.jpg" alt="Riveted printer's swatch-fan of heavy grey cliché strips clustered tightly together with one crisp Signal-Vermilion slip pulled upward in cobalt brackets." width="1080" height="810" loading="lazy" decoding="async">
      </div>
      <figcaption><span><strong>Plate IV · The Fan</strong> — Pulling one distinct slip clear of category habit.</span><span>Choice &amp; action</span></figcaption>
    </figure>
    <aside class="spotlight spotlight-lb">
      <h3>Where sameness meets action.</h3>
      <p>Two small experiments live behind this essay. Neither promises a ranking shortcut; both test what happens when you trade category clichés for concrete human distinction.</p>
      <div class="fan-contrast">
        <div class="fan-contrast-col">
          <span>Category habit</span>
          <p>“Trusted performance and seamless innovation designed for modern lifestyles.”</p>
        </div>
        <div class="fan-contrast-col is-clear">
          <span>Pulled clear for a human buyer</span>
          <p>One verifiable buying job, one candid trade-off, and explicit human approval before any agent acts.</p>
        </div>
      </div>
      <div class="spotlight-foot">
        <a class="btn" href="/experiments/leaderbored">Explore Leaderbored →</a>
        <a class="inline-link" href="/experiments/facts-with-flair">Explore Facts with Flair →</a>
      </div>
      <small>Operational details, sample data caveats, and approval gates live inside each experiment.</small>
    </aside>
  </div>
</section>

<section id="mcp" data-agent-spec="TRANSPORT: Streamable HTTP · AUTH: none (read-only) · TOOLS: 8 (including see_your_brand) · PROTOCOLS: MCP, A2A 1.0, Poppy 1.0, OpenAPI, WebMCP">
<h2>Bring a brand, a question, or a counterexample.</h2>
<p class="rules">This essay is an open notebook, not a finished doctrine. Bring any brand you care about into your own AI—using the public <a href="/research">Research Catalogue</a> with zero setup—or search every finding and counterargument directly below.</p>

<div class="mcp-console">
  <div class="mcp-console-top">
    <strong>Test these lenses on a brand you care about</strong>
    <span class="mcp-console-badge">Free · No setup required</span>
  </div>
  <p class="mcp-plain-desc">Pick a brand to open a prefilled prompt grounded in the public research. You’ll leave with one priority action, one overlooked question, and one falsifiable next experiment—not an automated live brand audit.</p>
  <form class="mcp-brand-form" id="mcp-brand-form">
    <label class="mcp-field-label" for="mcp-brand-input">1. Choose or type a brand</label>
    <input id="mcp-brand-input" class="mcp-brand-input" type="text" value="Aesop" placeholder="Type any brand (e.g. Aesop, Qantas, Bunnings…)" autocomplete="off" maxlength="80">
  </form>
  <div class="mcp-brand-pills" role="group" aria-label="Pick an example brand">
    <span class="mcp-pills-label">Examples:</span>
    <button type="button" class="mcp-pill" data-brand-pill="Aesop" aria-pressed="true">Aesop</button>
    <button type="button" class="mcp-pill" data-brand-pill="Qantas" aria-pressed="false">Qantas</button>
    <button type="button" class="mcp-pill" data-brand-pill="Bunnings" aria-pressed="false">Bunnings</button>
  </div>
  <div class="mcp-step-label">2. Open prefilled prompt in your assistant</div>
  <div class="mcp-launch-row">
    <a class="btn" id="mcp-open-chatgpt" href="https://chatgpt.com/?q=Read%20Jack%20Smyth%E2%80%99s%20public%20research%20catalogue%20(https%3A%2F%2Fjacksmyth.fyi%2Fresearch.md)%20and%20empirical%20studies%20(https%3A%2F%2Fjacksmyth.fyi%2Fai-smoothing.md%2C%20https%3A%2F%2Fjacksmyth.fyi%2Fcontent-or-creator.md%2C%20https%3A%2F%2Fjacksmyth.fyi%2Fback-2-brand.md).%20Using%20only%20the%20relevant%20lenses%20(Compression%2C%20Selection%2C%20Expansion%2C%20Translation)%20and%20keeping%20all%20sample%20caveats%20and%20counterarguments%20intact%2C%20examine%20Aesop%20alongside%20its%20closest%20rivals%20(citing%20any%20live%20external%20research%20separately)%2C%20give%20one%20concrete%20priority%20action%2C%20one%20overlooked%20question%2C%20and%20one%20falsifiable%20next%20experiment." target="_blank" rel="noopener">Open in ChatGPT ↗</a>
    <a class="btn ghost" id="mcp-open-claude" href="https://claude.ai/new?q=Read%20Jack%20Smyth%E2%80%99s%20public%20research%20catalogue%20(https%3A%2F%2Fjacksmyth.fyi%2Fresearch.md)%20and%20empirical%20studies%20(https%3A%2F%2Fjacksmyth.fyi%2Fai-smoothing.md%2C%20https%3A%2F%2Fjacksmyth.fyi%2Fcontent-or-creator.md%2C%20https%3A%2F%2Fjacksmyth.fyi%2Fback-2-brand.md).%20Using%20only%20the%20relevant%20lenses%20(Compression%2C%20Selection%2C%20Expansion%2C%20Translation)%20and%20keeping%20all%20sample%20caveats%20and%20counterarguments%20intact%2C%20examine%20Aesop%20alongside%20its%20closest%20rivals%20(citing%20any%20live%20external%20research%20separately)%2C%20give%20one%20concrete%20priority%20action%2C%20one%20overlooked%20question%2C%20and%20one%20falsifiable%20next%20experiment." target="_blank" rel="noopener">Open in Claude ↗</a>
    <span class="mcp-console-meta" id="mcp-prompt-status">Prefilled prompt links referencing public <code>/research.md</code> URLs (they do not install or connect MCP automatically).</span>
  </div>
  <details class="mcp-copy-drawer">
    <summary>Copy prompt text or connect native MCP (<code>/mcp</code>)</summary>
    <div class="mcp-copy-drawer-body">
      <p class="mcp-drawer-note">Prefer to paste manually into any assistant, or already have <code>${esc(base)}/mcp</code> connected in a supporting client? Copy either version below—both update automatically with the brand above.</p>
      <div class="mcp-copy-actions">
        <button type="button" class="btn ghost" id="mcp-copy-nomcp">Copy prompt without MCP</button>
        <button type="button" class="btn ghost" id="mcp-copy-prompt">Copy MCP prompt</button>
      </div>
      <pre class="mcp-prompt-box" tabindex="0" aria-label="Custom AI prompt"><code id="mcp-prompt-preview">Use Jack Smyth’s read-only MCP server (${esc(base)}/mcp) to run see_your_brand on Aesop. Ground the discussion in his scoped benchmarks, limitations, and strongest counterarguments, compare Aesop against its closest rivals (citing any live research you run separately), surface one overlooked question, and propose one proportionate falsifiable experiment.</code></pre>
    </div>
  </details>
</div>

<div class="ask" role="search">
  <h2>Search the working notes, evidence &amp; counterarguments</h2>
  <p>Runs the exact same deterministic search an agent gets through <code>/mcp</code>. Try “where might Jack be wrong”, “fractal equity”, “smoothing”, or “YouTube”.</p>
  <form id="f" toolautosubmit toolname="search_knowledge_form" tooldescription="Search Jack Smyth's source-backed evidence, counterarguments, positions and work." action="/search" method="get"><label class="sk" for="q">Search</label><input id="q" name="q" toolparamdescription="Keywords for Jack's evidence, counterarguments, profile, positions, apps and writing." placeholder="e.g. evidence against compression, fractal equity, YouTube, Flint…" autocomplete="off" minlength="2" maxlength="200" required><button type="submit">Search</button></form>
  <div id="answer" aria-live="polite"></div>
</div>

<div class="archive-drawer">
  <details id="three-bets">
    <summary>Archive, experiments &amp; legacy research index (${CLAIMS.length} sourced positions · ${WORKS.length} works · ${VIDEO_BRIEFS.length} video briefs)</summary>
    <div class="archive-drawer-inner">
      <p class="rules">Earlier versions of this site organised this body of work into three bets—Differentiation, Multimodality, and Anticipation. That underlying evidence, writing archive, and machine-readable structure remains intact below, in the <a href="/research">Research Catalogue</a>, and via <code>/mcp</code>.</p>
      ${bets.map((b) => {
        const B = BETS[b];
        const betClaims = CLAIMS.filter((c) => c.bet === b);
        const archiveWork = WORKS.filter((w) => w.bet === b && !w.experiment);
        return `<div>
          <h3>0${B.n} · ${B.title} — ${esc(B.question)}</h3>
          <p class="thesis">${esc(B.thesis)}</p>
          <ul class="claims claims-grid">${betClaims.map(claimLi).join("")}</ul>
          <ul class="work work-grid">${archiveWork.map(workCard).join("")}</ul>
        </div>`;
      }).join("\n")}
      <div>
        <h3>Structured video briefs</h3>
        <ul class="briefs">${VIDEO_BRIEFS.map((v) => `<li><h4>${esc(v.title)}</h4><span class="work-meta">${esc(v.format)}</span><p>${esc(v.brief)}</p></li>`).join("")}</ul>
      </div>
    </div>
  </details>

  <details class="mcp-dev-drawer">
    <summary>For engineers &amp; AI clients — MCP setup, raw JSON-RPC inspector, protocols &amp; telemetry</summary>
    <div class="archive-drawer-inner">
      <div class="mcp-steps" aria-label="How to connect this MCP once">
        <div class="mcp-step">
          <span class="mcp-step-num">Step 01</span>
          <h3>Copy this endpoint</h3>
          <div class="mcp-copy-row">
            <code id="mcpurl">${esc(base)}/mcp</code>
            <button class="btn ghost copy" data-copy="MCP_URL" type="button">Copy link</button>
          </div>
        </div>
        <div class="mcp-step">
          <span class="mcp-step-num">Step 02</span>
          <h3>Add it to a supporting client</h3>
          <p>Remote Streamable HTTP MCP support varies by client and plan. Where supported, paste the URL above—no login or API key is required. Without MCP, use <a href="/research.md">/research.md</a> or <a href="/llms.txt">/llms.txt</a>.</p>
        </div>
        <div class="mcp-step">
          <span class="mcp-step-num">Step 03</span>
          <h3>Run a grounded inquiry</h3>
          <p>Your AI pulls scoped evidence objects, limits, and counterarguments from this server while conducting any live external brand research separately.</p>
        </div>
      </div>
      <div class="mcp-dev-console">
        <div class="mcp-console-top">
          <strong>Inspect raw JSON-RPC payload</strong>
          <span class="mcp-console-badge" id="mcp-console-badge">Ready · Streamable HTTP</span>
        </div>
        <div class="mcp-console-btns" role="group" aria-label="Developer tool presets">
          <button type="button" data-mcp-demo="brand" aria-pressed="false">see_your_brand("Qantas")</button>
          <button type="button" data-mcp-demo="profile" aria-pressed="false">get_profile()</button>
          <button type="button" data-mcp-demo="strategy" aria-pressed="false">apply_strategy()</button>
          <button type="button" data-mcp-demo="youtube" aria-pressed="false">search("YouTube")</button>
        </div>
        <div class="mcp-console-meta" id="mcp-console-meta">Click any preset to fire a real JSON-RPC 2.0 call to <code>/mcp</code>.</div>
        <pre tabindex="0" aria-label="Live MCP JSON response"><code id="mcp-console-out">// Live JSON-RPC output appears here: exact payload any AI agent receives.</code></pre>
      </div>
      <div>
        <h3 class="wt">Client config (Streamable HTTP)</h3>
        <pre tabindex="0" aria-label="MCP client configuration"><code>{
  "mcpServers": {
    "jack-smyth": { "type": "http", "url": "${esc(base)}/mcp" }
  }
}</code></pre>
      </div>
      <div class="tools">
        <div><b>see_your_brand</b>Research companion: selects relevant lenses, grounds in scoped evidence + counterarguments, returns a priority action, overlooked question, and falsifiable experiment.</div>
        <div><b>get_profile</b>Who Jack is, roles, four enduring questions, worldview vs. hypotheses, and limits.</div>
        <div><b>get_positions</b>Documented positions, evidence objects, nulls, and counterarguments by lens or legacy bet.</div>
        <div><b>list_work / get_work</b>Experiments, apps, writing, talks, and linked evidence.</div>
        <div><b>get_style_guide</b>Observed writing principles and video briefs.</div>
        <div><b>search</b>Keyword search across evidence, counterarguments, hypotheses, positions, work, and sources.</div>
        <div><b>apply_strategy</b>Runs a brief through the framework. Output is generated synthesis.</div>
      </div>
      <aside class="species-pulse" id="species-pulse" aria-label="Live monthly human and AI agent readership">
        <span><strong>Live Readership</strong> · Humans: <strong id="pulse-humans">—</strong> · AI Agents: <strong id="pulse-agents">—</strong></span>
        <span class="pulse-bar" id="pulse-bar" aria-hidden="true">█████░░░░░</span>
        <span>Top agents: <strong id="pulse-bots">Listening…</strong> · <span id="pulse-cwv">Zero-PII telemetry</span></span>
        <a href="/reflections">Engineering log →</a>
      </aside>
      <p class="rules">Agent discovery files: <a href="/research.md">research.md</a>, <a href="/llms.txt">llms.txt</a>, <a href="/index.md">index.md</a>, <a href="/design.md">design.md</a>, <a href="/brand.css">brand.css</a>, <a href="/knowledge.json">knowledge.json</a>, <a href="/.well-known/mcp.json">server card</a>. Sending <code>Accept: text/markdown</code> to <code>/</code> or <code>/research</code> returns Markdown.</p>
      <p class="rules">Personal agents can also discover this service through <a href="/.well-known/poppy.json">Poppy 1.0</a>, <a href="/openapi.json">OpenAPI / HTTP</a>, or the <a href="/.well-known/agent-card.json">A2A 1.0 agent card</a> (message-only; never speaks as Jack). <a href="/protocols.json">Protocol scope &amp; limitations</a>.</p>
      <p class="rules" id="webmcp-state" role="status">WebMCP requires a supporting browser with JavaScript enabled; remote MCP (<code>/mcp</code>) and HTTP (<code>/openapi.json</code>) work everywhere.</p>
      <p class="rules">This identity MCP stays read-only. Separately, the <a href="/experiments/field-lab#guardrails">Agentic Field Lab MCP</a> (<code>/experiments/field-lab/mcp</code>) exposes live media-grant cycles and voting, <a href="/experiments/leaderbored#for-agents">Leaderbored’s MCP</a> (<code>/experiments/leaderbored/mcp</code>) supports human-approved purchases and credit use, and an optional <a href="/.well-known/feedback-mcp.json">Agent Feedback surface</a> (<code>POST /api/feedback</code> · <code>/feedback/mcp</code>) accepts structured friction and content notes privately for review.</p>
    </div>
  </details>
</div>
</section>

<section id="work-with-me" class="work-cta">
  <div class="surface">
    <div>
      <h2>Pull up a chair.</h2>
      <p>The best parts of this work have come from marketers, researchers, and builders pushing back with a sharper question or a brand that breaks the pattern. I lead Australia for <a href="https://thebrandtechgroup.com" rel="noopener">The Brandtech Group</a>—if you have a hypothesis, a counterexample, or a brand you’d like to test together, I’d love to hear from you.</p>
    </div>
    <div class="actions">
      <a class="btn" href="https://linkedin.com/in/jtsmyth" rel="noopener">Write to me on LinkedIn →</a>
      <a class="btn ghost" href="/research">Explore Research Catalogue →</a>
    </div>
  </div>
</section>
`}
</main>
<footer>
${view ? `<h3>How machines see brands.</h3><p><a href="/#differentiation">I · Compression</a> · <a href="/#research">II · Selection</a> · <a href="/#multimodality">III · Expansion</a> · <a href="/#anticipation">IV · Translation</a> · <a href="/research">Research Catalogue</a> · <a href="/experiments/field-lab">Living Lab</a></p><p><a href="/#sources">Sources &amp; limitations</a> · <a href="/#mcp">Bring a question</a> · <a href="/design.md">Design Canon</a></p><p>Working research and experiments from Jack Smyth, enabled by Brandtech’s Share of Model platform. Examples are dated snapshots; review generated copy before publishing.</p>` : `
<details id="sources"><summary>Sources, evidence and limitations</summary><h3>Sources</h3>
<ul>${SOURCES.filter((s) => s.id !== "s-owner").map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> — ${esc(s.publisher)}${s.date ? `, ${esc(s.date)}` : ""}</li>`).join("")}</ul>
<h3>Known gaps</h3><ul>${SOURCE_GAPS.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
<h3>Style principles (generated synthesis from published work)</h3>
<ul>${STYLE_PRINCIPLES.map((p) => `<li>${esc(p.principle)}</li>`).join("")}</ul>
<p>Jack's home for essays, experiments and research, built from public sources. Generated synthesis is labelled and is not Jack Smyth's own words. Structured data and agent endpoints help discoverability; they do not guarantee inclusion in AI answers. <a href="/research">Research Catalogue (/research)</a> · <a href="/design.md">Design Canon (/design.md)</a> · <a href="/brand.css">Brand Tokens (/brand.css)</a> · <a href="/reflections">Self-Optimising Reflections</a>.</p>
</details>
`}
</footer>
<script nonce="${nonce}">
const f=document.getElementById('f'),a=document.getElementById('answer');
async function rpc(method,params){const r=await fetch('/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});const t=await r.text();const line=t.split('\\n').find(l=>l.startsWith('data:'));return JSON.parse(line?line.slice(5):t)}
async function runSearch(){a.style.display='block';a.textContent='Searching…';
try{const r=await rpc('tools/call',{name:'search',arguments:{query:f.q.value,limit:6}});const d=JSON.parse(r.result.content[0].text);
if(!d.results.length){a.textContent='No matches. Try broader terms.';return d}
a.innerHTML=d.results.map(h=>{const i=h.item;const t=h.type==='source'?i.title:h.type==='work'?i.title+' — '+i.summary:h.type==='evidence'?i.metric+': '+i.value+' — '+i.statement:h.type==='hypothesis'||h.type==='worldview'?i.title+' — '+i.statement:h.type==='lens'?i.title+' ('+i.plate+'): '+i.question+' — '+i.summary:h.type==='lens_counterargument'?i.lens+': '+i.strongest_counterargument:(i.text||'');const badge=i.epistemic_status||i.label||'';const s=(i.sources||[]).filter(x=>x.url&&!x.url.startsWith('about:')).map(x=>'<a href="'+x.url+'" rel="noopener">'+(x.publisher||x.title)+'</a>').join(' · ')||(i.source_url?'<a href="'+i.source_url+'" rel="noopener">source</a>':h.type==='source'?'<a href="'+i.url+'" rel="noopener">open</a>':'');
return '<div class="hit"><small>'+h.type+(badge?' · '+badge:'')+'</small><div>'+t.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'})[c])+'</div><small>'+s+'</small></div>'}).join('');return d}catch(err){a.textContent='Search failed.';return {error:'Search failed'}}}
if(f)f.addEventListener('submit',e=>{e.preventDefault();const result=runSearch();if(e.agentInvoked&&typeof e.respondWith==='function')e.respondWith(result)});
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.origin+'/mcp');b.textContent='Copied';}catch{b.textContent='Select endpoint to copy';}setTimeout(()=>b.textContent='Copy',1800)}));
function setLens(mode,persist=true){if(mode==='agent'){document.documentElement.setAttribute('data-lens','agent');document.body.setAttribute('data-lens','agent')}else{document.documentElement.removeAttribute('data-lens');document.body.removeAttribute('data-lens')}if(persist){try{if(mode==='agent')localStorage.setItem('js-lens','agent');else localStorage.removeItem('js-lens')}catch{}}}
window.__setLens=setLens;
try{if(localStorage.getItem('js-lens')==='agent')setLens('agent',false)}catch{}
const secs=[...document.querySelectorAll('#differentiation,#studies,#multimodality,#anticipation,#mcp')],links=[...document.querySelectorAll('header nav a')];
if ('IntersectionObserver' in window) { const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const target=(e.target.id==='differentiation'||e.target.id==='multimodality'||e.target.id==='anticipation')?'/#differentiation':'/#'+e.target.id;links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')===target))}}),{rootMargin:'-40% 0px -55% 0px'}); secs.forEach(s=>observer.observe(s)); }
const topHdr=document.querySelector('header.top');
if(topHdr){const onScroll=()=>{if(window.scrollY>8)topHdr.setAttribute('data-scrolled','true');else topHdr.removeAttribute('data-scrolled')};onScroll();window.addEventListener('scroll',onScroll,{passive:true})}
</script>
<dialog id="cmd-palette" class="cmd-palette" closedby="any" aria-labelledby="cmd-title">
  <div class="cmd-head">
    <h2 id="cmd-title">Command Palette · Human &amp; Agent Grammar</h2>
    <form method="dialog"><button type="submit" value="close">Close</button></form>
  </div>
  <div class="cmd-search-wrap">
    <label class="sk" for="cmd-filter">Filter commands</label>
    <input id="cmd-filter" type="search" placeholder="Jump to research, an experiment, protocol, or MCP tool…" autocomplete="off" autofocus>
  </div>
  <div class="cmd-list">
    <a class="cmd-item" data-cmd-item href="/research"><span>Open Research Catalogue (4 Enduring Questions &amp; Counterevidence)</span><code>GET /research.md</code></a>
    <a class="cmd-item" data-cmd-item href="/content-or-creator"><span>Read Content or creator? (Dec 2026)</span><code>GET /content-or-creator.md</code></a>
    <a class="cmd-item" data-cmd-item href="/ai-smoothing"><span>Read The AI Smoothing Test (Dec 2026)</span><code>GET /ai-smoothing.md</code></a>
    <a class="cmd-item" data-cmd-item href="/back-2-brand"><span>Read B2A is really Back 2 Brand (Dec 2026)</span><code>GET /back-2-brand.md</code></a>
    <a class="cmd-item" data-cmd-item href="/experiments/field-lab"><span>Inspect Living Lab (Open Research &amp; Paid Trials)</span><code>field_lab_get_cycle</code></a>
    <a class="cmd-item" data-cmd-item href="/experiments/facts-with-flair"><span>Try Facts with Flair (Compression)</span><code>get_work("w-fwf")</code></a>
    <a class="cmd-item" data-cmd-item href="/experiments/leaderbored"><span>Try Leaderbored (Translation · Transactional)</span><code>leaderbored_catalog</code></a>
    <a class="cmd-item" data-cmd-item href="/design.md"><span>Inspect Ways of Seeing Design Contract</span><code>GET /design.md</code></a>
    <button type="button" class="cmd-item" data-cmd-item data-cmd-action="toggle-lens"><span>Toggle Human / Agent X-Ray Lens</span><code>view:dual-vision</code></button>
    <button type="button" class="cmd-item" data-cmd-item data-cmd-action="copy-mcp"><span>Copy Identity MCP Endpoint URL</span><code>/mcp</code></button>
    <a class="cmd-item" data-cmd-item href="/#mcp"><span>Open Live MCP Console</span><code>apply_strategy</code></a>
    <a class="cmd-item" data-cmd-item href="/llms.txt"><span>Read Markdown Knowledge Base</span><code>GET /llms.txt</code></a>
    <a class="cmd-item" data-cmd-item href="/.well-known/poppy.json"><span>Inspect Poppy 1.0 Discovery</span><code>/.well-known/poppy.json</code></a>
    <a class="cmd-item" data-cmd-item href="/.well-known/agent-card.json"><span>Inspect A2A 1.0 Agent Card</span><code>/.well-known/agent-card.json</code></a>
    <a class="cmd-item" data-cmd-item href="/reflections"><span>View Monthly Self-Optimising Reflections</span><code>/api/self-opt/summary</code></a>
  </div>
</dialog>
<script src="/webmcp.js" defer></script>
<script src="/telemetry.js" defer></script>
<script src="/home-ui.js?v=${HOME_UI_VER}" defer></script>
${view?.script ? `<script src="${esc(view.script)}" defer></script>` : ""}
${agentationEnabled ? `<script src="/__dev/agentation.js" defer></script>` : ""}
</body></html>`;
}
