import { ExternalLink } from "lucide-react";
import type { NumberedSource } from "@/lib/content";
import type { Lecture } from "@/lib/types";
import { hostname } from "@/lib/utils";

/** For each source, which passages of the lecture cite it. */
function citedIn(lecture: Lecture, id: string): string[] {
  const where: string[] = [];
  if (lecture.one_minute.source_ids.includes(id)) where.push("1 Minute");
  for (const s of lecture.five_minute.sections) if (s.source_ids.includes(id)) where.push(s.heading);
  for (const s of lecture.deep_dive.sections) if (s.source_ids.includes(id)) where.push(s.heading);
  return where;
}

export function SourcesList({ lecture, sources }: { lecture: Lecture; sources: NumberedSource[] }) {
  return (
    <section aria-labelledby="sources-heading">
      <h2 id="sources-heading" className="display text-3xl">
        Sources and further reading
      </h2>
      <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-ink-3">
        Numbered markers in the text point to these references. Markers show which sources informed a passage; they are
        not an independent fact-check.
      </p>

      <ol className="mt-8 divide-y divide-rule border-y border-rule">
        {sources.map((s) => {
          const where = citedIn(lecture, s.id);
          return (
            <li key={s.id} id={`source-${s.id}`} className="grid scroll-mt-36 grid-cols-[2rem_1fr] gap-3 py-5 target:bg-accent-soft/40">
              <span className="pt-0.5 font-sans text-sm tabular-nums text-ink-3">{s.n}.</span>
              <div>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline font-serif text-[1.1875rem] leading-snug text-ink hover:text-accent"
                >
                  {s.title}
                  <ExternalLink className="ml-1.5 inline size-3.5 -translate-y-0.5 text-ink-3 group-hover:text-accent" aria-hidden />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <p className="mt-1 text-sm text-ink-2">
                  {s.publisher}
                  {s.year !== null && <>, {s.year}</>}
                  <span className="mx-2 text-ink-3" aria-hidden>·</span>
                  <span className="text-ink-3">{hostname(s.url)}</span>
                </p>
                {where.length > 0 && (
                  <p className="mt-2 text-[0.8125rem] text-ink-3">
                    Cited in: {where.map((w, i) => <span key={`${i}-${w}`}>{i > 0 && ", "}<span className="italic">{w}</span></span>)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
