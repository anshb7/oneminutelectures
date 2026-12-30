import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllLectures } from "@/lib/content";
import { CoolThing, type CoolThingItem } from "@/components/home/CoolThing";
import { StoryPicker } from "@/components/home/StoryPicker";

/** Facts that need no context at all, so a first visit always starts on one of them. */
const OPENERS = new Set([
  "trader-joes-limited-assortment",
  "arm-chip-design-licensing",
  "toyota-lean-production",
  "irish-bank-strike-pubs",
  "duty-free-shannon-airport",
  "kodak-digital-profit-trap",
  "veblen-goods-i-am-rich",
  "house-music-dancing-in-sync",
]);

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default async function HomePage() {
  const lectures = shuffle(await getAllLectures());
  const first = lectures.find((l) => OPENERS.has(l.slug)) ?? lectures[0];
  const items: CoolThingItem[] = [first, ...lectures.filter((l) => l !== first)].filter(Boolean).map((l) => ({
    slug: l.slug,
    about: l.company,
    fact: l.one_minute.hook,
    story: l.one_minute.story,
    cover: l.cover ?? null,
  }));

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-24 text-center sm:px-8">
        <p className="display text-3xl">No stories yet.</p>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink-2">The first ones are being written. Check back soon.</p>
      </section>
    );
  }

  return (
    <>
      {/* Named for search engines and screen readers; on screen the fact speaks for itself. */}
      <h1 className="sr-only">OffSyllabus: the good stuff they left off the syllabus</h1>
      <CoolThing items={items} />

      <section aria-labelledby="picker-heading" className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 md:pt-20">
        <h2 id="picker-heading" className="display text-[2.25rem] sm:text-[2.75rem]">
          Or pick a story
        </h2>
        <div className="mt-8">
          <StoryPicker
            stories={lectures.map((l) => ({ slug: l.slug, title: l.title, about: l.company, cover: l.cover ?? null }))}
          />
        </div>
        <p className="mt-12">
          <Link href="/explore" className="inline-flex items-center gap-1.5 text-[0.9375rem] text-ink-2 hover:text-ink">
            Looking for something in particular? Search all stories <ArrowRight className="size-4" aria-hidden />
          </Link>
        </p>
      </section>
    </>
  );
}
