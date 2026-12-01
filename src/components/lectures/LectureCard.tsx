import Link from "next/link";
import type { LectureSummary } from "@/lib/types";
import { LectureCover } from "@/components/ui/LectureCover";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { cn, formatShortDate } from "@/lib/utils";

/** Shared card used on the homepage, Explore and topic pages. Safe to render from client or server. */
export function LectureCard({ lecture, className, headingLevel = 3 }: { lecture: LectureSummary; className?: string; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative">
        <LectureCover
          slug={lecture.slug}
          cover={lecture.cover}
          className="aspect-[4/3] rounded-[6px] ring-1 ring-ink/5 transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-0.5 group-active:scale-[0.985]"
        />
        <BookmarkButton slug={lecture.slug} title={lecture.title} className="absolute right-3 top-3 z-10" />
      </div>
      <div className="mt-5 flex flex-1 flex-col">
        <p className="eyebrow text-accent">
          {lecture.category}
          <span className="mx-2 text-ink-3/60" aria-hidden>/</span>
          <span className="text-ink-3">{lecture.company}</span>
        </p>
        <H className="mt-2.5 font-serif text-[1.5rem] leading-[1.15] tracking-[-0.01em] text-ink text-balance">
          <Link href={`/lectures/${lecture.slug}`} className="after:absolute after:inset-0 after:content-['']">
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
              {lecture.title}
            </span>
          </Link>
        </H>
        <p className="mt-3 text-[0.96875rem] leading-relaxed text-ink-2">{lecture.hook}</p>
        <p className="mt-auto flex items-center gap-2 pt-4 text-xs text-ink-3">
          {lecture.status === "draft" ? (
            <span className="rounded-full bg-paper-3 px-2 py-0.5 font-medium text-ink-2">Draft</span>
          ) : (
            lecture.isNew && <span className="rounded-full bg-accent-soft px-2 py-0.5 font-medium text-accent">New</span>
          )}
          {lecture.published_at && (
            <time dateTime={lecture.published_at}>Added {formatShortDate(lecture.published_at)}</time>
          )}
        </p>
      </div>
    </article>
  );
}
