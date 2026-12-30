import Link from "next/link";
import type { Series } from "@/lib/content";
import { StoryObject } from "@/components/illustrations/StoryObject";
import { panelStyle, type Palette } from "@/lib/covers";
import { SeriesContinue, SeriesProgress } from "./SeriesClient";

/** A series as a colored panel: an object from each story, the pitch, progress, and a button to the next unread story. */
export function SeriesCard({ series, palette }: { series: Series; palette: Palette }) {
  const slugs = series.lectures.map((l) => l.slug);
  return (
    <article className="group relative flex h-full flex-col rounded-xl p-6 sm:p-8" style={panelStyle(palette)}>
      <div className="flex gap-4" aria-hidden>
        {slugs.slice(0, 5).map((slug) => (
          <StoryObject key={slug} slug={slug} small className="w-12 sm:w-16" />
        ))}
      </div>
      <p className="mt-7 text-sm font-medium opacity-80">{series.lectures.length} stories</p>
      <h2 className="display mt-1.5 text-[2rem] leading-[1.1] sm:text-[2.5rem]">
        <Link
          href={`/series/${series.slug}`}
          className="decoration-1 underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:underline"
        >
          {series.title}
        </Link>
      </h2>
      <p className="mt-3 max-w-xl leading-relaxed opacity-90">{series.blurb}</p>
      <div className="mt-auto space-y-5 pt-7">
        <SeriesProgress slugs={slugs} />
        <SeriesContinue slugs={slugs} />
      </div>
    </article>
  );
}
