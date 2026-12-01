import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Lecture } from "@/lib/types";
import { LectureCover } from "@/components/ui/LectureCover";
import { BookmarkButton } from "@/components/ui/BookmarkButton";

export function FeaturedStory({ lecture }: { lecture: Lecture }) {
  const href = `/lectures/${lecture.slug}`;
  return (
    <section aria-labelledby="featured-heading" className="mx-auto max-w-6xl px-5 sm:px-8">
      <div className="grid overflow-hidden rounded-[8px] border border-rule bg-paper-2/50 lg:grid-cols-[1.05fr_1fr]">
        <LectureCover slug={lecture.slug} cover={lecture.cover} className="min-h-[280px] lg:min-h-[520px]" />
        <div className="flex flex-col p-7 sm:p-10 lg:p-12">
          <div className="flex items-center justify-between gap-4">
            <p className="eyebrow text-accent">Featured story · {lecture.category}</p>
            <BookmarkButton slug={lecture.slug} title={lecture.title} />
          </div>
          <h2 id="featured-heading" className="display mt-5 text-[2.25rem] sm:text-5xl">
            <Link href={href} className="hover:text-ink-2">
              {lecture.title}
            </Link>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ink-2">{lecture.subtitle}</p>

          <blockquote className="mt-8 border-l-2 border-accent pl-5 font-serif text-xl italic leading-snug text-ink">
            {lecture.one_minute.hook}
          </blockquote>

          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-10">
            <Link
              href={href}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[0.9375rem] font-medium text-paper transition-colors hover:bg-ink-2"
            >
              Read in one minute <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href={`${href}?depth=five`} className="link-underline text-[0.9375rem] text-ink-2 hover:text-ink">
              Or take five minutes
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
