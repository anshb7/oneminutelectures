import Link from "next/link";
import type { LectureSummary } from "@/lib/types";
import { LectureCover } from "@/components/ui/LectureCover";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { cn, formatShortDate } from "@/lib/utils";

/** Shared card used on the homepage, Explore and topic pages. Safe to render from client or server. */
export function LectureCard({ lecture, className, headingLevel = 3 }: { lecture: LectureSummary; className?: string; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-rule bg-paper-2 transition-colors hover:border-ink-3/50 active:scale-[0.99]",
        className,
      )}
    >
      <div className="relative">
        <LectureCover slug={lecture.slug} cover={lecture.cover} className="aspect-[16/10]" />
        <BookmarkButton slug={lecture.slug} title={lecture.title} className="absolute right-3 top-3 z-10" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-ink-3">
          {lecture.category} · {lecture.company}
        </p>
        <H className="mt-2 font-serif text-[1.625rem] leading-[1.18] tracking-[0.012em] text-ink text-balance">
          <Link
            href={`/lectures/${lecture.slug}`}
            className="decoration-1 underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:underline"
          >
            {lecture.title}
          </Link>
        </H>
        <p className="mt-2 line-clamp-2 text-[0.9375rem] leading-relaxed text-ink-2">{lecture.hook}</p>
        <p className="mt-auto flex items-center gap-2 pt-4 text-xs text-ink-3">
          {lecture.status === "draft" ? (
            <span className="rounded-md bg-paper-3 px-2 py-0.5 font-medium text-ink-2">Draft</span>
          ) : (
            lecture.isNew && <span className="rounded-md bg-accent-soft px-2 py-0.5 font-medium text-accent">New</span>
          )}
          {lecture.published_at && (
            <time dateTime={lecture.published_at}>Added {formatShortDate(lecture.published_at)}</time>
          )}
        </p>
      </div>
    </article>
  );
}
