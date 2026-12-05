import Link from "next/link";
import { ArrowRight, GalleryVerticalEnd } from "lucide-react";
import { getAllSummaries, getFeaturedLecture, getTopicIntro, getTopics } from "@/lib/content";
import { LectureCard } from "@/components/lectures/LectureCard";
import { FeaturedStory } from "@/components/home/FeaturedStory";
import { SectionHeading } from "@/components/ui/SectionHeading";

export default async function HomePage() {
  const [summaries, featured, topics] = await Promise.all([
    getAllSummaries(),
    getFeaturedLecture(),
    getTopics(),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:px-8 md:pb-24 md:pt-24">
        <div className="animate-rise max-w-4xl">
            <p className="eyebrow text-accent">Case studies, one minute at a time</p>
            <h1 className="display mt-5 text-[3.1rem] sm:text-[4.25rem] lg:text-[5.25rem]">
              Understand the world through <em className="italic text-accent">real</em> stories.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-2 sm:text-xl">
              Big ideas, explained through fascinating case studies. Start with a minute. Go deeper when curiosity
              strikes.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/explore"
                className="pressable inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[0.9375rem] font-medium text-paper transition-colors hover:bg-ink-2"
              >
                Explore stories <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/feed"
                className="pressable inline-flex h-12 items-center gap-2 rounded-full border border-ink/80 px-6 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                <GalleryVerticalEnd className="size-4" aria-hidden /> Swipe through
              </Link>
            </div>
        </div>
      </section>

      {featured ? (
        <>
      <FeaturedStory lecture={featured} />

      {/* All stories */}
      <section aria-labelledby="stories-heading" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
        <SectionHeading
          id="stories-heading"
          eyebrow="The collection"
          title="All stories"
          action={{ href: "/explore", label: "Search and filter" }}
        />
        <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {/* Newest first, minus the featured story, which is already shown above. */}
          {summaries.filter((s) => s.slug !== featured.slug).map((s) => (
            <LectureCard key={s.slug} lecture={s} />
          ))}
        </div>
      </section>

      {/* Topics */}
      <section aria-labelledby="topics-heading" className="border-y border-rule bg-paper-2/60">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-24">
          <SectionHeading id="topics-heading" eyebrow="Explore by topic" title="Where the stories live" />
          <ul className="mt-12 grid gap-6 md:grid-cols-2">
            {topics.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/topics/${t.slug}`}
                  className="group flex h-full flex-col rounded-[6px] border border-rule bg-paper p-7 transition-colors hover:border-ink-3"
                >
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="font-serif text-3xl tracking-[-0.01em] text-ink">{t.name}</span>
                    <span className="shrink-0 text-sm tabular-nums text-ink-3">
                      {t.lectures.length} {t.lectures.length === 1 ? "story" : "stories"}
                    </span>
                  </span>
                  <span className="mt-3 block max-w-md leading-relaxed text-ink-2">{getTopicIntro(t.name)}</span>
                  <span className="mt-6 flex flex-wrap gap-2">
                    {t.lectures.map((l) => (
                      <span key={l.slug} className="rounded-full border border-rule px-3 py-1 text-[0.8125rem] text-ink-2">
                        {l.company}
                      </span>
                    ))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
        </>
      ) : (
        <section className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="rounded-[8px] border border-dashed border-rule px-6 py-16 text-center">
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
