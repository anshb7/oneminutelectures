"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useHydrated } from "@/lib/bookmarks";
import { markRead, useReadSlugs } from "@/lib/readHistory";
import { cn } from "@/lib/utils";

/**
 * Invisible line placed right after the story text. Once the reader has scrolled to it or past it, the story
 * counts as read. Checked on every scroll rather than with an IntersectionObserver, which misses a 1px line
 * that a fast flick carries from below the screen to above it between two frames. The first screen is
 * ignored, so a tall window that shows the line on load doesn't count.
 */
export function ReadMarker({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      if (window.scrollY > 200 && el.getBoundingClientRect().top < window.innerHeight) {
        markRead(slug, "article");
        stop();
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    const stop = () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    check(); // e.g. back navigation that restores a scroll position below the line
    return stop;
  }, [slug]);
  return <div ref={ref} aria-hidden className="h-px" />;
}

/** One segment per story: filled when read; the story on screen is outlined. Plus "2 of 4 read". */
export function SeriesProgress({ slugs, current, className }: { slugs: string[]; current?: string; className?: string }) {
  const read = useReadSlugs();
  const hydrated = useHydrated();
  const done = slugs.filter((s) => read.includes(s)).length;
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <ol className="flex flex-1 gap-1" aria-hidden>
        {slugs.map((s) => (
          <li
            key={s}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-500",
              read.includes(s) ? "bg-current" : s === current ? "bg-current/50" : "bg-current/20",
            )}
          />
        ))}
      </ol>
      <p className="shrink-0 text-sm tabular-nums opacity-80">
        {!hydrated || done === 0
          ? "Not started"
          : done === slugs.length
            ? "Finished"
            : `${done} of ${slugs.length} read`}
      </p>
    </div>
  );
}

/** Opens the first unread story in the series: "Start", "Continue · Part 3", or "Read again" once finished. */
export function SeriesContinue({ slugs, className }: { slugs: string[]; className?: string }) {
  const read = useReadSlugs();
  const hydrated = useHydrated();
  const nextIndex = slugs.findIndex((s) => !read.includes(s));
  const started = hydrated && slugs.some((s) => read.includes(s));
  const index = nextIndex === -1 ? 0 : nextIndex;
  const label = !started ? "Start the series" : nextIndex === -1 ? "Read again" : `Continue · Part ${index + 1}`;
  return (
    <Link
      href={`/lectures/${slugs[index]}`}
      className={cn(
        "pressable relative z-10 inline-flex h-12 items-center gap-2 rounded-full bg-[var(--panel-fg)] px-6 font-medium text-[var(--panel-bg)] hover:opacity-90",
        className,
      )}
    >
      {label} <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}

/** A small "Read" tick for a story this browser has finished. */
export function ReadMark({ slug }: { slug: string }) {
  const read = useReadSlugs().includes(slug);
  if (!read) return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
      <Check className="size-3.5" aria-hidden /> Read
    </span>
  );
}
