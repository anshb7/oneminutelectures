import { cn } from "@/lib/utils";

import { HAND_DRAWN, coverPalette, coverSpec, hashString, type CoverSpec, type Palette } from "@/lib/covers";
import { MotifArt } from "./CoverMotifs";

export { coverPalette };

/**
 * Original, abstract cover art for each lecture — drawn in SVG, no logos, photos or trademarks.
 * The original hand-written lectures have individually drawn covers; every other lecture is drawn from
 * its cover spec (motif + palette + variant, see src/lib/covers.ts).
 */

function HandDrawn({ slug, p }: { slug: string; p: Palette }) {
  switch (slug) {
    // A mailed disc becoming a screen: DVD-by-mail -> streaming.
    case "netflix-vs-blockbuster":
      return (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${40 + i * 26} ${78 + i * 22})`} opacity={0.35 + i * 0.25}>
              <rect width="150" height="100" rx="4" fill="none" stroke={p.fg} strokeWidth="1.5" />
              <path d="M0 0 L75 55 L150 0" fill="none" stroke={p.fg} strokeWidth="1.5" />
            </g>
          ))}
          <circle cx="290" cy="150" r="64" fill="none" stroke={p.fg} strokeWidth="1.5" />
          <circle cx="290" cy="150" r="40" fill="none" stroke={p.fg} strokeWidth="0.75" opacity="0.5" />
          <circle cx="290" cy="150" r="9" fill={p.fg} />
          <path d="M318 112 L318 188 L372 150 Z" fill={p.accent} />
        </g>
      );

    // Many small cores working in parallel, a highlighted path flowing across them.
    case "nvidia-cuda-ecosystem": {
      const cells = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 16; c++) {
          const lit = Math.abs(r - (c * 9) / 16 + 1.5) < 1.1;
          cells.push(
            <rect
              key={`${r}-${c}`}
              x={28 + c * 22}
              y={52 + r * 22}
              width="14"
              height="14"
              rx="2"
              fill={lit ? p.accent : "none"}
              stroke={lit ? p.accent : p.fg}
              strokeOpacity={lit ? 1 : 0.35}
              strokeWidth="1"
            />,
          );
        }
      }
      return <g>{cells}</g>;
    }

    // An exploded table packed flat: top, four legs, the box outline.
    case "ikea-flat-pack-economics":
      return (
        <g fill="none" stroke={p.fg} strokeWidth="1.5">
          <rect x="70" y="60" width="260" height="180" strokeDasharray="5 5" opacity="0.5" />
          <rect x="92" y="84" width="216" height="64" fill={p.fg} fillOpacity="0.06" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={92 + i * 56} y="166" width="44" height="12" fill={i === 0 ? p.accent : "none"} stroke={i === 0 ? p.accent : p.fg} />
          ))}
          <g opacity="0.7">
            <circle cx="108" cy="208" r="3.5" />
            <circle cx="124" cy="208" r="3.5" />
            <circle cx="140" cy="208" r="3.5" />
            <path d="M160 208 h36" />
            <path d="M206 202 l10 6 -10 6" />
          </g>
        </g>
      );

    // A field of possible cars, only some of them made.
    case "ferrari-controlled-scarcity": {
      const dots = [];
      const lit = new Set([3, 17, 22, 38, 41, 59, 66, 80, 93, 101]);
      let k = 0;
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 15; c++, k++) {
          dots.push(
            <circle
              key={k}
              cx={46 + c * 22}
              cy={84 + r * 22}
              r="6"
              fill={lit.has(k) ? p.accent : "none"}
              stroke={lit.has(k) ? p.accent : p.fg}
              strokeOpacity={lit.has(k) ? 1 : 0.3}
              strokeWidth="1"
            />,
          );
        }
      }
      return <g>{dots}</g>;
    }

    // A price tag that has not moved.
    case "costco-hot-dog-pricing":
      return (
        <g>
          <g transform="translate(70 72) rotate(-6 130 78)">
            <path d="M0 0 H218 L262 78 L218 156 H0 Z" fill="none" stroke={p.fg} strokeWidth="1.5" />
            <circle cx="226" cy="78" r="7" fill="none" stroke={p.fg} strokeWidth="1.5" />
            <text x="22" y="112" fontFamily="var(--font-newsreader), Georgia, serif" fontSize="92" fill={p.accent} letterSpacing="-3">
              $1.50
            </text>
          </g>
        </g>
      );

    default:
      return null;
  }
}

export function LectureCover({
  slug,
  cover,
  className,
  label,
  fit = "cover",
}: {
  slug: string;
  /** The lecture's stored cover spec (lecture.cover). */
  cover?: CoverSpec | null;
  className?: string;
  label?: string;
  /** "contain" shows the whole motif (for tall, narrow frames like the swipe feed); "cover" fills and crops. */
  fit?: "cover" | "contain";
}) {
  const p = coverPalette(slug, cover);
  return (
    <div className={cn("relative overflow-hidden", className)} style={{ background: p.bg }}>
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio={fit === "contain" ? "xMidYMid meet" : "xMidYMid slice"}
        className="absolute inset-0 h-full w-full"
        aria-hidden
        focusable="false"
      >
        {slug in HAND_DRAWN ? <HandDrawn slug={slug} p={p} /> : <MotifArt spec={coverSpec(slug, cover)} p={p} seed={hashString(slug)} />}
      </svg>
      {label && (
        <span
          className="eyebrow absolute bottom-3 left-4 text-[0.6875rem]"
          style={{ color: p.fg, opacity: 0.85 }}
        >
          {label}
        </span>
      )}
    </div>
  );
}
