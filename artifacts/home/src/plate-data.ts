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

export interface EmergentPhrase {
  phrase: string;
  sourceModality: "Voice / Prosody" | "Visual / Frame" | "Creator Verdict" | "Cultural Shorthand";
  whyStrange: string;
}

export interface Plate4Refraction {
  id: "audio" | "beauty" | "saas" | "finserv";
  category: string;
  videoCount: number;
  videoTokens: number;
  brandCopy: string;
  brandVoiceKept: readonly string[];
  retentionPct: number;
  smoothedPct: number;
  emergentPct: number;
  refractionParagraph: string;
  emergentPhrases: readonly EmergentPhrase[];
}

// Empirically generated via live gemini-4-hydrogen multimodal analysis over 8 real
// public YouTube creator videos (362,428 multimodal video tokens), anonymised by category.
export const PLATE4_REFRACTIONS: readonly Plate4Refraction[] = [
  {
    id: "audio",
    category: "Audio / Headphones",
    videoCount: 2,
    videoTokens: 223719,
    brandCopy:
      "Acoustic sanctuary engineered from precision-milled carbon drivers, adaptive ambient architecture, and studio-grade spatial clarity designed for discerning listeners.",
    brandVoiceKept: ["acoustic sanctuary", "adaptive ambient architecture", "spatial clarity"],
    retentionPct: 32,
    smoothedPct: 24,
    emergentPct: 44,
    refractionParagraph:
      "To an everyday buyer, this brand reads less like a clinical studio instrument and more like a sleek, weighty daily shield built for one-handed ‘boom-boom’ mode-switching at home or the gym. Behind the uncanny spatial immersion sits a strangely exposed wrap pouch, a 386g heft penalty, and the chronic frustration of picking them up only to find the battery flat again.",
    emergentPhrases: [
      {
        phrase: "boom-boom one-handed dial",
        sourceModality: "Voice / Prosody",
        whyStrange:
          "The creator repeatedly chants ‘boom-boom’ while miming single-handed presses on the top crown, contrasting effortless muscle memory with two-handed touchpad fumbling.",
      },
      {
        phrase: "anti-alien flat silhouette",
        sourceModality: "Cultural Shorthand",
        whyStrange:
          "Dismissing bulkier rivals as ‘bulgy alien earmuff looking things’, the creator frames this brand’s flush earcups as the gym-approved aesthetic uniform.",
      },
      {
        phrase: "exposed-mesh bag-chuck durability",
        sourceModality: "Visual / Frame",
        whyStrange:
          "He snaps the slim magnetic flap over only the earcups, leaving the knit headband uncovered while demonstrating how casually he throws it into a backpack.",
      },
      {
        phrase: "chronically flat standby battery",
        sourceModality: "Voice / Prosody",
        whyStrange:
          "His tone drops into candid exasperation as he admits the headset is ‘usually drained of battery’ whenever he picks it up—quietly undercutting the 20-hour spec sheet.",
      },
    ],
  },
  {
    id: "beauty",
    category: "Beauty / Skincare",
    videoCount: 2,
    videoTokens: 46069,
    brandCopy:
      "Botanical formulations crafted with laboratory rigour and sensory restraint — restoring skin equilibrium through aromatic plant extracts and apothecary architecture.",
    brandVoiceKept: ["sensory restraint", "aromatic plant extracts", "apothecary architecture"],
    retentionPct: 25,
    smoothedPct: 40,
    emergentPct: 35,
    refractionParagraph:
      "Through creator lenses, this brand lands like glamping at the bathroom sink—a shrink-wrapped bulk pack of amber bottles that smells less like a perfumery and more like scrubbing garden soil off your knuckles with gritty pumice. Real buyers celebrate it with a cheeky chef’s-kiss simply because it leaves hands soft without triggering a sneezing fit.",
    emergentPhrases: [
      {
        phrase: "glamping at the sink",
        sourceModality: "Cultural Shorthand",
        whyStrange:
          "Sniffing the woodsy lather mid-wash, the creator giggles that it feels like going camping before immediately upgrading the verdict to glamping.",
      },
      {
        phrase: "ooh la la label theatre",
        sourceModality: "Voice / Prosody",
        whyStrange:
          "Reading the solemn bilingual packaging copy aloud, the creator drops into an amused, playful coo that punctures the brand’s serious tone.",
      },
      {
        phrase: "sneeze-proof garden scrub",
        sourceModality: "Creator Verdict",
        whyStrange:
          "A fragrance-sensitive reviewer praises the soap for not making her sneeze like synthetic florals, while her partner tests the pumice grit as a post-gardening scrub.",
      },
      {
        phrase: "shrink-wrapped apothecary bulk",
        sourceModality: "Visual / Frame",
        whyStrange:
          "Before the minimalist aesthetic can breathe, three dark bottles sit bound in crinkly commercial plastic wrap beside an ordinary chrome tap.",
      },
    ],
  },
  {
    id: "saas",
    category: "B2B SaaS",
    videoCount: 2,
    videoTokens: 64145,
    brandCopy:
      "Your connected workspace where wikis, docs, and projects converge into a frictionless operating system for high-velocity teams.",
    brandVoiceKept: ["connected workspace", "wikis, docs, and projects"],
    retentionPct: 25,
    smoothedPct: 20,
    emergentPct: 55,
    refractionParagraph:
      "At a desk, this brand feels like an intoxicating architectural playground for linked databases, yet its obsessive customisation quickly mutates into an unpaid admin chore where you spend more energy tending nested pages than doing actual work. On mobile, that brilliance curdles into 30-second loading stalls, driving weary creators to snap their laptops shut in relief.",
    emergentPhrases: [
      {
        phrase: "workspace babysitting chore",
        sourceModality: "Cultural Shorthand",
        whyStrange:
          "Scrolling sprawling colour-coded trackers with a visible frown, the creator reframes limitless customisation from superpower into daily maintenance.",
      },
      {
        phrase: "actively trying to fight you",
        sourceModality: "Voice / Prosody",
        whyStrange:
          "Delivered with an incredulous laugh and sharp hand gestures as he mimics tapping through three nested menus just to format a mobile toggle.",
      },
      {
        phrase: "laptop-shutting relief",
        sourceModality: "Visual / Frame",
        whyStrange:
          "Repeated shots of gently closing the laptop lid to smile at a blank paper notebook cast the software as exhausting digital clutter to escape from.",
      },
      {
        phrase: "an obstacle course",
        sourceModality: "Creator Verdict",
        whyStrange:
          "The creator deadpans that logging one quick task mid-walk means enduring a 30-second load, hunting the right database, and picking a template.",
      },
    ],
  },
  {
    id: "finserv",
    category: "Finserv / Banking",
    videoCount: 2,
    videoTokens: 28495,
    brandCopy:
      "Borderless financial infrastructure built for radical transparency — empowering global citizens to move money instantly at the true exchange rate.",
    brandVoiceKept: ["move money", "exchange rate", "global citizens"],
    retentionPct: 28,
    smoothedPct: 34,
    emergentPct: 38,
    refractionParagraph:
      "Through creator tutorials, this brand feels less like radical financial infrastructure and more like a heavily blurred desktop currency calculator sandwiched between rehearsed affiliate-link plugs. Across static walkthroughs, it reads as sterile backend plumbing for freelancers and remittance senders rather than a warm everyday wallet.",
    emergentPhrases: [
      {
        phrase: "affiliate-link tutorial fodder",
        sourceModality: "Voice / Prosody",
        whyStrange:
          "The narrator bookends the walkthrough with a brisk, rehearsed referral plug, making borderless finance sound like a generic YouTube side-hustle.",
      },
      {
        phrase: "blurred-out remittance spreadsheet",
        sourceModality: "Visual / Frame",
        whyStrange:
          "Every real balance and transaction row sits under heavy blur while a red notice admits the live calculator cannot show arrival times or fees.",
      },
      {
        phrase: "freelancer-only currency plumbing",
        sourceModality: "Creator Verdict",
        whyStrange:
          "Creators bluntly split the category into fun domestic wallets versus this brand’s clinical, specialised utility for overseas contractors.",
      },
      {
        phrase: "pesky-fee jetsetter shield",
        sourceModality: "Cultural Shorthand",
        whyStrange:
          "An echoey bedroom voiceover reduces cross-border infrastructure to holiday budgeting paired with a crossed-out bank clip-art icon.",
      },
    ],
  },
];
