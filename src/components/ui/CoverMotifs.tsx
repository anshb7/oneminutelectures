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

  // One object raised on a column above plain ones.
  pedestal: ({ p, v }) => (
    <g strokeWidth="1.5">
      <path d="M60 246 H340" stroke={p.fg} strokeOpacity="0.4" />
      {[72, 98, 124, 260, 286, 312].map((x) => (
        <rect key={x} x={x} y="226" width="18" height="18" rx="2" fill={p.fg} fillOpacity="0.2" stroke={p.fg} strokeOpacity="0.45" />
      ))}
      <rect x="178" y="122" width="44" height="116" fill={p.fg} fillOpacity="0.08" stroke={p.fg} strokeOpacity="0.6" />
      <rect x="168" y="112" width="64" height="10" rx="1" fill={p.bg} stroke={p.fg} strokeOpacity="0.7" />
      <rect x="164" y="238" width="72" height="8" rx="1" fill={p.bg} stroke={p.fg} strokeOpacity="0.7" />
      {Array.from({ length: 2 + (v % 2) }, (_, i) => (
        <circle key={i} cx="200" cy="74" r={32 + i * 14} fill="none" stroke={p.accent} strokeOpacity={0.5 - i * 0.15} strokeDasharray={i ? "3 5" : undefined} />
      ))}
      <path d="M200 50 L224 74 L200 98 L176 74 Z" fill={p.accent} stroke="none" />
    </g>
  ),

  // The same thing twice, with prices of different lengths beneath.
  parity: ({ p, v }) => {
    const long = v % 2;
    return (
      <g strokeWidth="1.5" fill="none">
        {[130, 270].map((cx, i) => (
          <g key={cx} stroke={p.fg} strokeOpacity="0.75">
            <rect x={cx - 42} y="74" width="84" height="84" rx="12" fill={p.fg} fillOpacity="0.06" />
            <circle cx={cx} cy="116" r="22" />
            <path d={`M${cx - 22} 116 H${cx + 22}`} strokeOpacity="0.4" />
            <rect x={cx - 42} y="192" width={i === long ? 84 : 40} height="12" rx="3"
              fill={i === long ? p.accent : p.fg} fillOpacity={i === long ? 1 : 0.35} stroke="none" />
          </g>
        ))}
        <path d="M188 108 H212 M188 124 H212" stroke={p.fg} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M80 230 H320" stroke={p.fg} strokeOpacity="0.3" strokeDasharray="4 5" />
      </g>
    );
  },

  // Goods reaching buyers directly, or through shops on the way.
  channels: ({ p, v }) => {
    const direct = v % 2 === 0;
    const route = (lit: boolean) => ({ stroke: lit ? p.accent : p.fg, strokeOpacity: lit ? 1 : 0.5, strokeWidth: lit ? 3 : 1.5 });
    return (
      <g fill="none">
        <path d="M100 150 C150 150, 160 82, 200 82 C240 82, 250 150, 300 150" {...route(!direct)} />
        <path d="M100 150 C150 150, 160 218, 200 218 C240 218, 250 150, 300 150" {...route(false)} />
        <path d="M100 150 H300" {...route(direct)} strokeDasharray={direct ? "2 8" : "3 6"} strokeLinecap="round" />
        {[82, 218].map((y) => (
          <g key={y} stroke={p.fg} strokeWidth="1.5">
            <rect x="182" y={y - 18} width="36" height="30" rx="2" fill={p.bg} />
            <path d={`M178 ${y - 18} L200 ${y - 34} L222 ${y - 18}`} />
          </g>
        ))}
        <rect x="62" y="132" width="36" height="36" rx="4" fill={p.accent} />
        {[[316, 134], [330, 158], [312, 172]].map(([cx, cy]) => (
          <circle key={cx + cy} cx={cx} cy={cy} r="9" fill={p.fg} fillOpacity="0.8" />
        ))}
      </g>
    );
  },

  // Notes passed hand to hand around a ring of people.
  tokens: ({ p, v }) => {
    const n = 6;
    const lit = v % n;
    const at = (k: number) => [r2(200 + 128 * Math.cos((k / n) * 2 * Math.PI - Math.PI / 2)), r2(150 + 84 * Math.sin((k / n) * 2 * Math.PI - Math.PI / 2))] as const;
    return (
      <g strokeWidth="1.5">
        <ellipse cx="200" cy="150" rx="128" ry="84" fill="none" stroke={p.fg} strokeOpacity="0.25" strokeDasharray="3 6" />
        {Array.from({ length: n }, (_, k) => {
          const [x, y] = at(k);
          const [mx, my] = at(k + 0.5);
          const deg = r2(((k + 0.5) / n) * 360);
          const on = k === lit;
          return (
            <g key={k}>
              <circle cx={x} cy={y} r="13" fill={p.bg} stroke={p.fg} strokeOpacity="0.75" />
              <circle cx={x} cy={y} r="4" fill={p.fg} fillOpacity="0.6" stroke="none" />
              <g transform={`translate(${mx} ${my}) rotate(${deg})`}>
                <rect x="-15" y="-9" width="30" height="18" rx="2" fill={on ? p.accent : p.bg} stroke={on ? p.accent : p.fg} strokeOpacity="0.8" />
                <path d="M-8 0 H6 M2 -4 L7 0 L2 4" fill="none" stroke={on ? p.bg : p.fg} strokeOpacity="0.8" strokeWidth="1.25" />
              </g>
            </g>
          );
        })}
      </g>
    );
  },

  // Two streams joining into one.
  merge: ({ p, v }) => {
    const litTop = v % 2 === 1;
    const band = (top: boolean) =>
      [0, 1, 2].map((i) => {
        const y0 = top ? 62 + i * 14 : 210 + i * 14;
        const y1 = top ? 124 + i * 10 : 158 + i * 10;
        const lit = top === litTop;
        return (
          <path key={`${top}${i}`} d={`M50 ${y0} C150 ${y0}, 170 ${y1}, 240 ${y1} H346`}
            stroke={lit ? p.accent : p.fg} strokeOpacity={lit ? 1 : 0.5} strokeWidth={lit ? 2.5 : 1.5} />
        );
      });
    return (
      <g fill="none" strokeLinecap="round">
        {band(true)}
        {band(false)}
        <path d="M240 112 V190" stroke={p.fg} strokeOpacity="0.3" strokeDasharray="3 5" />
      </g>
    );
  },

  // Three options of rising size; one lit.
  tiers: ({ p, v }) => {
    const lit = [1, 1, 2, 0][v % 4];
    const heights = [70, 110, 150];
    return (
      <g strokeWidth="1.5">
        <path d="M70 240 H330" stroke={p.fg} strokeOpacity="0.4" />
        {heights.map((h, i) => {
          const x = 92 + i * 76;
          const on = i === lit;
          return (
            <g key={i}>
              <rect x={x} y={240 - h} width="60" height={h} rx="4" fill={on ? p.accent : p.fg} fillOpacity={on ? 1 : 0.08}
                stroke={on ? p.accent : p.fg} strokeOpacity="0.7" />
              {Array.from({ length: i + 1 }, (_, k) => (
                <circle key={k} cx={x + 30 + (k - i / 2) * 14} cy={256} r="3.5" fill={on ? p.accent : p.fg} fillOpacity={on ? 1 : 0.5} />
              ))}
            </g>
          );
        })}
        <path d={`M${122 + lit * 76} ${240 - heights[lit] - 32} v20 M${114 + lit * 76} ${240 - heights[lit] - 20} l8 8 8 -8`}
          fill="none" stroke={p.accent} strokeWidth="2" />
      </g>
    );
  },

  // A row of tiles falling one after another.
  domino: ({ p, v }) => {
    const fallen = 3 + (v % 2);
    return (
      <g strokeWidth="1.5">
        <path d="M56 238 H346" stroke={p.fg} strokeOpacity="0.4" />
        {Array.from({ length: 7 }, (_, i) => {
          const x = 74 + i * 38;
          const angle = i < fallen ? 58 - i * (46 / fallen) : 0;
          const front = i === fallen - 1;
          return (
            <rect key={i} x={x} y="166" width="16" height="72" rx="2" transform={`rotate(${r2(angle)} ${x + 16} 238)`}
              fill={front ? p.accent : p.fg} fillOpacity={front ? 1 : i < fallen ? 0.3 : 0.1} stroke={front ? p.accent : p.fg} strokeOpacity="0.7" />
          );
        })}
        <path d="M58 140 q-10 -30 20 -42" fill="none" stroke={p.accent} strokeDasharray="3 5" />
        <path d="M70 92 l10 5 -6 9" fill="none" stroke={p.accent} />
      </g>
    );
  },

  // Small bodies circling a large one.
  orbit: ({ p, v }) => {
    const lit = v % 3;
    const bodies: [number, number, number][] = [[132, 0, 7], [108, 1, 9], [212, 2, 6]];
    return (
      <g strokeWidth="1.25" fill="none">
        {[0, 1, 2].map((k) => (
          <ellipse key={k} cx="190" cy="150" rx={78 + k * 36} ry={34 + k * 18} transform={`rotate(-14 190 150)`}
            stroke={p.fg} strokeOpacity={0.45 - k * 0.1} />
        ))}
        <circle cx="190" cy="150" r="40" fill={p.fg} fillOpacity="0.14" stroke={p.fg} strokeOpacity="0.7" />
        <circle cx="190" cy="150" r="22" fill={p.fg} fillOpacity="0.2" stroke="none" />
        {bodies.map(([deg, k, r], i) => {
          const a = (deg * Math.PI) / 180;
          const rx = 78 + k * 36;
          const ry = 34 + k * 18;
          const t = (-14 * Math.PI) / 180;
          const ex = rx * Math.cos(a);
          const ey = ry * Math.sin(a);
          const x = r2(190 + ex * Math.cos(t) - ey * Math.sin(t));
          const y = r2(150 + ex * Math.sin(t) + ey * Math.cos(t));
          return <circle key={i} cx={x} cy={y} r={r} fill={i === lit ? p.accent : p.fg} stroke="none" fillOpacity={i === lit ? 1 : 0.75} />;
        })}
      </g>
    );
  },

  // A maze of nested walls with one lit path to the centre.
  maze: ({ p, v }) => {
    // Square walls, each with a gap (left or right side, alternating) the path passes through.
    const wall = (h: number, gapLeft: boolean) => {
      const [l, r, t, b] = [200 - h, 200 + h, 150 - h, 150 + h];
      const g = 13;
      return gapLeft
        ? `M${l} ${150 - g} V${t} H${r} V${b} H${l} V${150 + g}`
        : `M${r} ${150 - g} V${t} H${l} V${b} H${r} V${150 + g}`;
    };
    return (
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" transform={v % 2 ? "translate(400 0) scale(-1 1)" : undefined}>
        <g stroke={p.fg} strokeOpacity="0.6" strokeWidth="2">
          <path d={wall(110, true)} />
          <path d={wall(80, false)} />
          <path d={wall(50, true)} />
          <path d={wall(20, false)} />
        </g>
        <path d="M58 150 H105 V55 H295 V150 H265 V85 H135 V150 H165 V115 H235 V150 H210"
          stroke={p.accent} strokeWidth="2.5" strokeDasharray="1 7" />
        <circle cx="200" cy="150" r="7" fill={p.accent} />
      </g>
    );
  },

  // Sand running through an hourglass.
  hourglass: ({ p, v }) => {
    const level = 92 + (v % 4) * 9;
    const half = 44 - (v % 4) * 7;
    const pile = 214 - (v % 4) * 9;
    return (
      <g strokeWidth="1.75" fill="none">
        <path d="M136 46 H264 M136 254 H264" stroke={p.fg} strokeWidth="3" strokeLinecap="round" />
        <path d="M152 50 C152 112, 194 128, 194 150 C194 172, 152 188, 152 250 M248 50 C248 112, 206 128, 206 150 C206 172, 248 188, 248 250"
          stroke={p.fg} strokeOpacity="0.75" />
        <path d={`M${200 - half} ${level} H${200 + half} L203 146 H197 Z`} fill={p.fg} fillOpacity="0.45" stroke="none" />
        <path d={`M200 148 V${pile}`} stroke={p.accent} strokeDasharray="2 4" />
        <path d={`M158 248 Q200 ${pile - 12} 242 248 Z`} fill={p.accent} stroke="none" />
      </g>
    );
  },

  // A small tip above the water, a large mass below.
  iceberg: ({ p, v }) => {
    const cx = [212, 176, 236, 196][v % 4];
    return (
      <g strokeWidth="1.5">
        <path d="M156 136 L188 86 L204 102 L216 92 L246 136 Z" fill={p.fg} fillOpacity="0.85" stroke="none" />
        <path d="M150 140 L112 192 L146 254 L262 258 L300 198 L254 140" fill={p.fg} fillOpacity="0.07" stroke={p.fg} strokeOpacity="0.5" strokeDasharray="5 5" />
        <path d="M50 140 H350" stroke={p.fg} strokeOpacity="0.55" />
        {[70, 110, 290, 330].map((x) => (
          <path key={x} d={`M${x} 128 q6 -6 12 0 t12 0`} fill="none" stroke={p.fg} strokeOpacity="0.35" />
        ))}
        <circle cx={cx} cy="204" r="16" fill={p.accent} />
        <circle cx={cx} cy="204" r="28" fill="none" stroke={p.accent} strokeOpacity="0.45" strokeDasharray="2 4" />
      </g>
    );
  },

  // A line of people waiting at a door.
  queue: ({ p, v }) => {
    const lit = [6, 0, 3, 5][v % 4];
    return (
      <g strokeWidth="1.5">
        <path d="M50 238 H350" stroke={p.fg} strokeOpacity="0.4" />
        <rect x="300" y="104" width="44" height="134" rx="2" fill={p.accent} fillOpacity="0.15" stroke={p.fg} strokeOpacity="0.75" />
        <circle cx="334" cy="174" r="3" fill={p.fg} />
        {Array.from({ length: 7 }, (_, i) => {
          const x = 72 + i * 32;
          const on = i === lit;
          const c = on ? p.accent : p.fg;
          return (
            <g key={i} fill={c} fillOpacity={on ? 1 : 0.55}>
              <circle cx={x} cy="176" r="8" />
              <rect x={x - 10} y="188" width="20" height="50" rx="8" />
            </g>
          );
        })}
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
