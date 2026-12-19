// Distilled commercial copy smoothing specimens (Plate I), four behavioral creator
// clusters linked to Plate II (Plate III), and multimodal refraction examples (Plate IV).
// All brand examples are anonymised cleanly by category. Zero em dashes.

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
  notes: {
    brand: string;
    latent: string;
    answer: string;
  };
}

export const PLATE1_CATEGORIES: readonly Plate1Category[] = [
  {
    id: "saas",
    label: "B2B SaaS",
    archetype: "Product planning software",
    brandTokens: [
      { text: "Built for " },
      { text: "builders who despise status meetings", kind: "distinct" },
      { text: ". Tight " },
      { text: "two week cycles", kind: "distinct" },
      { text: ", instant command menus, and " },
      { text: "opinionated defaults that kill backlog theatre", kind: "distinct" },
      { text: "." },
    ],
    latentTokens: [
      { text: "Built for " },
      { text: "agile product teams seeking workflow clarity", kind: "smoothed" },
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
    notes: {
      brand: "Sharp enemy, concrete craft, zero committee filler.",
      latent: "Positioning edges averaged toward the category centre.",
      answer: "Indistinguishable from every rival in the category.",
    },
  },
  {
    id: "beauty",
    label: "Beauty",
    archetype: "Botanical apothecary skincare",
    brandTokens: [
      { text: "Milled " },
      { text: "pumice, vetiver root, and bitter mandarin rind", kind: "distinct" },
      { text: " bottled in " },
      { text: "amber glass", kind: "distinct" },
      { text: ". Unhurried, " },
      { text: "herbaceous, and deliberately never floral", kind: "distinct" },
      { text: "." },
    ],
    latentTokens: [
      { text: "Botanical " },
      { text: "exfoliating extracts and essential oils", kind: "smoothed" },
      { text: " in " },
      { text: "minimalist premium packaging", kind: "smoothed" },
      { text: ". Formulated for a " },
      { text: "calming daily cleansing routine", kind: "smoothed" },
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
    notes: {
      brand: "Sensory tension, exact botanicals, refusal of cliche.",
      latent: "Specific ingredients collapsed into generic wellness terms.",
      answer: "Reduced to luxury, natural, and aesthetic boilerplate.",
    },
  },
  {
    id: "finserv",
    label: "Finserv",
    archetype: "International money account",
    brandTokens: [
      { text: "Banks hide their cut inside a " },
      { text: "padded exchange rate", kind: "distinct" },
      { text: ". We charge " },
      { text: "one loud upfront fee", kind: "distinct" },
      { text: " and move 40 currencies at the " },
      { text: "exact rate on Reuters", kind: "distinct" },
      { text: "." },
    ],
    latentTokens: [
      { text: "Traditional providers often add " },
      { text: "foreign exchange markups", kind: "smoothed" },
      { text: ". This platform offers " },
      { text: "transparent pricing", kind: "smoothed" },
      { text: " and global transfers with " },
      { text: "competitive international rates", kind: "smoothed" },
      { text: "." },
    ],
    answerTokens: [
      { text: "A " },
      { text: "digital financial service", kind: "generic" },
      { text: " providing " },
      { text: "affordable international money transfers and currency accounts", kind: "generic" },
      { text: " for " },
      { text: "individuals and global businesses", kind: "generic" },
      { text: "." },
    ],
    notes: {
      brand: "Names the villain, proves the mechanism, refuses euphemism.",
      latent: "Antagonism softened into polite compliance phrasing.",
      answer: "Category average summary shared by twelve competitors.",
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
    cmoSoWhat: "Audit what survives summarisation, and sharpen what models cannot flatten.",
    href: "#compression",
  },
  {
    id: "parallels",
    numeral: "II",
    name: "Parallels",
    shortName: "Parallels",
    question: "Pixels and pedants.",
    cmoSoWhat: "Brief every frame, voice, and cut as a proofpoint, not just the script.",
    href: "#parallels",
  },
  {
    id: "affinity",
    numeral: "III",
    name: "Affinity",
    shortName: "Affinity",
    question: "Who speaks for you?",
    cmoSoWhat: "Back credible specialists who show honest reality, because models trust them over you.",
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
  id: "image" | "voice" | "video" | "text";
  layerName: "Image" | "Voice" | "Video" | "Text";
  label: string;
  line: string;
  cells: readonly [number, number][];
}

// Deterministically scatter the 120 surrounding tiles into four organic cohorts
// across the 11x11 mosaic (30 tiles per Plate II modality + 1 center hero = 121).
function buildScatteredClusters(): Record<"image" | "voice" | "video" | "text", [number, number][]> {
  const buckets: Record<"image" | "voice" | "video" | "text", [number, number][]> = {
    image: [],
    voice: [],
    video: [],
    text: [],
  };
  const keys: ("image" | "voice" | "video" | "text")[] = ["image", "voice", "video", "text"];
  const all: [number, number][] = [];
  for (let r = 0; r < 11; r++) {
    for (let c = 0; c < 11; c++) {
      if (r === 5 && c === 5) continue;
      all.push([r, c]);
    }
  }
  const scored = all.map(([r, c]) => ({
    r,
    c,
    h: ((r * 37 + c * 17 + (r ^ c) * 13) % 97) / 97,
  }));
  scored.sort((a, b) => a.h - b.h);
  scored.forEach((cell, idx) => {
    buckets[keys[idx % 4]].push([cell.r, cell.c]);
  });
  return buckets;
}

const SCATTERED = buildScatteredClusters();

export const PLATE3_CLUSTERS: readonly Plate3Cluster[] = [
  {
    id: "image",
    layerName: "Image",
    label: "Setting and stature",
    line: "Setting, posture, and recognisable authority. Who holds the product frames trust before a word is spoken.",
    cells: SCATTERED.image,
  },
  {
    id: "voice",
    layerName: "Voice",
    label: "Tone and hesitation",
    line: "Cadence, pause, and candid comparison. How a verdict sounds carries as much weight as the script.",
    cells: SCATTERED.voice,
  },
  {
    id: "video",
    layerName: "Video",
    label: "Hands on proof",
    line: "Testing the product in everyday life. Showing how something holds up beats glossy studio polish.",
    cells: SCATTERED.video,
  },
  {
    id: "text",
    layerName: "Text",
    label: "Answer structure",
    line: "Clear buyer questions, chapters, and verdicts. Structured answers models can retrieve directly.",
    cells: SCATTERED.text,
  },
];

export interface RefractionPair {
  id: number;
  original: string;
  modality: "Image" | "Voice" | "Video" | "Text";
  expressed: string;
}

export interface Plate4Refraction {
  id: "audio" | "beauty" | "saas";
  category: string;
  archetype: string;
  originalSegments: readonly (string | { pair: number })[];
  membraneSegments: readonly (string | { pair: number; text: string })[];
  expressedSegments: readonly (string | { pair: number })[];
  pairs: readonly RefractionPair[];
  brandCopy: string;
  refractionParagraph: string;
}

// Empirically grounded in live multimodal analysis of real product reviews,
// pared back to three unmistakable term shifts per category. Zero em dashes.
export const PLATE4_REFRACTIONS: readonly Plate4Refraction[] = [
  {
    id: "audio",
    category: "Headphones",
    archetype: "Flagship noise cancelling headphones",
    brandCopy:
      "An acoustic sanctuary with adaptive ambient architecture and all day battery.",
    refractionParagraph:
      "A sleek gym silhouette loved for its effortless “boom-boom” dial, though frustratingly flat whenever you grab them.",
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
      { pair: 1, text: "low profile silhouette" },
      " prized for ",
      { pair: 2, text: "single hand mode switching" },
      ", undercut by ",
      { pair: 3, text: "standby drain between uses" },
      ".",
    ],
    expressedSegments: [
      "A ",
      { pair: 1 },
      " loved for its ",
      { pair: 2 },
      ", though frustratingly ",
      { pair: 3 },
      ".",
    ],
    pairs: [
      {
        id: 1,
        original: "acoustic sanctuary",
        modality: "Image",
        expressed: "sleek gym silhouette",
      },
      {
        id: 2,
        original: "adaptive ambient architecture",
        modality: "Video",
        expressed: "effortless “boom-boom” dial",
      },
      {
        id: 3,
        original: "all day battery",
        modality: "Voice",
        expressed: "flat whenever you grab them",
      },
    ],
  },
  {
    id: "beauty",
    category: "Skincare",
    archetype: "Botanical apothecary hand wash",
    brandCopy:
      "Restoring skin equilibrium through aromatic plant extracts, laboratory rigour, and apothecary restraint.",
    refractionParagraph:
      "Feels like glamping at the sink, a garden scrub that never makes you sneeze, arriving as a bulk pack in plastic wrap.",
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
      ", a ",
      { pair: 2, text: "gritty daily scrub" },
      " delivered in ",
      { pair: 3, text: "plastic bound bottles" },
      ".",
    ],
    expressedSegments: [
      "Feels like ",
      { pair: 1 },
      ", a ",
      { pair: 2 },
      ", arriving as ",
      { pair: 3 },
      ".",
    ],
    pairs: [
      {
        id: 1,
        original: "aromatic plant extracts",
        modality: "Voice",
        expressed: "glamping at the sink",
      },
      {
        id: 2,
        original: "laboratory rigour",
        modality: "Video",
        expressed: "garden scrub that never makes you sneeze",
      },
      {
        id: 3,
        original: "apothecary restraint",
        modality: "Image",
        expressed: "a bulk pack in plastic wrap",
      },
    ],
  },
  {
    id: "saas",
    category: "B2B SaaS",
    archetype: "Connected team workspace",
    brandCopy:
      "A frictionless operating system with limitless customisation built for high velocity teams.",
    refractionParagraph:
      "A slow mobile obstacle course that turns into a workspace babysitting chore, ending in relief when you shut the laptop.",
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
      { pair: 2, text: "ongoing template upkeep" },
      ", driving ",
      { pair: 3, text: "fatigue toward simpler tools" },
      ".",
    ],
    expressedSegments: [
      "A ",
      { pair: 1 },
      " that turns into ",
      { pair: 2 },
      ", ending in ",
      { pair: 3 },
      ".",
    ],
    pairs: [
      {
        id: 1,
        original: "frictionless operating system",
        modality: "Video",
        expressed: "slow mobile obstacle course",
      },
      {
        id: 2,
        original: "limitless customisation",
        modality: "Image",
        expressed: "a workspace babysitting chore",
      },
      {
        id: 3,
        original: "high velocity teams",
        modality: "Voice",
        expressed: "relief when you shut the laptop",
      },
    ],
  },
];
