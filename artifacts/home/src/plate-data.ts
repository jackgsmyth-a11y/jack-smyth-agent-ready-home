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
  num: "01" | "02" | "03" | "04";
  layerName: "Image" | "Voice" | "Video" | "Text";
  headline: string;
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
    num: "01",
    layerName: "Image",
    headline: "Brief the setting, not just the logo.",
    line: "Facial expression, posture, and ordinary surroundings signal conviction before a word is read.",
    cells: SCATTERED.image,
  },
  {
    id: "voice",
    num: "02",
    layerName: "Voice",
    headline: "Listen for hesitation and sincerity.",
    line: "Intonation, pace, and subtle sarcasm tell a model whether praise is earned or rehearsed.",
    cells: SCATTERED.voice,
  },
  {
    id: "video",
    num: "03",
    layerName: "Video",
    headline: "Fund proof in motion, not extra gloss.",
    line: "How a creator handles a product in real time carries context scripted polish never can.",
    cells: SCATTERED.video,
  },
  {
    id: "text",
    num: "04",
    layerName: "Text",
    headline: "Structure verdicts models can lift.",
    line: "Direct buyer questions, chapters, and plain spoken comparisons turn video into an answer.",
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

// Balanced, nuanced examples showing how brand meaning refracts into fresh,
// culturally resonant expression through multimodal perception. Zero em dashes.
export const PLATE4_REFRACTIONS: readonly Plate4Refraction[] = [
  {
    id: "audio",
    category: "Headphones",
    archetype: "Flagship noise cancelling audio",
    brandCopy:
      "An acoustic sanctuary with adaptive ambient architecture and precision spatial engineering.",
    refractionParagraph:
      "A sleek daily uniform loved for its one touch silence dial that turns noisy commutes into quiet focus.",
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
      "An ",
      { pair: 1, text: "everyday visual uniform" },
      " prized for ",
      { pair: 2, text: "single hand mode switching" },
      " and ",
      { pair: 3, text: "effortless calm in loud spaces" },
      ".",
    ],
    expressedSegments: [
      "A ",
      { pair: 1 },
      " loved for its ",
      { pair: 2 },
      " that turns ",
      { pair: 3 },
      ".",
    ],
    pairs: [
      {
        id: 1,
        original: "acoustic sanctuary",
        modality: "Image",
        expressed: "sleek daily uniform",
      },
      {
        id: 2,
        original: "adaptive ambient architecture",
        modality: "Video",
        expressed: "one touch silence dial",
      },
      {
        id: 3,
        original: "precision spatial engineering",
        modality: "Voice",
        expressed: "noisy commutes into quiet focus",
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
      "Feels like glamping at the sink, a gentle scrub after gardening that brings quiet luxury for guests.",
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
      ", ",
      { pair: 2, text: "gentle botanical grit" },
      ", and ",
      { pair: 3, text: "a subtle hospitality signal at the sink" },
      ".",
    ],
    expressedSegments: [
      "Feels like ",
      { pair: 1 },
      ", a ",
      { pair: 2 },
      " that brings ",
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
        expressed: "gentle scrub after gardening",
      },
      {
        id: 3,
        original: "apothecary restraint",
        modality: "Image",
        expressed: "quiet luxury for guests",
      },
    ],
  },
  {
    id: "saas",
    category: "B2B SaaS",
    archetype: "Connected team workspace",
    brandCopy:
      "A connected enterprise workspace with modular database architecture built for cross functional velocity.",
    refractionParagraph:
      "A calm creative cockpit built like digital Lego for thinkers that replaces messy slide decks.",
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
      "Used as ",
      { pair: 1, text: "a personal creative studio" },
      " with ",
      { pair: 2, text: "shareable building blocks" },
      " that keep ",
      { pair: 3, text: "small teams aligned without meetings" },
      ".",
    ],
    expressedSegments: [
      "A ",
      { pair: 1 },
      " built like ",
      { pair: 2 },
      " that ",
      { pair: 3 },
      ".",
    ],
    pairs: [
      {
        id: 1,
        original: "connected enterprise workspace",
        modality: "Image",
        expressed: "calm creative cockpit",
      },
      {
        id: 2,
        original: "modular database architecture",
        modality: "Video",
        expressed: "digital Lego for thinkers",
      },
      {
        id: 3,
        original: "cross functional velocity",
        modality: "Voice",
        expressed: "replaces messy slide decks",
      },
    ],
  },
];
