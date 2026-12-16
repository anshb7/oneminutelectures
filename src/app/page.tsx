import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllSeries, getAllSummaries, getFeaturedLecture, getTopicIntro, getTopics } from "@/lib/content";
import { LectureCard } from "@/components/lectures/LectureCard";
import { FeaturedStory } from "@/components/home/FeaturedStory";
import { SeriesCard } from "@/components/series/SeriesCard";

export default async function HomePage() {
  const [summaries, featured, topics, series] = await Promise.all([
    getAllSummaries(),
    getFeaturedLecture(),
    getTopics(),
    getAllSeries(),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-12 pt-14 sm:px-8 md:pb-14 md:pt-20">
        <div className="animate-rise max-w-2xl">
          <h1 className="display text-[2.75rem] sm:text-[3.75rem] lg:text-[4.5rem]">
            Understand the world through <em className="italic text-accent">real</em> stories.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-2">
            Big ideas, explained through fascinating case studies. Start with a minute. Go deeper when curiosity strikes.
          </p>
        </div>
      </section>

      {featured ? (
        <>
          <FeaturedStory lecture={featured} />

          {/* Series: short sets read in order */}
          {series.length > 0 && (
            <section aria-labelledby="series-heading" className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 md:pt-20">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h2 id="series-heading" className="font-serif text-[2rem] leading-none">
                    Series
                  </h2>
                  <p className="mt-2 text-[0.9375rem] text-ink-2">Short sets of stories that build on each other.</p>
                </div>
                <Link href="/series" className="inline-flex items-center gap-1.5 text-[0.9375rem] text-ink-2 hover:text-ink">
                  All series <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {series.slice(0, 3).map((s) => (
                  <li key={s.slug}>
                    <SeriesCard series={s} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* All stories */}
          <section aria-labelledby="stories-heading" className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 md:pt-20">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 id="stories-heading" className="font-serif text-[2rem] leading-none">
                All stories
              </h2>
              <Link href="/explore" className="inline-flex items-center gap-1.5 text-[0.9375rem] text-ink-2 hover:text-ink">
                Search and filter <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {/* Newest first, minus the featured story, which is already shown above. */}
              {summaries.filter((s) => s.slug !== featured.slug).map((s) => (
                <LectureCard key={s.slug} lecture={s} />
              ))}
            </div>
          </section>

          {/* Topics */}
          <section aria-labelledby="topics-heading" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-20">
            <h2 id="topics-heading" className="font-serif text-[2rem] leading-none">
              Topics
            </h2>
            <ul className="mt-6 grid gap-5 md:grid-cols-2">
              {topics.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/topics/${t.slug}`}
                    className="group flex h-full flex-col rounded-xl border border-rule p-6 transition-colors hover:border-ink-3/50 hover:bg-paper-2"
                  >
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="font-serif text-[1.75rem] leading-none text-ink">{t.name}</span>
                      <span className="shrink-0 text-sm tabular-nums text-ink-3">
                        {t.lectures.length} {t.lectures.length === 1 ? "story" : "stories"}
                      </span>
                    </span>
                    <span className="mt-3 block max-w-md text-[0.9375rem] leading-relaxed text-ink-2">{getTopicIntro(t.name)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <section className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="rounded-xl border border-dashed border-rule px-6 py-16 text-center">
            <p className="display text-3xl">No stories yet.</p>
            <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink-2">
              The first stories are being written. Check back soon.
            </p>
          </div>
        </section>
      )}

    </>
  );
}
