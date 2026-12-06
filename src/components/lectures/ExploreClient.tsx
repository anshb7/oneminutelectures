"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bookmark, Search, X } from "lucide-react";
import posthog from "posthog-js";
import type { LectureSummary } from "@/lib/types";
import { useBookmarks, useHydrated } from "@/lib/bookmarks";
import { cn, conceptLabel } from "@/lib/utils";
import { LectureCard } from "./LectureCard";

type TopicOption = { slug: string; name: string; count: number };

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[-_]/g, " ");

function haystack(l: LectureSummary): string {
  return normalize(
    [
      l.title,
      l.subtitle,
      l.hook,
      l.company,
      l.category,
      ...l.tags.map(conceptLabel),
      ...l.related_concepts.map(conceptLabel),
    ].join(" \u0000 "),
  );
}

/** Client-side search: five lectures don't need a search service. Every term must match. */
function matches(index: string, query: string): boolean {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return terms.every((t) => index.includes(t));
}

export function ExploreClient({ lectures, topics }: { lectures: LectureSummary[]; topics: TopicOption[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const bookmarks = useBookmarks();
  const hydrated = useHydrated();

  const searchParams = useSearchParams();
  const lastWritten = useRef<string | null>(null);
  const [ready, setReady] = useState(false);

  // URL -> state: on load, and when the URL changes from outside (e.g. the header's "Saved" link).
  useEffect(() => {
    const qs = searchParams.toString();
    if (qs === lastWritten.current) return; // our own write; don't clobber in-progress typing
    setQuery(searchParams.get("q") ?? "");
    const t = searchParams.get("topic");
    setTopic(t && topics.some((x) => x.slug === t) ? t : null);
    setSavedOnly(searchParams.get("saved") === "1");
    lastWritten.current = qs;
    setReady(true);
  }, [searchParams, topics]);

  // State -> URL, so filtered views are shareable. No navigation.
  useEffect(() => {
    if (!ready) return; // wait until the URL has been read into state once
    const url = new URL(window.location.href);
    const set = (k: string, v: string | null) => (v ? url.searchParams.set(k, v) : url.searchParams.delete(k));
    set("q", deferredQuery.trim() || null);
    set("topic", topic);
    set("saved", savedOnly ? "1" : null);
    const qs = url.searchParams.toString();
    if (qs === lastWritten.current) return;
    lastWritten.current = qs;
    window.history.replaceState(window.history.state, "", url);
  }, [ready, deferredQuery, topic, savedOnly]);

  const indexed = useMemo(() => lectures.map((l) => ({ l, index: haystack(l) })), [lectures]);

  const results = indexed
    .filter(({ l }) => !topic || l.categorySlug === topic)
    .filter(({ l }) => !savedOnly || bookmarks.includes(l.slug))
    .filter(({ index }) => matches(index, deferredQuery))
    .map(({ l }) => l);

  const hasFilters = Boolean(query.trim() || topic || savedOnly);
  const selectTopic = (nextTopic: string | null) => {
    if (nextTopic !== topic && process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
      posthog.capture("explore_topic_filter_changed", { topic_slug: nextTopic, action: nextTopic ? "applied" : "cleared" });
    }
    setTopic(nextTopic);
  };
  const clearAll = () => {
    setQuery("");
    selectTopic(null);
    setSavedOnly(false);
  };

  const chip = (active: boolean) =>
    cn(
      "inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm transition-colors",
      active ? "border-ink bg-ink text-paper" : "border-rule text-ink-2 hover:border-ink-3 hover:text-ink",
    );

  return (
    <div className="mt-12">
      <div className="sticky top-16 z-20 -mx-5 border-b border-rule bg-paper/95 px-5 pb-4 pt-4 backdrop-blur-sm sm:mx-0 sm:px-0">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
          <label htmlFor="explore-search" className="sr-only">
            Search stories
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            id="explore-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “pricing”, “Nvidia” or “switching costs”"
            autoComplete="off"
            className="h-14 w-full rounded-full border border-rule bg-paper pl-12 pr-12 font-sans text-base text-ink placeholder:text-ink-3 focus:border-ink-3 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-3 hover:bg-paper-2 hover:text-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by topic">
          <button type="button" className={chip(topic === null)} aria-pressed={topic === null} onClick={() => selectTopic(null)}>
            All topics
          </button>
          {topics.map((t) => (
            <button
              key={t.slug}
              type="button"
              className={chip(topic === t.slug)}
              aria-pressed={topic === t.slug}
              onClick={() => selectTopic(topic === t.slug ? null : t.slug)}
            >
              {t.name}
              <span className="tabular-nums opacity-60">{t.count}</span>
            </button>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-rule sm:block" aria-hidden />
          <button type="button" className={chip(savedOnly)} aria-pressed={savedOnly} onClick={() => setSavedOnly((v) => !v)}>
            <Bookmark className="size-3.5" aria-hidden />
            Saved
            {hydrated && <span className="tabular-nums opacity-60">{bookmarks.length}</span>}
          </button>
        </div>
      </div>

      <p className="mt-6 text-sm text-ink-3" role="status" aria-live="polite">
        {results.length} {results.length === 1 ? "story" : "stories"}
        {hasFilters && (
          <>
            {" "}
            ·{" "}
            <button type="button" onClick={clearAll} className="link-underline hover:text-ink">
              Clear filters
            </button>
          </>
        )}
      </p>

      {results.length > 0 ? (
        <div className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((l) => (
            <LectureCard key={l.slug} lecture={l} headingLevel={2} />
          ))}
        </div>
      ) : (
        <EmptyState noStories={lectures.length === 0} savedOnly={savedOnly} hasBookmarks={bookmarks.length > 0} query={deferredQuery} onClear={clearAll} />
      )}
    </div>
  );
}

function EmptyState({ noStories, savedOnly, hasBookmarks, query, onClear }: { noStories: boolean; savedOnly: boolean; hasBookmarks: boolean; query: string; onClear: () => void }) {
  if (noStories) {
    return (
      <div className="mt-10 rounded-[8px] border border-dashed border-rule px-6 py-16 text-center">
        <p className="display text-3xl">No stories yet.</p>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink-2">The first stories are being written. Check back soon.</p>
      </div>
    );
  }
  const noSaved = savedOnly && !hasBookmarks;
  return (
    <div className="mt-10 rounded-[8px] border border-dashed border-rule px-6 py-16 text-center">
      <p className="display text-3xl">{noSaved ? "Nothing saved yet." : "No stories match."}</p>
      <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink-2">
        {noSaved ? (
          <>
            Tap the <Bookmark className="inline size-4 -translate-y-px" aria-label="bookmark" /> on any story to keep it
            here. Saved stories stay in this browser—no account needed.
          </>
        ) : query.trim() ? (
          <>There’s nothing for “{query.trim()}” yet. Try a company name or a broader idea like “pricing” or “platform”.</>
        ) : (
          <>Try removing a filter.</>
        )}
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-6 inline-flex h-10 items-center rounded-full border border-ink/80 px-5 text-sm font-medium hover:bg-ink hover:text-paper"
      >
        Show all stories
      </button>
    </div>
  );
}
