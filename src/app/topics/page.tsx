import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getTopicIntro, getTopics } from "@/lib/content";
import { LectureCover } from "@/components/ui/LectureCover";
import type { CoverSpec } from "@/lib/covers";

export const metadata: Metadata = {
  title: "Topics",
  description: "Browse OffSyllabus case studies by topic.",
  alternates: { canonical: "/topics" },
};

/** Covers shown on each topic card; the story count says how many there are in total. */
const COVERS_SHOWN = 4;

/** Generic, faded art for the empty slots on a topic with fewer than four stories. Varied so a row doesn't repeat. */
const PLACEHOLDERS: CoverSpec[] = [
  { motif: "rings", palette: "paper", variant: 0 },
  { motif: "field", palette: "sand", variant: 1 },
  { motif: "stack", palette: "paper", variant: 2 },
  { motif: "hub", palette: "sand", variant: 3 },
];

export default async function TopicsPage() {
  const topics = await getTopics();
  return (
    <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-8 md:pt-20">
      <header className="max-w-2xl">
        <p className="eyebrow text-accent">Topics</p>
        <h1 className="display mt-4 text-5xl sm:text-6xl">Browse by subject.</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-2">
          The collection is just beginning. These are the subjects our first stories cover.
        </p>
      </header>

      {topics.length === 0 && <p className="mt-14 text-lg text-ink-2">No stories yet, so no topics yet.</p>}
      <ul className="mt-14 space-y-6">
        {topics.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/topics/${t.slug}`}
              className="group grid gap-6 rounded-[8px] border border-rule p-6 transition-colors hover:border-ink-3 sm:p-8 md:grid-cols-[1fr_auto] md:items-center md:gap-10"
            >
              <div>
                <h2 className="display text-4xl">{t.name}</h2>
                <p className="mt-3 max-w-xl leading-relaxed text-ink-2">{getTopicIntro(t.name)}</p>
                <p className="mt-5 inline-flex items-center gap-2 text-[0.9375rem] font-medium text-ink">
                  {t.lectures.length} {t.lectures.length === 1 ? "story" : "stories"}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </p>
              </div>
              {/* Always four slots, so every card has the same cover strip whatever the number of stories. */}
              <div className="grid grid-cols-4 gap-2 md:w-[21.5rem]" aria-hidden>
                {Array.from({ length: COVERS_SHOWN }, (_, i) => {
                  const l = t.lectures[i];
                  return l ? (
                    <LectureCover key={l.slug} slug={l.slug} cover={l.cover} className="aspect-[5/7] w-full rounded-[4px]" />
                  ) : (
                    <LectureCover
                      key={i}
                      slug={`${t.slug}-placeholder-${i}`}
                      cover={PLACEHOLDERS[i]}
                      className="aspect-[5/7] w-full rounded-[4px] opacity-40 grayscale"
                    />
                  );
                })}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
