import Link from "next/link";
import type { Series } from "@/lib/content";
import { LectureCover } from "@/components/ui/LectureCover";
import { SeriesContinue, SeriesProgress } from "./SeriesClient";

/** A series on the homepage and /series: stacked covers, the pitch, progress, and a button to the next unread story. */
export function SeriesCard({ series, headingLevel = 3 }: { series: Series; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const slugs = series.lectures.map((l) => l.slug);
  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-rule bg-paper-2 p-5 transition-colors hover:border-ink-3/50">
      <div className="flex h-16 items-end" aria-hidden>
        {series.lectures.slice(0, 4).map((l, i) => (
          <div key={l.slug} className="relative h-full" style={{ marginLeft: i ? "-0.75rem" : 0, zIndex: 4 - i }}>
            <LectureCover
              slug={l.slug}
              cover={l.cover}
              className="aspect-square h-full rounded-lg border-2 border-paper-2"
            />
          </div>
        ))}
      </div>
      <p className="mt-5 text-xs text-ink-3">Series · {series.lectures.length} stories</p>
      <H className="mt-1.5 font-serif text-[1.625rem] leading-[1.15] text-ink text-balance">
        <Link
          href={`/series/${series.slug}`}
          className="decoration-1 underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:underline"
        >
          {series.title}
        </Link>
      </H>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">{series.blurb}</p>
      <div className="mt-auto space-y-4 pt-5">
        <SeriesProgress slugs={slugs} />
        <SeriesContinue slugs={slugs} />
      </div>
    </article>
  );
}
