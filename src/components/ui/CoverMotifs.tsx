import type { ReactElement } from "react";
import type { CoverSpec, MotifName, Palette } from "@/lib/covers";

/**
 * The motif library. Every motif draws into a 400×300 viewBox and keeps its subject inside the
 * central ~260×220 area, so it survives both wide cards and tall phone frames.
 * Pure SVG, no text, no logos: safe to fill from a generated spec.
 */

type Props = { p: Palette; v: number; rand: () => number };

/** Small deterministic PRNG (mulberry32), so a slug always draws the same picture. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rounded so server and browser (whose trig can differ in the last digit) produce identical markup. */
const r2 = (n: number) => Math.round(n * 100) / 100;

const pt = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r2(cx + r * Math.cos(a)), r2(cy + r * Math.sin(a))] as const;
};

const MOTIFS: Record<MotifName, (props: Props) => ReactElement> = {
  // Parallel cores, a lit band running through them.
  grid: ({ p, v }) => {
    const cells = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 14; c++) {
        const lit = v % 2 === 0 ? Math.abs(r - (c * 9) / 14 + 1) < 1.1 : r >= 3 && r <= 5 && c >= 5 && c <= 8;
        cells.push(
          <rect key={`${r}-${c}`} x={53 + c * 21} y={58 + r * 21} width="13" height="13" rx="2"
            fill={lit ? p.accent : "none"} stroke={lit ? p.accent : p.fg} strokeOpacity={lit ? 1 : 0.35} />,
        );
      }
    }
    return <g strokeWidth="1">{cells}</g>;
  },

  // Many possibilities, few made.
  field: ({ p, v, rand }) => {
    const lit = new Set<number>();
    while (lit.size < 6 + v * 2) lit.add(Math.floor(rand() * 84));
    const dots = [];
    for (let k = 0; k < 84; k++) {
      const on = lit.has(k);
      dots.push(
        <circle key={k} cx={68 + (k % 12) * 24} cy={78 + Math.floor(k / 12) * 24} r="6"
          fill={on ? p.accent : "none"} stroke={on ? p.accent : p.fg} strokeOpacity={on ? 1 : 0.3} />,
      );
    }
    return <g strokeWidth="1">{dots}</g>;
  },

  // Layers of a platform, the top one lit, small blocks built on it.
  stack: ({ p, v }) => {
    const layers = 4;
    return (
      <g strokeWidth="1.5" stroke={p.fg} fill="none">
        {Array.from({ length: layers }, (_, i) => {
          const y = 222 - i * 36;
          const top = i === layers - 1;
          return (
            <path key={i} d={`M100 ${y} L250 ${y} L300 ${y - 30} L150 ${y - 30} Z`}
              fill={top ? p.accent : p.fg} fillOpacity={top ? 0.9 : 0.04 + i * 0.03}
              stroke={top ? p.accent : p.fg} strokeOpacity={0.35 + i * 0.15} />
          );
        })}
        {Array.from({ length: 3 + (v % 2) }, (_, i) => (
          <rect key={i} x={158 + i * 30} y={96 - (i % 2) * 12} width="18" height="18" rx="2" strokeOpacity="0.8" />
        ))}
      </g>
    );
  },

  // A shared base with spokes, and an outer ring of things built on it.
  hub: ({ p, v }) => {
    const n = 8 + (v % 3) * 2;
    return (
      <g stroke={p.fg} strokeWidth="1.25">
        {Array.from({ length: n }, (_, i) => {
          const deg = (360 / n) * i;
          const [x1, y1] = pt(200, 150, 70, deg);
          const [x2, y2] = pt(200, 150, 118, deg + 180 / n);
          const [x3, y3] = pt(200, 150, 118, deg - 180 / n);
          return (
            <g key={i}>
              <line x1="200" y1="150" x2={x1} y2={y1} strokeOpacity="0.55" />
              <line x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity="0.25" />
              <line x1={x1} y1={y1} x2={x3} y2={y3} strokeOpacity="0.25" />
              <circle cx={x1} cy={y1} r="7" fill={p.bg} />
              <circle cx={x2} cy={y2} r="3.5" fill={p.fg} fillOpacity="0.5" stroke="none" />
            </g>
          );
        })}
        <circle cx="200" cy="150" r="24" fill={p.accent} stroke="none" />
      </g>
    );
  },

  // Many lines in, one out.
  funnel: ({ p, v }) => {
    const n = 13 + v;
    return (
      <g fill="none" strokeWidth="1.25">
        {Array.from({ length: n }, (_, i) => {
          const y = 52 + (196 / (n - 1)) * i;
          return <path key={i} d={`M58 ${y} C150 ${y}, 170 150, 228 150`} stroke={p.fg} strokeOpacity="0.32" />;
        })}
        <path d="M228 150 H338" stroke={p.accent} strokeWidth="3" />
        <path d="M326 140 L340 150 L326 160" stroke={p.accent} strokeWidth="3" />
        <circle cx="228" cy="150" r="7" fill={p.accent} />
      </g>
    );
  },

  // Stations on a line; a pull signal loops back from the end.
  flow: ({ p, v }) => {
    const xs = [72, 136, 200, 264, 328];
    const lit = 1 + (v % 3);
    return (
      <g fill="none" stroke={p.fg} strokeWidth="1.5">
        <path d="M60 170 H340" strokeOpacity="0.4" />
        {xs.map((x, i) => (
          <rect key={x} x={x - 17} y="153" width="34" height="34" rx="3"
            fill={i === lit ? p.accent : p.bg} stroke={i === lit ? p.accent : p.fg} />
        ))}
        {xs.slice(0, -1).map((x) => (
          <path key={x} d={`M${x + 25} 164 l6 6 -6 6`} strokeOpacity="0.6" />
        ))}
        <path d="M328 145 C328 70, 72 70, 72 145" stroke={p.accent} strokeDasharray="5 6" />
        <path d="M64 136 L72 147 L80 136" stroke={p.accent} />
      </g>
    );
  },

  // Slow lanes of dots, one fast lane.
  lanes: ({ p, v }) => {
    const fast = 2 + (v % 2);
    return (
      <g strokeWidth="1.5" fill="none">
        {[0, 1, 2, 3, 4].map((i) => {
          const y = 78 + i * 36;
          if (i === fast)
            return (
              <g key={i} stroke={p.accent}>
                <path d={`M60 ${y} H332`} strokeWidth="3" />
                <path d={`M320 ${y - 10} L336 ${y} L320 ${y + 10}`} strokeWidth="3" />
              </g>
            );
          return (
            <g key={i}>
              <path d={`M60 ${y} H340`} stroke={p.fg} strokeOpacity="0.18" />
              {Array.from({ length: 4 + ((i + v) % 3) }, (_, k) => (
                <circle key={k} cx={70 + k * 30} cy={y} r="5" fill={p.fg} fillOpacity="0.55" />
              ))}
            </g>
          );
        })}
      </g>
    );
  },

  // A flywheel: three arcs with arrowheads, one lit.
  loop: ({ p, v }) => {
    const r = 92;
    const lit = v % 3;
    return (
      <g fill="none" strokeWidth="2.5" strokeLinecap="round">
        {[0, 1, 2].map((i) => {
          const start = i * 120 + 10;
          const end = i * 120 + 105;
          const [x1, y1] = pt(200, 150, r, start);
          const [x2, y2] = pt(200, 150, r, end);
          const [ax, ay] = pt(200, 150, r + 12, end - 9);
          const [bx, by] = pt(200, 150, r - 12, end - 9);
          const c = i === lit ? p.accent : p.fg;
          return (
            <g key={i} stroke={c} strokeOpacity={i === lit ? 1 : 0.7}>
              <path d={`M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`} strokeWidth={i === lit ? 5 : 2.5} />
              <path d={`M${ax} ${ay} L${x2} ${y2} L${bx} ${by}`} />
            </g>
          );
        })}
        <circle cx="200" cy="150" r="34" stroke={p.fg} strokeOpacity="0.3" strokeWidth="1.25" />
        <circle cx="200" cy="150" r="6" fill={p.fg} stroke="none" />
      </g>
    );
  },

  // Identical units in rows: one type of everything.
  repeat: ({ p, v }) => {
    const lit = 7 + (v % 3);
    const units = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const k = r * 5 + c;
        const on = k === lit;
        units.push(
          <g key={k} transform={`translate(${80 + c * 60} ${90 + r * 60})`} stroke={on ? p.accent : p.fg} strokeOpacity={on ? 1 : 0.6}>
            <path d="M0 -18 V18" strokeWidth={on ? 3 : 2} />
            <path d="M-20 4 L0 -6 L20 4" />
            <path d="M-8 16 L0 12 L8 16" />
          </g>,
        );
      }
    }
    return <g fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{units}</g>;
  },

  // Studded bricks; some removed, one lit.
  bricks: ({ p, rand }) => {
    const out = [];
    let litDone = false;
    for (let r = 0; r < 4; r++) {
      const cols = 5 - (r % 2);
      for (let c = 0; c < cols; c++) {
        const x = 76 + c * 52 + (r % 2) * 26;
        const y = 210 - r * 34;
        const missing = r > 0 && rand() < 0.22;
        if (missing) {
          out.push(<rect key={`${r}-${c}`} x={x} y={y} width="48" height="26" rx="2" fill="none" stroke={p.fg} strokeOpacity="0.25" strokeDasharray="3 4" />);
          continue;
        }
        const on = !litDone && r === 2 && c === 1;
        if (on) litDone = true;
        out.push(
          <g key={`${r}-${c}`} fill={on ? p.accent : p.fg} fillOpacity={on ? 1 : 0.1} stroke={on ? p.accent : p.fg} strokeOpacity={on ? 1 : 0.7}>
            <rect x={x + 9} y={y - 6} width="10" height="6" rx="1" />
            <rect x={x + 29} y={y - 6} width="10" height="6" rx="1" />
            <rect x={x} y={y} width="48" height="26" rx="2" />
          </g>,
        );
      }
    }
    return <g strokeWidth="1.25">{out}</g>;
  },

  // Promotions spike up and down; one price holds steady.
  steady: ({ p, rand }) => {
    let d = "M50 150";
    for (let x = 70; x <= 350; x += 20) d += ` L${x} ${r2(150 + (rand() * 2 - 1) * (x % 40 === 30 ? 70 : 30))}`;
    return (
      <g fill="none" strokeLinejoin="round">
        <path d={d} stroke={p.fg} strokeOpacity="0.35" strokeWidth="1.5" />
        <path d="M50 162 H350" stroke={p.accent} strokeWidth="4" strokeLinecap="round" />
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={`M${60 + i * 20} 250 v8`} stroke={p.fg} strokeOpacity="0.4" />
        ))}
        <path d="M50 250 H350" stroke={p.fg} strokeOpacity="0.4" />
      </g>
    );
  },

  // Three circles; the third one (not home, not work) highlighted.
  overlap: ({ p, v }) => {
    const centers: [number, number][] = [[160, 178], [240, 178], [200, 110]];
    const lit = 2 - (v % 3);
    return (
      <g strokeWidth="1.5">
        <circle cx={centers[lit][0]} cy={centers[lit][1]} r="72" fill={p.accent} fillOpacity="0.85" />
        {/* Outlines drawn over the fill so the overlaps stay readable. */}
        {centers.map(([cx, cy], i) =>
          i === lit ? null : <circle key={`o${i}`} cx={cx} cy={cy} r="72" fill="none" stroke={p.fg} strokeOpacity="0.6" />,
        )}
        <circle cx="200" cy="155" r="5" fill={p.fg} />
      </g>
    );
  },

  // Bars racing upward; one shape steps out of the race.
  sidestep: ({ p }) => (
    <g strokeWidth="1.5">
      {[0, 1, 2, 3, 4].map((i) => {
        const h = 50 + i * 34;
        return <rect key={i} x={62 + i * 38} y={240 - h} width="26" height={h} rx="2" fill={p.fg} fillOpacity={0.05 + i * 0.04} stroke={p.fg} strokeOpacity="0.55" />;
      })}
      <path d="M62 250 H260" stroke={p.fg} strokeOpacity="0.4" />
      <path d="M262 214 C290 214, 296 196, 312 196" fill="none" stroke={p.accent} strokeDasharray="4 5" />
      <circle cx="330" cy="196" r="26" fill={p.accent} />
    </g>
  ),

  // A few large tiles over many faint small ones.
  few: ({ p, v }) => {
    const small = [];
    for (let r = 0; r < 10; r++) for (let c = 0; c < 15; c++) small.push(<rect key={`${r}-${c}`} x={22 + c * 25} y={24 + r * 26} width="12" height="12" rx="2" />);
    const lit = v % 4;
    return (
      <g>
        <g fill="none" stroke={p.fg} strokeOpacity="0.14">{small}</g>
        {[0, 1, 2, 3].map((i) => {
          const x = 132 + (i % 2) * 72;
          const y = 82 + Math.floor(i / 2) * 72;
          return <rect key={i} x={x} y={y} width="60" height="60" rx="10" fill={i === lit ? p.accent : p.bg} stroke={i === lit ? p.accent : p.fg} strokeWidth="1.75" />;
        })}
      </g>
    );
  },

  // Opportunities measured against a cut-off; the one that matters grows below it.
  threshold: ({ p, rand }) => {
    const bars = Array.from({ length: 11 }, (_, i) => (i === 8 ? 70 : r2(40 + rand() * 150)));
    return (
      <g strokeWidth="1.5">
        {bars.map((h, i) => {
          const above = h > 120;
          const lit = i === 8;
          return <rect key={i} x={70 + i * 24} y={240 - h} width="14" height={h} rx="2"
            fill={lit ? p.accent : p.fg} fillOpacity={lit ? 1 : above ? 0.55 : 0.15} stroke="none" />;
        })}
        <path d="M268 160 v-34 M260 134 l8 -8 8 8" fill="none" stroke={p.accent} />
        <path d="M56 120 H344" stroke={p.fg} strokeDasharray="6 5" />
        <path d="M56 246 H344" stroke={p.fg} strokeOpacity="0.4" />
      </g>
    );
  },

  // One road splits: the promising branch stays dashed, the familiar one is taken — and falls.
  fork: ({ p }) => (
    <g fill="none" strokeLinecap="round">
      <path d="M50 170 H170" stroke={p.fg} strokeWidth="3" />
      <path d="M170 170 C230 170, 240 70, 340 64" stroke={p.accent} strokeWidth="3" strokeDasharray="2 9" />
      <path d="M170 170 C240 170, 270 186, 340 232" stroke={p.fg} strokeWidth="3" />
      <circle cx="170" cy="170" r="7" fill={p.fg} />
      <circle cx="340" cy="64" r="9" fill="none" stroke={p.accent} strokeWidth="2" />
      <path d="M328 218 L341 233 L322 238" stroke={p.fg} strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  ),

  // A tall stack starting to tip.
  topple: ({ p }) => (
    <g strokeWidth="1.5">
      <path d="M90 250 H310" stroke={p.fg} strokeOpacity="0.4" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const lit = i === 5;
        const x = r2(160 + i * i * 2.6);
        const y = 220 - i * 32;
        return (
          <rect key={i} x={x} y={y} width="80" height="28" rx="2" transform={`rotate(${i * 2.4} ${x + 40} ${y + 14})`}
            fill={lit ? p.accent : p.fg} fillOpacity={lit ? 1 : 0.08 + i * 0.03} stroke={lit ? p.accent : p.fg} strokeOpacity="0.7" />
        );
      })}
      <path d="M296 60 q22 10 26 34" fill="none" stroke={p.accent} strokeDasharray="3 5" />
    </g>
  ),

  // A beam on a fulcrum: many small pieces on one side, one large weight on the other.
  balance: ({ p }) => (
    <g strokeWidth="1.75" stroke={p.fg} fill="none">
      <path d="M200 160 L178 238 H222 Z" fill={p.fg} fillOpacity="0.1" />
      <path d="M150 238 H250" strokeOpacity="0.5" />
      <g transform="rotate(6 200 160)">
        <path d="M70 160 H330" strokeWidth="3" />
        <path d="M100 160 v-12 M300 160 v-12" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={74 + (i % 3) * 18} y={130 - Math.floor(i / 3) * 18} width="14" height="14" rx="2" fill={p.fg} fillOpacity="0.25" />
        ))}
        <circle cx="300" cy="118" r="28" fill={p.accent} stroke="none" />
      </g>
      <circle cx="200" cy="160" r="5" fill={p.fg} stroke="none" />
    </g>
  ),

  // One design, licensed out to many chips.
  blueprint: ({ p, v }) => {
    const out: [number, number][] = [[78, 78], [322, 78], [58, 150], [342, 150], [78, 222], [322, 222]];
    const lit = v % out.length;
    return (
      <g strokeWidth="1.5" fill="none">
        {out.map(([x, y], i) => (
          <line key={`l${i}`} x1="200" y1="150" x2={x} y2={y} stroke={p.fg} strokeOpacity="0.3" strokeDasharray="3 4" />
        ))}
        <rect x="150" y="100" width="100" height="100" rx="6" fill={p.bg} stroke={p.fg} strokeDasharray="6 4" />
        {[0, 1, 2].map((i) => (
          <g key={i} stroke={p.fg} strokeOpacity="0.45">
            <path d={`M${170 + i * 30} 112 V188`} />
            <path d={`M162 ${130 + i * 20} H238`} />
          </g>
        ))}
        {out.map(([x, y], i) => (
          <rect key={i} x={x - 15} y={y - 15} width="30" height="30" rx="4" fill={i === lit ? p.accent : p.fg} fillOpacity={i === lit ? 1 : 0.85} stroke="none" />
        ))}
      </g>
    );
  },

  rings: ({ p }) => (
    <g fill="none" stroke={p.fg} strokeWidth="1.25">
      {[40, 70, 100, 130].map((r) => (
        <circle key={r} cx="200" cy="150" r={r} opacity={1 - r / 180} />
      ))}
      <circle cx="200" cy="150" r="8" fill={p.accent} stroke="none" />
    </g>
  ),
};

export function MotifArt({ spec, p, seed }: { spec: CoverSpec; p: Palette; seed: number }) {
  const draw = MOTIFS[spec.motif] ?? MOTIFS.rings;
  // Called as a function (not rendered as a component) so each render gets a fresh generator from the seed:
  // the picture is then identical on the server, the client, and React's repeated dev renders.
  return draw({ p, v: spec.variant ?? 0, rand: rng(seed) });
}
