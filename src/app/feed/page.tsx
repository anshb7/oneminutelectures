import type { Metadata } from "next";
import { getAllLectures } from "@/lib/content";
import { readingMinutes } from "@/lib/utils";
import { FeedClient, type FeedItem } from "@/components/feed/FeedClient";

export const metadata: Metadata = {
  title: "Swipe stories",
  description: "Every story's one-minute version, full screen. Swipe up for the next one.",
  alternates: { canonical: "/feed" },
};

export default async function FeedPage() {
  const lectures = await getAllLectures();
  const items: FeedItem[] = lectures.map((l) => ({
    slug: l.slug,
    title: l.title,
    company: l.company,
    category: l.category,
    hook: l.one_minute.hook,
    story: l.one_minute.story,
    caseStudy: l.one_minute.case_study,
    takeaway: l.one_minute.takeaway,
    sources: l.sources.length,
    fiveMinutes: readingMinutes(...l.five_minute.sections.map((s) => `${s.heading} ${s.body}`)),
    cover: l.cover ?? null,
  }));
  return <FeedClient items={items} />;
}
