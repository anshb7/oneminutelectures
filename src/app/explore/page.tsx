import type { Metadata } from "next";
import { Suspense } from "react";
import { LectureCard } from "@/components/lectures/LectureCard";
import { getAllSummaries, getTopics } from "@/lib/content";
import { ExploreClient } from "@/components/lectures/ExploreClient";

export const metadata: Metadata = {
  title: "Explore stories",
  description: "Search and filter every OneMinuteLectures case study by topic, company and concept.",
  alternates: { canonical: "/explore" },
};

export default async function ExplorePage() {
  const lectures = await getAllSummaries();
  const topics = (await getTopics()).map((t) => ({ slug: t.slug, name: t.name, count: t.lectures.length }));
  return (
    <div className="mx-auto max-w-6xl px-5 pb-8 pt-12 sm:px-8 md:pt-20">
      <header className="max-w-2xl">
        <p className="eyebrow text-accent">Explore</p>
        <h1 className="display mt-4 text-5xl sm:text-6xl">Every story, one place.</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-2">
          Search by company, idea or question—or narrow down by topic. Saved stories stay on this device.
        </p>
      </header>
      {/* The fallback is the full, server-rendered grid, so the page is useful before (or without) JavaScript. */}
      <Suspense
        fallback={
          <div className="mt-12 grid gap-x-8 gap-y-14 border-t border-rule pt-10 sm:grid-cols-2 lg:grid-cols-3">
            {lectures.map((l) => (
              <LectureCard key={l.slug} lecture={l} headingLevel={2} />
            ))}
          </div>
        }
      >
        <ExploreClient lectures={lectures} topics={topics} />
      </Suspense>
    </div>
  );
}
