import type { CSSProperties } from "react";

/**
 * The silent disco experiment from the house music story: two groups of four on the same beat.
 * Both run the same four moves at 120 beats a minute; on the left each dancer has them in a different order.
 */
export function InStep() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Group title="Same songs, different moves" result="Felt less close to each other" />
      <Group title="Same songs, same moves" result="Felt closer to each other" together />
    </div>
  );
}

function Group({ title, result, together = false }: { title: string; result: string; together?: boolean }) {
  return (
    <div className="flex flex-col rounded-lg p-5" style={{ background: "color-mix(in srgb, currentColor 9%, transparent)" }}>
      <p className="text-[0.9375rem] font-medium">{title}</p>
      <svg viewBox="0 0 260 138" className="my-4 w-full overflow-visible" aria-hidden focusable="false">
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${i * 65 + 2} 6)`}>
            <Dancer beatsAhead={together ? 0 : i} lit={together} />
          </g>
        ))}
        {/* The kick: one mark per beat, lit in turn */}
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={i * 65 + 6}
            y="130"
            width="53"
            height="4"
            rx="2"
            fill="currentColor"
            className="kick"
            style={{ animationDelay: `${i * 0.5 - 2}s` }}
          />
        ))}
      </svg>
      <p className="mt-auto font-serif text-xl leading-snug">{result}</p>
    </div>
  );
}

function Dancer({ beatsAhead, lit }: { beatsAhead: number; lit: boolean }) {
  // A negative delay starts a dancer partway through the routine, so everyone still moves on the beat.
  const at = { animationDelay: `${-beatsAhead * 0.5}s` } as CSSProperties;
  return (
    <g
      className="dance-body"
      opacity={lit ? 1 : 0.6}
      style={at}
      stroke={lit ? "var(--color-accent)" : "currentColor"}
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <circle cx="30" cy="22" r="8" fill={lit ? "var(--color-accent)" : "currentColor"} stroke="none" />
      <path d="M30 42 V72 M30 72 L20 108 M30 72 L40 108" />
      <path d="M27 42 V66" className="dance-left" style={at} />
      <path d="M33 42 V66" className="dance-right" style={at} />
    </g>
  );
}
