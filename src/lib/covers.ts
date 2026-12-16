/**
 * Cover art is described by a small spec, not an image: which motif, which palette, and a variant.
 * The content pipeline picks a spec for every new lecture (lecture.cover); the lists here are closed and
 * mirrored in content-gen/src/omlgen/schema.py, so a generated spec can never be off-brand or unsafe.
 * COVERS below overrides a lecture's own spec; lectures with neither get one derived from their slug.
 */

export type Palette = { bg: string; fg: string; accent: string };

export const PALETTES = {
  // Graphite: the names are kept (stored specs and the pipeline use them), the colors are greys with
  // one amber accent. Ochre is the one amber cover, for a little variety in a grid.
  paper: { bg: "#2a2a2a", fg: "#e6e6e6", accent: "#f0b35a" },
  sand: { bg: "#262626", fg: "#e6e6e6", accent: "#f0b35a" },
  ochre: { bg: "#f0b35a", fg: "#141414", accent: "#141414" },
  sky: { bg: "#2e2e2e", fg: "#e6e6e6", accent: "#f0b35a" },
  navy: { bg: "#1f1f1f", fg: "#e6e6e6", accent: "#f0b35a" },
  forest: { bg: "#232323", fg: "#e6e6e6", accent: "#f0b35a" },
  teal: { bg: "#1c1c1c", fg: "#e6e6e6", accent: "#f0b35a" },
  oxblood: { bg: "#292929", fg: "#e6e6e6", accent: "#f0b35a" },
  plum: { bg: "#202020", fg: "#e6e6e6", accent: "#f0b35a" },
} satisfies Record<string, Palette>;

export type PaletteName = keyof typeof PALETTES;

/** Each motif stands for a kind of idea, so the pipeline can pick one from the lecture's concepts. */
export const MOTIFS = {
  grid: "Many parallel units with one lit path — parallelism, platforms built on hardware.",
  field: "A field of possibilities with only a few lit — scarcity, selectivity.",
  stack: "Layers stacked into a platform — infrastructure, building blocks, abstraction.",
  hub: "A hub with spokes and outer nodes — ecosystems, network effects, shared bases.",
  funnel: "Many inputs narrowing to one output — curation, limited assortment.",
  flow: "A line of stations with a pull signal looping back — lean operations, process.",
  lanes: "Parallel lanes, one moving fast — speed, responsiveness, supply chains.",
  loop: "A flywheel of three arcs — subscriptions, habits, reinforcing cycles.",
  repeat: "Identical units in rows — standardization, one type of everything.",
  bricks: "Studded bricks with gaps — modular systems, disciplined focus.",
  steady: "A flat line through a volatile one — stable pricing, consistency.",
  overlap: "Three overlapping circles, one highlighted — places, roles, positioning.",
  sidestep: "A rising race with one shape stepping aside — refusing to compete head-on.",
  few: "A few large tiles over many faint small ones — focus, a short product line.",
  threshold: "Bars against a cut-off line, one growing below it — filters, hurdle rates, missed shifts.",
  fork: "A path splitting, the promising branch left dashed — invention vs. profit, roads not taken.",
  topple: "A tall stack starting to tip — leaders falling, transitions.",
  balance: "A beam on a fulcrum with weight on each side — bargains, negotiation, risk sharing.",
  blueprint: "One dashed design copied out to many chips — licensing, neutral platforms.",
  pedestal: "One object raised on a column above plain ones — status, prestige, luxury, signalling.",
  parity: "The same object twice, with prices of different lengths — like-for-like comparison, exchange rates.",
  channels: "Goods reaching buyers directly or through shops on the way — distribution, middlemen, channels.",
  tokens: "Notes passed around a ring of people — money, credit, IOUs, trust.",
  merge: "Two streams joining into one — deals, partnerships, combining scale.",
  tiers: "Three options of rising size, one lit — tiered pricing, decoys, how choices are framed.",
  domino: "A row of tiles falling one after another — chain reactions, knock-on effects, cascades.",
  orbit: "Small bodies circling a large one — dependence on a dominant player.",
  maze: "Nested walls with one lit path to the centre — complexity, rules, finding a way through.",
  hourglass: "Sand running through an hourglass — timing, waiting, deadlines, patience.",
  iceberg: "A small tip above the water, a large mass below — hidden costs, invisible systems.",
  queue: "A line of people waiting at a door — demand, rationing, waiting, scarcity.",
  rings: "Concentric rings around a point — the neutral default.",
} as const;

export type MotifName = keyof typeof MOTIFS;

export interface CoverSpec {
  motif: MotifName;
  palette: PaletteName;
  /** Small integer that changes the arrangement within a motif (which item is lit, how many, …). */
  variant?: number;
}

/** Hand-assigned covers. These win over the spec stored on a lecture, so an editor can always override it. */
export const COVERS: Record<string, CoverSpec> = {
  "nvidia-cuda-switching-costs": { motif: "grid", palette: "forest" },
  "southwest-airlines-one-aircraft-type": { motif: "repeat", palette: "sky" },
  "lego-disciplined-innovation": { motif: "bricks", palette: "ochre" },
  "toyota-lean-production": { motif: "flow", palette: "paper" },
  "zara-responsive-supply-chain": { motif: "lanes", palette: "teal" },
  "amazon-prime-fee": { motif: "loop", palette: "navy" },
  "starbucks-third-place": { motif: "overlap", palette: "sand" },
  "walmart-everyday-low-pricing": { motif: "steady", palette: "sky", variant: 1 },
  "nintendo-graphics-race": { motif: "sidestep", palette: "oxblood" },
  "apple-product-line-focus": { motif: "few", palette: "paper", variant: 1 },
  "trader-joes-limited-assortment": { motif: "funnel", palette: "plum" },
  "aws-infrastructure-primitives": { motif: "stack", palette: "navy", variant: 1 },
  "intel-smartphone-margin-filter": { motif: "threshold", palette: "teal" },
  "android-open-platform-scale": { motif: "hub", palette: "forest", variant: 1 },
  "kodak-digital-profit-trap": { motif: "fork", palette: "oxblood", variant: 1 },
  "spotify-permission-bargain": { motif: "balance", palette: "plum" },
  "arm-chip-design-licensing": { motif: "blueprint", palette: "sand" },
  "nokia-platform-transition": { motif: "topple", palette: "navy" },
  // These five picked a motif another story already had; overridden so every cover is different.
  "veblen-goods-i-am-rich": { motif: "pedestal", palette: "oxblood" },
  "big-mac-index-currency-prices": { motif: "parity", palette: "sky", variant: 1 },
  "nike-direct-channel-risk": { motif: "channels", palette: "navy" },
  "irish-bank-strike-pubs": { motif: "tokens", palette: "forest", variant: 2 },
  "yahoo-microsoft-search-deal": { motif: "merge", palette: "plum" },
};

/** Covers drawn individually for the original hand-written lectures (see LectureCover). */
export const HAND_DRAWN: Record<string, Palette> = {
  "netflix-vs-blockbuster": PALETTES.navy,
  "nvidia-cuda-ecosystem": PALETTES.forest,
  "ikea-flat-pack-economics": PALETTES.sand,
  "ferrari-controlled-scarcity": PALETTES.oxblood,
  "costco-hot-dog-pricing": PALETTES.ochre,
};

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}

const PALETTE_NAMES = Object.keys(PALETTES) as PaletteName[];
const MOTIF_NAMES = Object.keys(MOTIFS) as MotifName[];

export const isMotif = (v: unknown): v is MotifName => typeof v === "string" && v in MOTIFS;
export const isPalette = (v: unknown): v is PaletteName => typeof v === "string" && v in PALETTES;

/** A lecture's stored spec, if it names a known motif and palette. Anything else is ignored, never an error. */
function storedSpec(cover: unknown): CoverSpec | undefined {
  if (typeof cover !== "object" || cover === null) return undefined;
  const { motif, palette, variant } = cover as Record<string, unknown>;
  if (!isMotif(motif) || !isPalette(palette)) return undefined;
  return { motif, palette, variant: typeof variant === "number" ? Math.abs(Math.trunc(variant)) % 4 : 0 };
}

/** The spec for a lecture: hand-assigned, else the one the pipeline stored, else a stable one derived from the slug. */
export function coverSpec(slug: string, cover?: unknown): CoverSpec {
  if (COVERS[slug]) return COVERS[slug];
  const stored = storedSpec(cover);
  if (stored) return stored;
  const h = hashString(slug);
  return {
    motif: MOTIF_NAMES[h % MOTIF_NAMES.length],
    palette: PALETTE_NAMES[(h >>> 8) % PALETTE_NAMES.length],
    variant: (h >>> 16) % 4,
  };
}

export function coverPalette(slug: string, cover?: unknown): Palette {
  return HAND_DRAWN[slug] ?? PALETTES[coverSpec(slug, cover).palette];
}
