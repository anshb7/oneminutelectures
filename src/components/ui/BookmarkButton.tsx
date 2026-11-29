"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import posthog from "posthog-js";
import { toggleBookmark, useBookmarks, useHydrated } from "@/lib/bookmarks";
import { cn } from "@/lib/utils";

export function BookmarkButton({
  slug,
  title,
  variant = "icon",
  className,
}: {
  slug: string;
  title: string;
  variant?: "icon" | "pill";
  className?: string;
}) {
  const saved = useBookmarks().includes(slug);
  const hydrated = useHydrated();
  const Icon = saved ? BookmarkCheck : Bookmark;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleBookmark(slug);
        if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
          posthog.capture("lecture_bookmark_toggled", { lecture_slug: slug, action: saved ? "removed" : "saved" });
        }
      }}
      aria-pressed={saved}
      aria-label={variant === "icon" ? (saved ? `Remove “${title}” from saved` : `Save “${title}”`) : undefined}
      disabled={!hydrated}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60",
        variant === "icon"
          ? "size-9 rounded-full border border-rule bg-paper/90 text-ink-2 hover:border-ink-3 hover:text-ink"
          : "h-9 rounded-full border border-rule px-3.5 text-sm text-ink-2 hover:border-ink-3 hover:text-ink",
        saved && "border-ink/40 text-ink",
        className,
      )}
    >
      <Icon className={cn("size-4", saved && "fill-accent/15 text-accent")} aria-hidden />
      {variant === "pill" && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
