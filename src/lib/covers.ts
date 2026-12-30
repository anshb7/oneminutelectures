/**
 * Cover art is described by a small spec, not an image: which motif, which palette, and a variant.
 * The content pipeline picks a spec for every new lecture (lecture.cover); the lists here are closed and
 * mirrored in content-gen/src/omlgen/schema.py, so a generated spec can never be off-brand or unsafe.
 * COVERS below overrides a lecture's own spec; lectures with neither get one derived from their slug.
 */

import type { CSSProperties } from "react";

export type Palette = {
  bg: string;
  fg: string;
  accent: string;
  /** Background of the flipped panel, for light palettes whose near-black text color would read as a black bar. */
  deep?: string;
};

export const PALETTES = {
  // Deep, muted colors on the dark page. The names are kept because stored specs and the pipeline use them.
  paper: { bg: "#ece3d2", fg: "#1d1a16", accent: "#9c3212", deep: "#6b3420" },
  sand: { bg: "#d9ad94", fg: "#2b1714", accent: "#7d160d", deep: "#6a2a20" },
  ochre: { bg: "#d6a352", fg: "#141414", accent: "#141414", deep: "#5a3a12" },
  sky: { bg: "#a5bfcd", fg: "#10202b", accent: "#7f2006", deep: "#1f4258" },
  navy: { bg: "#28365f", fg: "#f4efe4", accent: "#e8b75a" },
  forest: { bg: "#214a39", fg: "#f4efe4", accent: "#e8b75a" },
  teal: { bg: "#1a4f4f", fg: "#f4efe4", accent: "#e8c069" },
  oxblood: { bg: "#742b28", fg: "#fbeee0", accent: "#ecbb63" },
  plum: { bg: "#46335c", fg: "#f3ebf7", accent: "#e3a5b8" },
} satisfies Record<string, Palette>;

/** The palette turned inside out, for a panel that should stand out from the ones around it. */
export const flipped = (p: Palette): Palette => ({ bg: p.deep ?? p.fg, fg: p.bg, accent: p.bg });

/** One step away from the palette's own background: a quieter panel in the same color. */
export const shaded = (p: Palette): Palette => ({ ...p, bg: `color-mix(in srgb, ${p.fg} 9%, ${p.bg})` });

/**
 * Colors for a panel and everything in it. The site's own color tokens are redefined inside the panel, so any
 * component (text-ink-2, border-rule, bg-paper…) takes the panel's colors without knowing about it.
 */
export function panelStyle(p: Palette): CSSProperties {
  const mix = (amount: number) => `color-mix(in srgb, ${p.fg} ${amount}%, ${p.bg})`;
  return {
    background: p.bg,
    color: p.fg,
    "--color-paper": p.bg,
    "--color-paper-2": mix(8),
    "--color-paper-3": mix(16),
    "--color-ink": p.fg,
    "--color-ink-2": mix(90),
    "--color-ink-3": mix(80),
    "--color-rule": mix(28),
    "--color-accent": p.accent,
    "--color-accent-soft": mix(18),
  } as CSSProperties;
}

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

const TINTS: PaletteName[] = ["teal", "ochre", "oxblood", "sky", "forest", "sand", "navy", "paper"];

/** Colors for things that aren't stories (series, topics), by their place in the list, so neighbours always differ. */
export const tint = (index: number): Palette => PALETTES[TINTS[Math.max(0, index) % TINTS.length]];
