import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Lecture } from "@/lib/types";
import { LectureCover } from "@/components/ui/LectureCover";
import { BookmarkButton } from "@/components/ui/BookmarkButton";

export function FeaturedStory({ lecture }: { lecture: Lecture }) {
  const href = `/lectures/${lecture.slug}`;
  return (
    <section aria-labelledby="featured-heading" className="mx-auto max-w-6xl px-5 sm:px-8">
      <div className="grid overflow-hidden rounded-xl border border-rule bg-paper-2 lg:grid-cols-[1.05fr_1fr]">
        <LectureCover slug={lecture.slug} cover={lecture.cover} className="min-h-[240px] lg:min-h-[440px]" />
        <div className="flex flex-col justify-center gap-4 p-7 sm:p-10">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-medium text-accent">Featured · {lecture.category}</p>
            <BookmarkButton slug={lecture.slug} title={lecture.title} />
          </div>
          <h2 id="featured-heading" className="display text-[2.25rem] sm:text-[2.75rem]">
            <Link href={href} className="hover:text-ink-2">
              {lecture.title}
            </Link>
          </h2>
          <p className="text-[1.0625rem] leading-relaxed text-ink-2">{lecture.one_minute.hook}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href={href}
              className="pressable inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-[0.9375rem] font-medium text-paper transition-opacity hover:opacity-90"
            >
              Read · 1 min <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href={`${href}?depth=five`} className="inline-flex h-11 items-center text-[0.9375rem] text-ink-2 hover:text-ink">
              Deep dive · 5 min
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
