import { ChevronDown, Repeat2 } from "lucide-react";
import type { Diagram } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The story's mechanism as numbered steps joined by arrows. A loop ends with a "back to step 1" row.
 * Drawn vertically at every width: it sits in the reading column, where a row of five boxes would be cramped.
 */
export function MechanismDiagram({ diagram }: { diagram: Diagram }) {
  const loop = diagram.kind === "loop";
  const n = diagram.steps.length;

  return (
    <figure className="rounded-[8px] border border-rule bg-paper-2/60 px-6 py-7 sm:px-8">
      <figcaption>
        <p className="eyebrow text-accent">How it works</p>
        <p className="mt-2 font-serif text-[1.4rem] leading-snug text-ink">{diagram.title}</p>
      </figcaption>

      <ol className="mt-7">
        {diagram.steps.map((s, i) => {
          const connected = i < n - 1 || loop;
          return (
            <li key={i} className={cn("relative grid grid-cols-[2.25rem_1fr] gap-x-4", connected && "pb-7")}>
              {connected && (
                <>
                  <span aria-hidden className="absolute bottom-2 left-[1.125rem] top-10 w-px -translate-x-1/2 bg-rule" />
                  <ChevronDown aria-hidden className="absolute bottom-0.5 left-[1.125rem] size-3.5 -translate-x-1/2 text-ink-3" />
                </>
              )}
              <span className="flex size-9 items-center justify-center rounded-full border border-accent/70 bg-paper font-sans text-sm font-medium tabular-nums text-accent">
                {i + 1}
              </span>
              <div className="pt-1.5">
                <p className="font-sans text-base font-semibold leading-snug text-ink">{s.label}</p>
                <p className="mt-1 font-sans text-[0.9375rem] leading-relaxed text-ink-2">{s.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {loop && (
        <div className="grid grid-cols-[2.25rem_1fr] items-center gap-x-4">
          <span className="flex size-9 items-center justify-center rounded-full bg-accent text-paper">
            <Repeat2 className="size-4" aria-hidden />
          </span>
          <p className="font-sans text-[0.9375rem] leading-snug text-ink-2">
            <span className="font-semibold text-ink">Back to step 1</span>
            {diagram.loop_label && <>: {diagram.loop_label}</>}
          </p>
        </div>
      )}
    </figure>
  );
}
