"use client";

import posthog from "posthog-js";
import { createLocalList } from "./localList";

/** Stories this browser has finished, oldest first. Kept only in localStorage, like bookmarks. */
const store = createLocalList("oml:read:v1");

/**
 * Records that the reader finished a story: the end of the story text on its page, or the takeaway slide
 * in the swipe feed. Only the first finish is recorded (and sent to analytics as `lecture_completed`).
 */
export function markRead(slug: string, surface: "article" | "feed") {
  const cur = store.read();
  if (cur.includes(slug)) return;
  store.write([...cur, slug]);
  if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
    posthog.capture("lecture_completed", { lecture_slug: slug, surface });
  }
}

/** Slugs of finished stories. [] during SSR and the first client render. */
export function useReadSlugs(): string[] {
  return store.useList();
}
