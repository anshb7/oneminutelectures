"use client";

import { useSyncExternalStore } from "react";
import { createLocalList } from "./localList";

/** Bookmarks live only in this browser's localStorage — no accounts. */
const store = createLocalList("oml:bookmarks:v1");

export function toggleBookmark(slug: string) {
  const cur = store.read();
  store.write(cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug]);
}

/** Returns [] during SSR and the first client render, then the stored list. */
export function useBookmarks(): string[] {
  return store.useList();
}

/** Tells you whether we're hydrated, so the UI can avoid showing a misleading "not saved" state. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
