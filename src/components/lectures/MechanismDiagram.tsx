import type { CSSProperties, ReactNode } from "react";
import type { Diagram } from "@/lib/types";
import { InStep } from "@/components/illustrations/InStep";
import type { Palette } from "@/lib/covers";
import { cn } from "@/lib/utils";

/** Stories whose mechanism has its own moving picture, shown above the steps. */
const PICTURES: Record<string, ReactNode> = {
  "house-music-dancing-in-sync": <InStep />,
};

/**
 * The story's mechanism in the story's own color: a picture where there is one, then the steps down a line.
 * In a loop, a second line runs from the last step back up to the first.
 */
export function MechanismDiagram({ diagram, slug, palette: p }: { diagram: Diagram; slug: string; palette: Palette }) {
  const loop = diagram.kind === "loop";
  const n = diagram.steps.length;
  const picture = PICTURES[slug];

  return (
    <figure
      className="rounded-xl px-5 py-8 sm:px-9 sm:py-10"
      style={{ background: p.bg, color: p.fg, "--color-accent": p.accent } as CSSProperties}
    >
      <figcaption>
        <p className="text-[0.9375rem] font-medium opacity-75">How it works</p>
        <p className="display mt-2 text-[1.75rem] leading-[1.15] sm:text-[2.125rem]">{diagram.title}</p>
      </figcaption>

      {picture && <div className="mt-7">{picture}</div>}

      <div className={cn("relative mt-8", loop && "pr-9 sm:pr-14")}>
        <ol>
          {diagram.steps.map((s, i) => (
            <li key={i} className={cn("relative grid grid-cols-[2.5rem_1fr] gap-x-4", i < n - 1 && "pb-8")}>
              {i < n - 1 && <span aria-hidden className="absolute bottom-0 left-5 top-10 w-0.5 -translate-x-1/2 bg-current opacity-30" />}
              <span
                className="flex size-10 items-center justify-center rounded-full font-medium tabular-nums"
                style={{ background: p.fg, color: p.bg }}
              >
                {i + 1}
              </span>
              <div className="pt-1.5">
                <p className="font-serif text-[1.375rem] leading-tight">{s.label}</p>
                <p className="mt-1.5 leading-relaxed opacity-85">{s.detail}</p>
              </div>
            </li>
          ))}
        </ol>
        {loop && (
          <span aria-hidden className="absolute bottom-5 right-1 top-5 w-5 rounded-r-2xl border-2 border-l-0 sm:w-8" style={{ borderColor: p.accent }}>
            <svg viewBox="0 0 12 12" className="absolute -left-2 -top-[7px] size-3" fill={p.accent}>
              <path d="M12 0 V12 L0 6 Z" />
            </svg>
          </span>
        )}
      </div>

      {loop && (
        <p className="mt-7 leading-relaxed">
          <span className="font-medium" style={{ color: p.accent }}>
            Then back to step 1
          </span>
          {diagram.loop_label && <>: {diagram.loop_label}</>}
        </p>
      )}
    </figure>
  );
}
