import type { Metadata } from "next";
import Link from "next/link";
import { getTopicIntro, getTopics } from "@/lib/content";
import { PageStage } from "@/components/layout/PageStage";
import { StoryObject } from "@/components/illustrations/StoryObject";
import { PALETTES, panelStyle, tint } from "@/lib/covers";

export const metadata: Metadata = {
  title: "Topics",
  description: "OffSyllabus stories by topic: business, technology, economics, science and culture.",
  alternates: { canonical: "/topics" },
};

/** Objects shown on each topic; the story count says how many stories there are in total. */
const OBJECTS_SHOWN = 4;

export default async function TopicsPage() {
  const topics = await getTopics();
  return (
    <>
      <PageStage palette={PALETTES.navy} title="Topics" intro="Pick a subject and see what’s in it." />
      <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 md:pt-14">
        {topics.length === 0 && <p className="text-lg text-ink-2">No stories yet, so no topics yet.</p>}
        <ul className="space-y-5">
          {topics.map((t, i) => (
            <li key={t.slug}>
              <Link
                href={`/topics/${t.slug}`}
                className="pressable group grid gap-8 rounded-xl p-6 sm:p-10 md:grid-cols-[1fr_auto] md:items-center"
                style={panelStyle(tint(i))}
              >
                <div>
                  <p className="text-sm font-medium opacity-80">
                    {t.lectures.length} {t.lectures.length === 1 ? "story" : "stories"}
                  </p>
                  <h2 className="display mt-1.5 text-[2rem] decoration-1 underline-offset-4 group-hover:underline sm:text-[2.75rem]">{t.name}</h2>
                  <p className="mt-3 max-w-xl leading-relaxed opacity-90">{getTopicIntro(t.name)}</p>
                </div>
                <div className="flex gap-4 max-md:order-first" aria-hidden>
                  {t.lectures.slice(0, OBJECTS_SHOWN).map((l) => (
                    <StoryObject key={l.slug} slug={l.slug} small className="w-12 sm:w-20" />
                  ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
