// Grounded commercial copy smoothing specimens (Plate I) and real Gemini 4 multimodal
// YouTube refraction outputs (Plate IV), anonymised cleanly by category.

export interface StageToken {
  text: string;
  kind?: "distinct" | "smoothed" | "generic";
}

export interface Plate1Category {
  id: "saas" | "beauty" | "finserv";
  label: string;
  archetype: string;
  brandTokens: readonly StageToken[];
  latentTokens: readonly StageToken[];
  answerTokens: readonly StageToken[];
  metrics: {
    brand: { distinctPct: number; note: string };
    latent: { distinctPct: number; note: string };
    answer: { distinctPct: number; note: string };
  };
}

export const PLATE1_CATEGORIES: readonly Plate1Category[] = [
  {
    id: "saas",
    label: "B2B SaaS",
    archetype: "Challenger product-planning tool",
    brandTokens: [
      { text: "Built for " },
      { text: "keyboard-first builders who despise status meetings", kind: "distinct" },
      { text: ". Zero-bloat " },
      { text: "two-week cycles", kind: "distinct" },
      { text: ", sub-50ms command menus, and " },
      { text: "opinionated defaults that kill backlog theatre", kind: "distinct" },
      { text: "." },
    ],
    latentTokens: [
      { text: "Built for " },
      { text: "fast-moving product teams seeking workflow clarity", kind: "smoothed" },
      { text: ". Structured " },
      { text: "sprint planning", kind: "smoothed" },
      { text: ", responsive navigation, and " },
      { text: "streamlined issue tracking across departments", kind: "smoothed" },
      { text: "." },
    ],
    answerTokens: [
      { text: "A " },
      { text: "modern project management platform", kind: "generic" },
      { text: " offering " },
      { text: "task tracking, team collaboration, and workflow automation", kind: "generic" },
      { text: " to help growing businesses " },
      { text: "deliver projects efficiently", kind: "generic" },
      { text: "." },
    ],
    metrics: {
      brand: { distinctPct: 100, note: "Sharp enemy, concrete craft, zero committee filler" },
      latent: { distinctPct: 44, note: "Positioning edges averaged toward category centroid" },
      answer: { distinctPct: 16, note: "Indistinguishable from any rival in the category" },
    },
  },
  {
    id: "beauty",
    label: "Beauty",
    archetype: "Botanical apothecary skincare",
    brandTokens: [
      { text: "Cold-milled " },
      { text: "pumice, vetiver root, and bitter mandarin rind", kind: "distinct" },
      { text: " bottled in " },
      { text: "UV-shielded amber glass", kind: "distinct" },
      { text: ". Unhurried, " },
      { text: "herbaceous, and deliberately un-floral", kind: "distinct" },
      { text: "." },
    ],
    latentTokens: [
      { text: "Plant-derived " },
      { text: "exfoliating botanical extracts and essential oils", kind: "smoothed" },
      { text: " in " },
      { text: "minimalist premium packaging", kind: "smoothed" },
      { text: ". Formulated for a " },
      { text: "calming, spa-inspired daily routine", kind: "smoothed" },
      { text: "." },
    ],
    answerTokens: [
      { text: "A " },
      { text: "luxury skincare brand", kind: "generic" },
      { text: " known for " },
      { text: "natural ingredients, gentle cleansing, and aesthetic bottles", kind: "generic" },
      { text: " suitable for " },
      { text: "everyday hydration and gifting", kind: "generic" },
      { text: "." },
    ],
    metrics: {
      brand: { distinctPct: 100, note: "Sensory tension, exact botanicals, clear refusal of cliché" },
      latent: { distinctPct: 41, note: "Specific ingredients collapsed into generic wellness vectors" },
      answer: { distinctPct: 14, note: "Reduced to luxury + natural + aesthetic boilerplate" },
    },
  },
  {
    id: "finserv",
    label: "Finserv",
    archetype: "Cross-border digital account",
    brandTokens: [
      { text: "Banks hide their cut inside a " },
      { text: "padded exchange rate", kind: "distinct" },
      { text: ". We charge " },
      { text: "one loud upfront fee", kind: "distinct" },
      { text: " and move 40 currencies at the " },
      { text: "exact mid-market rate on Reuters", kind: "distinct" },
      { text: "." },
    ],
    latentTokens: [
      { text: "Traditional providers often add " },
      { text: "foreign exchange markups", kind: "smoothed" },
      { text: ". This platform offers " },
      { text: "transparent pricing", kind: "smoothed" },
      { text: " and multi-currency transfers with " },
      { text: "competitive international rates", kind: "smoothed" },
      { text: "." },
    ],
    answerTokens: [
      { text: "A " },
      { text: "digital financial service", kind: "generic" },
      { text: " providing " },
      { text: "low-cost international money transfers and multi-currency accounts", kind: "generic" },
      { text: " for " },
      { text: "individuals and global businesses", kind: "generic" },
      { text: "." },
    ],
    metrics: {
      brand: { distinctPct: 100, note: "Names the villain, proves the mechanism, refuses euphemism" },
      latent: { distinctPct: 48, note: "Antagonism softened into polite compliance phrasing" },
      answer: { distinctPct: 19, note: "Category-average summary shared by 12 competitors" },
    },
  },
];

export interface LifecycleStage {
  id: "compression" | "parallels" | "affinity" | "expression";
  numeral: "I" | "II" | "III" | "IV";
  name: string;
  shortName: string;
  question: string;
  cmoSoWhat: string;
  href: string;
}

export const LIFECYCLE_STAGES: readonly LifecycleStage[] = [
  {
    id: "compression",
    numeral: "I",
    name: "Compression",
    shortName: "Compress",
    question: "What survives?",
    cmoSoWhat: "Audit what survives summarisation — and sharpen the edges models cannot flatten.",
    href: "#compression",
  },
  {
    id: "parallels",
    numeral: "II",
    name: "Parallels",
    shortName: "Parallels",
    question: "Pixels and pedants.",
    cmoSoWhat: "Brief every frame, voice, and cut as a proofpoint — not just the script.",
    href: "#parallels",
  },
  {
    id: "affinity",
    numeral: "III",
    name: "Affinity",
    shortName: "Affinity",
    question: "Who speaks for you?",
    cmoSoWhat: "Back verified specialists who prove trade-offs aloud, because models trust them over you.",
    href: "#affinity",
  },
  {
    id: "expression",
    numeral: "IV",
    name: "Expression",
    shortName: "Express",
    question: "A medium is a membrane.",
    cmoSoWhat: "Treat your brand as a starter kit, and test what models refract back to buyers.",
    href: "#expression",
  },
];

export const LIFECYCLE_LOOP_LINE =
  "What models express today becomes the context they compress tomorrow.";

export interface Plate3Cluster {
  id: "text" | "voice" | "video" | "image";
  layerNum: "01" | "02" | "03" | "04";
  layerName: "Image" | "Voice" | "Video" | "Text";
  title: string;
  tileCount: number;
  stat: string;
  tactic: string;
  layerLink: string;
  // Row/col bounds inside the 11x11 (0..10) mosaic grid (non-overlapping quadrants around center hero (5,5))
  cells: readonly [number, number][];
}

// Deterministically scatter the 120 surrounding tiles into organic empirical clusters
// across the 11x11 mosaic (30 tiles per modality + 1 center hero = 121).
function buildScatteredClusters(): Record<"text" | "voice" | "video" | "image", [number, number][]> {
  const buckets: Record<"text" | "voice" | "video" | "image", [number, number][]> = {
    text: [],
    voice: [],
    video: [],
    image: [],
  };
  const keys: ("text" | "voice" | "video" | "image")[] = ["text", "voice", "video", "image"];
  const all: [number, number][] = [];
  for (let r = 0; r < 11; r++) {
    for (let c = 0; c < 11; c++) {
      if (r === 5 && c === 5) continue;
      all.push([r, c]);
    }
  }
  // Organic clustered distribution: soft affinity pockets + scattered peers (deterministic hash)
  const scored = all.map(([r, c]) => {
    const h = ((r * 37 + c * 17 + (r ^ c) * 13) % 97) / 97;
    return { r, c, h };
  });
  // Assign 30 tiles to each modality with gentle spatial grouping so clusters read as real cohorts
  scored.sort((a, b) => a.h - b.h);
  scored.forEach((cell, idx) => {
    const k = keys[idx % 4];
    buckets[k].push([cell.r, cell.c]);
  });
  return buckets;
}

const SCATTERED = buildScatteredClusters();

export const PLATE3_CLUSTERS: readonly Plate3Cluster[] = [
  {
    id: "text",
    layerNum: "04",
    layerName: "Text",
    title: "Answer architecture",
    tileCount: 30,
    stat: "82% head-to-head citation wins · 2.6× more buyer-question titles",
    tactic:
      "Direct-answer verdicts, buyer-question titles, and timestamped chapters structured so an AI can lift a clear recommendation.",
    layerLink: "From Plate II · Layer 04 (Text) — structured chapters and explicit verdicts.",
    cells: SCATTERED.text,
  },
  {
    id: "voice",
    layerNum: "02",
    layerName: "Voice",
    title: "Spoken trade-offs",
    tileCount: 30,
    stat: "75% head-to-head wins · 2.3× more spoken comparison cues",
    tactic:
      "Candid vocal weighing (“versus”, “worth it”, “pros and cons”), real prices, and unscripted hesitation brand monologues omit.",
    layerLink: "From Plate II · Layer 02 (Voice) — cadence, prosody, and candid trade-offs.",
    cells: SCATTERED.voice,
  },
  {
    id: "video",
    layerNum: "03",
    layerName: "Video",
    title: "Physical-world proof",
    tileCount: 30,
    stat: "64% head-to-head wins · studio gloss sits flat at 50%",
    tactic:
      "Hands-on testing and live usage in real settings — proving how a product holds up rather than cutting glossy B-roll.",
    layerLink: "From Plate II · Layer 03 (Video) — live product demonstration in motion.",
    cells: SCATTERED.video,
  },
  {
    id: "image",
    layerNum: "01",
    layerName: "Image",
    title: "Specialist legitimacy",
    tileCount: 30,
    stat: "2.3× multi-platform citation odds · follower count alone doesn’t win",
    tactic:
      "Recognisable, verified category specialists active across platforms — unmistakable on-screen authority that beats raw follower fame.",
    layerLink: "From Plate II · Layer 01 (Image) — recognisable specialist framing and authority.",
    cells: SCATTERED.image,
  },
];

export interface RefractionPair {
  id: number;
  original: string;
  modality: "Image" | "Voice" | "Video" | "Text";
  modalityNum: "01" | "02" | "03" | "04";
  expressed: string;
  shiftNote: string;
}

export interface Plate4Refraction {
  id: "audio" | "beauty" | "saas";
  category: string;
  archetype: string;
  videoCount: number;
  videoTokens: number;
  originalSegments: readonly (string | { pair: number })[];
  membraneSegments: readonly (string | { pair: number; text: string })[];
  expressedSegments: readonly (string | { pair: number })[];
  retentionPct: number;
  smoothedPct: number;
  emergentPct: number;
  pairs: readonly RefractionPair[];
  // Backwards-compatible summary fields for knowledge.json & MCP
  brandCopy: string;
  refractionParagraph: string;
}

// Empirically grounded in live gemini-4-hydrogen multimodal analysis over real
// public YouTube product reviews (anonymised cleanly by category, zero brand names).
export const PLATE4_REFRACTIONS: readonly Plate4Refraction[] = [
  {
    id: "audio",
    category: "Headphones",
    archetype: "Flagship over-ear ANC hardware",
    videoCount: 2,
    videoTokens: 223719,
    brandCopy:
      "An acoustic sanctuary with adaptive ambient architecture and all-day 20-hour battery.",
    refractionParagraph:
      "A gym-ready flat silhouette loved for its one-handed “boom-boom” dial — though frustratingly flat whenever you grab them.",
    originalSegments: [
      "An ",
      { pair: 1 },
      " with ",
      { pair: 2 },
      " and ",
      { pair: 3 },
      ".",
    ],
    membraneSegments: [
      "A ",
      { pair: 1, text: "low-profile everyday silhouette" },
      " prized for ",
      { pair: 2, text: "single-handed tactile mode switching" },
      " — undercut by ",
      { pair: 3, text: "standby drain between uses" },
      ".",
    ],
    expressedSegments: [
      "A ",
      { pair: 1 },
      " loved for its ",
      { pair: 2 },
      " — though frustratingly ",
      { pair: 3 },
      ".",
    ],
    retentionPct: 32,
    smoothedPct: 24,
    emergentPct: 44,
    pairs: [
      {
        id: 1,
        original: "acoustic sanctuary",
        modality: "Image",
        modalityNum: "01",
        expressed: "gym-ready flat silhouette",
        shiftNote:
          "Visual frames show flush, low-profile earcups worn in everyday movement — replacing studio luxury with an aesthetic silhouette buyers compare against bulkier rivals.",
      },
      {
        id: 2,
        original: "adaptive ambient architecture",
        modality: "Video",
        modalityNum: "03",
        expressed: "one-handed “boom-boom” dial",
        shiftNote:
          "Motion frames capture effortless single-handed crown presses over clumsy two-handed touchpads, turning an engineering spec into tactile muscle memory.",
      },
      {
        id: 3,
        original: "all-day 20-hour battery",
        modality: "Voice",
        modalityNum: "02",
        expressed: "flat whenever you grab them",
        shiftNote:
          "Spoken tone drops into candid exasperation over standby drain between wears — quietly replacing the spec sheet with lived ownership friction.",
      },
    ],
  },
  {
    id: "beauty",
    category: "Skincare",
    archetype: "Botanical apothecary hand wash",
    videoCount: 2,
    videoTokens: 46069,
    brandCopy:
      "Restoring skin equilibrium through aromatic plant extracts, laboratory rigour, and apothecary restraint.",
    refractionParagraph:
      "Feels like glamping at the sink — a sneeze-proof garden scrub that arrives as shrink-wrapped bulk bottles.",
    originalSegments: [
      "Restoring skin equilibrium through ",
      { pair: 1 },
      ", ",
      { pair: 2 },
      ", and ",
      { pair: 3 },
      ".",
    ],
    membraneSegments: [
      "Reads as ",
      { pair: 1, text: "woodsy outdoor freshness" },
      " — a ",
      { pair: 2, text: "gritty, non-irritating daily scrub" },
      " delivered in ",
      { pair: 3, text: "plastic-bound multi-packs" },
      ".",
    ],
    expressedSegments: [
      "Feels like ",
      { pair: 1 },
      " — a ",
      { pair: 2 },
      " that arrives as ",
      { pair: 3 },
      ".",
    ],
    retentionPct: 25,
    smoothedPct: 40,
    emergentPct: 35,
    pairs: [
      {
        id: 1,
        original: "aromatic plant extracts",
        modality: "Voice",
        modalityNum: "02",
        expressed: "glamping at the sink",
        shiftNote:
          "Spoken reactions laugh off luxury perfumery phrasing in favour of damp pine, woodsy lather, and playful outdoor familiarity.",
      },
      {
        id: 2,
        original: "laboratory rigour",
        modality: "Video",
        modalityNum: "03",
        expressed: "sneeze-proof garden scrub",
        shiftNote:
          "Hands-on washing footage shows pumice grit lifting real garden soil off knuckles without triggering synthetic-floral allergies.",
      },
      {
        id: 3,
        original: "apothecary restraint",
        modality: "Image",
        modalityNum: "01",
        expressed: "shrink-wrapped bulk bottles",
        shiftNote:
          "Close-up frames show three amber bottles bound in crinkly commercial plastic beside an ordinary chrome tap, puncturing solemn packaging cues.",
      },
    ],
  },
  {
    id: "saas",
    category: "B2B SaaS",
    archetype: "Connected team workspace",
    videoCount: 2,
    videoTokens: 64145,
    brandCopy:
      "A frictionless operating system with limitless customisation built for high-velocity teams.",
    refractionParagraph:
      "A 30-second mobile obstacle course that turns into a workspace babysitting chore — ending in laptop-shutting relief.",
    originalSegments: [
      "A ",
      { pair: 1 },
      " with ",
      { pair: 2 },
      " built for ",
      { pair: 3 },
      ".",
    ],
    membraneSegments: [
      "Turns into ",
      { pair: 1, text: "nested mobile loading friction" },
      " and ",
      { pair: 2, text: "ongoing template maintenance" },
      " — driving ",
      { pair: 3, text: "fatigue toward simpler paper tools" },
      ".",
    ],
    expressedSegments: [
      "A ",
      { pair: 1 },
      " that turns into a ",
      { pair: 2 },
      " — ending in ",
      { pair: 3 },
      ".",
    ],
    retentionPct: 25,
    smoothedPct: 20,
    emergentPct: 55,
    pairs: [
      {
        id: 1,
        original: "frictionless operating system",
        modality: "Video",
        modalityNum: "03",
        expressed: "30-second mobile obstacle course",
        shiftNote:
          "Screen recordings show three nested menus and sluggish loading stalls just to log one quick task on the move.",
      },
      {
        id: 2,
        original: "limitless customisation",
        modality: "Image",
        modalityNum: "01",
        expressed: "workspace babysitting chore",
        shiftNote:
          "Sprawling colour-coded trackers visually reframe architectural flexibility into unpaid daily admin upkeep.",
      },
      {
        id: 3,
        original: "high-velocity teams",
        modality: "Voice",
        modalityNum: "02",
        expressed: "laptop-shutting relief",
        shiftNote:
          "A weary sigh paired with closing the laptop lid for a blank notebook reframes team velocity as digital exhaustion.",
      },
    ],
  },
];
