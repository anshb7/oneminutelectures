import type { Metadata } from "next";
import { Suspense } from "react";
import { LectureCard } from "@/components/lectures/LectureCard";
import { getAllSummaries, getTopics } from "@/lib/content";
import { PALETTES } from "@/lib/covers";
import { PageStage } from "@/components/layout/PageStage";
import { ExploreClient } from "@/components/lectures/ExploreClient";

export const metadata: Metadata = {
  title: "Explore stories",
  description: "Search and filter every OffSyllabus case study by topic, company and concept.",
  alternates: { canonical: "/explore" },
};

export default async function ExplorePage() {
  const lectures = await getAllSummaries();
  const topics = (await getTopics()).map((t) => ({ slug: t.slug, name: t.name, count: t.lectures.length }));
  return (
    <>
      <PageStage
        palette={PALETTES.forest}
        title="Every story, one place"
        intro="Search by company, idea or question, or narrow it down by topic. Saved stories stay on this device."
      />
      <div className="mx-auto max-w-6xl px-5 pb-8 sm:px-8">
      {/* The fallback is the full, server-rendered grid, so the page is useful before (or without) JavaScript. */}
      <Suspense
        fallback={
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lectures.map((l) => (
              <LectureCard key={l.slug} lecture={l} headingLevel={2} />
            ))}
          </div>
        }
      >
        <ExploreClient lectures={lectures} topics={topics} />
      </Suspense>
      </div>
    </>
  );
}
