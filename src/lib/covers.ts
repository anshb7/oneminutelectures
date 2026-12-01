/**
 * Cover art is described by a small spec, not an image: which motif, which palette, and a variant.
 * The content pipeline picks a spec for every new lecture (lecture.cover); the lists here are closed and
 * mirrored in content-gen/src/omlgen/schema.py, so a generated spec can never be off-brand or unsafe.
 * COVERS below overrides a lecture's own spec; lectures with neither get one derived from their slug.
 */

export type Palette = { bg: string; fg: string; accent: string };

export const PALETTES = {
  paper: { bg: "#e6ddcb", fg: "#1c1b19", accent: "#a8361b" },
  sand: { bg: "#d8c9ad", fg: "#2a2723", accent: "#a8361b" },
  ochre: { bg: "#e3c98f", fg: "#22201c", accent: "#8c2f1a" },
  sky: { bg: "#c9d6d8", fg: "#1d2526", accent: "#b5482a" },
  navy: { bg: "#24303d", fg: "#efe6d4", accent: "#d9744f" },
  forest: { bg: "#2d3529", fg: "#e9e4d3", accent: "#c8b35a" },
  teal: { bg: "#1f3a3d", fg: "#e6efe9", accent: "#e0a458" },
  oxblood: { bg: "#4e1f1c", fg: "#f0e3d2", accent: "#e7b85c" },
  plum: { bg: "#33294a", fg: "#ece4f2", accent: "#e39a6f" },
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
};

/** Covers drawn individually for the original hand-written lectures (see LectureCover). */
export const HAND_DRAWN: Record<string, Palette> = {
  "netflix-vs-blockbuster": PALETTES.navy,
  "nvidia-cuda-ecosystem": PALETTES.forest,
  "ikea-flat-pack-economics": PALETTES.sand,
  "ferrari-controlled-scarcity": PALETTES.oxblood,
  "costco-hot-dog-pricing": { bg: "#e8dcc4", fg: "#1f1d1a", accent: "#a8361b" },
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
