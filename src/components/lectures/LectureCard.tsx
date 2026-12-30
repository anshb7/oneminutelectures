import Link from "next/link";
import type { LectureSummary } from "@/lib/types";
import { StoryObject } from "@/components/illustrations/StoryObject";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { coverPalette, panelStyle } from "@/lib/covers";
import { cn } from "@/lib/utils";

/** A story as a panel in its own color, used on Explore and topic pages. Safe to render from client or server. */
export function LectureCard({ lecture, className, headingLevel = 3 }: { lecture: LectureSummary; className?: string; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article
      className={cn("pressable group relative flex flex-col rounded-xl p-6", className)}
      style={panelStyle(coverPalette(lecture.slug, lecture.cover))}
    >
      <StoryObject slug={lecture.slug} className="-ml-1 w-28" />
      <BookmarkButton slug={lecture.slug} title={lecture.title} className="absolute right-4 top-4 z-10" />
      <p className="mt-6 text-sm font-medium opacity-80">
        {lecture.company}
        {lecture.status === "draft" ? " · Draft" : lecture.isNew && " · New"}
      </p>
      <H className="mt-1.5 font-serif text-[1.625rem] leading-[1.18] text-balance">
        <Link
          href={`/lectures/${lecture.slug}`}
          className="decoration-1 underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:underline"
        >
          {lecture.title}
        </Link>
      </H>
      <p className="mt-3 line-clamp-2 text-[0.9375rem] leading-relaxed opacity-85">{lecture.hook}</p>
    </article>
  );
}
