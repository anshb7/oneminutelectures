"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode, type UIEvent } from "react";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  RotateCcw,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { StoryObject } from "@/components/illustrations/StoryObject";
import { coverPalette } from "@/components/ui/LectureCover";
import { toggleBookmark, useBookmarks } from "@/lib/bookmarks";
import { markRead } from "@/lib/readHistory";
import type { CoverSpec } from "@/lib/covers";
import { cn } from "@/lib/utils";

export interface FeedItem {
  slug: string;
  title: string;
  company: string;
  category: string;
  hook: string;
  story: string;
  caseStudy: string;
  takeaway: string;
  /** Number of cited sources, shown with the AI disclosure. */
  sources: number;
  fiveMinutes: number;
  cover: CoverSpec | null;
}

const HINT_KEY = "oml:feed-hint:v1";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollBehavior = (): ScrollBehavior => (reducedMotion() ? "auto" : "smooth");

/** Stories over ~110 words get two slides, split at the sentence boundary nearest the middle, so text never needs scrolling. */
function splitStory(story: string): string[] {
  if (story.split(/\s+/).length <= 110) return [story];
  const sentences = story.match(/[^.!?]+[.!?]+["”’)]*\s*/g);
  if (!sentences || sentences.length < 2 || sentences.join("").length !== story.length) return [story];
  let best = 1;
  let bestDiff = Infinity;
  let acc = 0;
  for (let i = 0; i < sentences.length - 1; i++) {
    acc += sentences[i].length;
    const diff = Math.abs(acc - story.length / 2);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i + 1;
    }
  }
  return [sentences.slice(0, best).join("").trim(), sentences.slice(best).join("").trim()];
}

/**
 * Full-screen, reels-style reading: swipe up/down between stories, left/right through one story's
 * one-minute version (cover → story → takeaway → go deeper). Built on native CSS scroll snapping, so
 * it moves at the browser's own scroll speed with momentum, and works with wheel, trackpad and keys.
 */
export function FeedClient({ items }: { items: FeedItem[] }) {
  const router = useRouter();
  const feedRef = useRef<HTMLDivElement>(null);
  const reelRefs = useRef<(HTMLElement | null)[]>([]);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [hint, setHint] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const bookmarks = useBookmarks();
  const total = items.length;

  // The feed owns the screen: stop the page underneath from scrolling or rubber-banding.
  useEffect(() => {
    const html = document.documentElement;
    const prev = { overflow: html.style.overflow, overscroll: html.style.overscrollBehavior };
    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    return () => {
      html.style.overflow = prev.overflow;
      html.style.overscrollBehavior = prev.overscroll;
      clearTimeout(toastTimer.current);
    };
  }, []);

  // Resume at ?s=<slug> (set as you swipe, so reloads, shares and "back" land on the same story).
  const startSlug = useRef<string | null | undefined>(undefined);
  useLayoutEffect(() => {
    // Read once: the URL is rewritten as you swipe.
    if (startSlug.current === undefined) startSlug.current = new URLSearchParams(window.location.search).get("s");
    const s = startSlug.current;
    const i = s ? items.findIndex((x) => x.slug === s) : -1;
    const feed = feedRef.current;
    const reel = reelRefs.current[i];
    if (i > 0 && feed && reel) {
      feed.scrollTop = reel.offsetTop;
      activeRef.current = i;
      setActive(i);
    }
    try {
      if (!localStorage.getItem(HINT_KEY)) setHint(true);
    } catch {}
  }, [items]);

  const dismissHint = useCallback(() => {
    setHint(false);
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch {}
  }, []);

  // Which story is on screen.
  useEffect(() => {
    const root = feedRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.index);
          activeRef.current = i;
          setActive(i);
        }
      },
      { root, threshold: 0.6 },
    );
    reelRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [total]);

  useEffect(() => {
    const item = items[active];
    const url = new URL(window.location.href);
    url.searchParams.delete("source");
    if (!item || active === 0) url.searchParams.delete("s");
    else url.searchParams.set("s", item.slug);
    window.history.replaceState(window.history.state, "", url);
    // Warm up the full article for the story on screen and the next one, so "Go deeper" opens instantly.
    if (item) router.prefetch(`/lectures/${item.slug}`);
    if (items[active + 1]) router.prefetch(`/lectures/${items[active + 1].slug}`);
    if (active > 0) dismissHint();
  }, [active, items, router, dismissHint]);

  const goTo = useCallback(
    (i: number) => {
      const target = Math.max(0, Math.min(total, i)); // index `total` is the end card
      reelRefs.current[target]?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    },
    [total],
  );

  const slideBy = useCallback((delta: number) => {
    const t = trackRefs.current[activeRef.current];
    if (t) t.scrollBy({ left: delta * t.clientWidth, behavior: scrollBehavior() });
  }, []);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  }, []);

  const onSave = useCallback(
    (slug: string, wasSaved: boolean) => {
      toggleBookmark(slug);
      if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
        posthog.capture("feed_lecture_bookmark_toggled", { lecture_slug: slug, action: wasSaved ? "removed" : "saved" });
      }
      flash(wasSaved ? "Removed from saved" : "Saved for later");
    },
    [flash],
  );

  const onShare = useCallback(
    async (item: FeedItem) => {
      const url = `${window.location.origin}/lectures/${item.slug}`;
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({ title: item.title, text: item.hook, url });
          if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
            posthog.capture("feed_lecture_shared", { lecture_slug: item.slug, method: "native" });
          }
          return;
        } catch (err) {
          if ((err as DOMException)?.name === "AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
          posthog.capture("feed_lecture_shared", { lecture_slug: item.slug, method: "clipboard" });
        }
        flash("Link copied");
      } catch {
        flash("Couldn’t copy the link");
      }
    },
    [flash],
  );

  // Keyboard: ↑/↓ (or j/k, space) between stories, ←/→ through a story, Esc to leave.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === " " && t.closest("a, button")) return;
      const i = activeRef.current;
      const map: Record<string, () => void> = {
        ArrowDown: () => goTo(i + 1),
        PageDown: () => goTo(i + 1),
        j: () => goTo(i + 1),
        " ": () => goTo(i + (e.shiftKey ? -1 : 1)),
        ArrowUp: () => goTo(i - 1),
        PageUp: () => goTo(i - 1),
        k: () => goTo(i - 1),
        ArrowRight: () => slideBy(1),
        l: () => slideBy(1),
        ArrowLeft: () => slideBy(-1),
        h: () => slideBy(-1),
        Escape: () => router.push("/"),
      };
      const action = map[e.key];
      if (action) {
        e.preventDefault();
        action();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, slideBy, router]);

  const registerReel = useCallback((i: number, el: HTMLElement | null) => {
    reelRefs.current[i] = el;
  }, []);
  const registerTrack = useCallback((i: number, el: HTMLDivElement | null) => {
    trackRefs.current[i] = el;
  }, []);

  const onEndCard = active >= total;
  const p = onEndCard ? { fg: "var(--color-ink)", bg: "var(--color-paper)", accent: "var(--color-accent)" } : coverPalette(items[active]?.slug ?? "", items[active]?.cover);

  if (total === 0) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-paper px-6 text-center">
        <p className="display text-3xl">No stories yet.</p>
        <Link href="/" className="pressable rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper">
          Back home
        </Link>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-ink" style={{ background: p.bg }}>
      {/* Top bar: tinted to whichever story is on screen. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-30 pt-[env(safe-area-inset-top)] transition-colors duration-300"
        style={{ color: p.fg }}
      >
        <div className="mx-auto flex h-14 max-w-[520px] items-center justify-between px-3">
          <Link
            href="/"
            aria-label="Close and go home"
            className="pressable pointer-events-auto inline-flex size-10 items-center justify-center rounded-full backdrop-blur-sm"
            style={{ background: `color-mix(in srgb, ${p.fg} 12%, transparent)` }}
          >
            <X className="size-5" aria-hidden />
          </Link>
          <p className="text-xs font-medium tabular-nums opacity-75" aria-live="polite">
            {onEndCard ? "All caught up" : `${active + 1} of ${total}`}
          </p>
          <Link
            href="/explore"
            aria-label="Explore all stories"
            className="pressable pointer-events-auto inline-flex size-10 items-center justify-center rounded-full backdrop-blur-sm"
            style={{ background: `color-mix(in srgb, ${p.fg} 12%, transparent)` }}
          >
            <Compass className="size-5" aria-hidden />
          </Link>
        </div>
      </div>

      <div
        ref={feedRef}
        role="feed"
        aria-label="Stories"
        aria-busy="false"
        className="no-scrollbar h-dvh snap-y snap-mandatory overflow-y-auto overscroll-y-none"
      >
        {items.map((item, i) => (
          <Reel
            key={item.slug}
            item={item}
            index={i}
            total={total}
            saved={bookmarks.includes(item.slug)}
            onSave={onSave}
            onShare={onShare}
            onNext={goTo}
            onSlide={dismissHint}
            registerReel={registerReel}
            registerTrack={registerTrack}
          />
        ))}

        <section
          ref={(el) => registerReel(total, el)}
          data-index={total}
          aria-label="End of stories"
          className="flex h-dvh snap-start snap-always flex-col items-center justify-center bg-paper px-6 text-center"
        >
          <p className="eyebrow text-accent">That’s every story</p>
          <p className="display mt-4 max-w-xs text-4xl">You’re all caught up.</p>
          <p className="mt-4 max-w-xs leading-relaxed text-ink-2">New stories land here as they’re written.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => goTo(0)}
              className="pressable inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-paper"
            >
              <RotateCcw className="size-4" aria-hidden /> Start over
            </button>
            <Link
              href="/explore?saved=1"
              className="pressable inline-flex h-11 items-center justify-center gap-2 rounded-full border border-rule px-5 text-sm text-ink-2"
            >
              <Bookmark className="size-4" aria-hidden /> Your saved stories
            </Link>
          </div>
        </section>
      </div>

      {/* Desktop: explicit up/down controls beside the column. */}
      <div className="absolute right-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-2 md:flex" style={{ color: p.fg }}>
        <RoundButton label="Previous story (↑)" onClick={() => goTo(active - 1)} disabled={active === 0} fg={p.fg}>
          <ChevronUp className="size-5" aria-hidden />
        </RoundButton>
        <RoundButton label="Next story (↓)" onClick={() => goTo(active + 1)} disabled={onEndCard} fg={p.fg}>
          <ChevronDown className="size-5" aria-hidden />
        </RoundButton>
      </div>

      {/* First visit: how to move around. Disappears on the first swipe. */}
      {hint && !onEndCard && (
        <div className="pointer-events-none absolute inset-x-0 top-[calc(5.5rem+env(safe-area-inset-top))] z-30 flex justify-center px-6">
          <div className="animate-rise flex items-center gap-4 rounded-full bg-ink/85 px-5 py-3 text-[0.8125rem] text-paper shadow-lg backdrop-blur">
            <span className="inline-flex items-center gap-1.5">
              <ChevronUp className="size-4 animate-bounce" aria-hidden /> Next story
            </span>
            <span className="h-4 w-px bg-paper/30" aria-hidden />
            <span className="inline-flex items-center gap-1.5">
              <ChevronLeft className="size-4 animate-nudge-x" aria-hidden /> Keep reading
            </span>
          </div>
        </div>
      )}

      <div role="status" aria-live="polite" className="pointer-events-none absolute inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] z-40 flex justify-center">
        {toast && <span className="animate-rise rounded-full bg-ink px-4 py-2 text-sm text-paper shadow-lg">{toast}</span>}
      </div>
    </div>
  );
}

function RoundButton({
  label,
  onClick,
  disabled,
  fg,
  children,
  className,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  fg: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "pressable inline-flex size-11 items-center justify-center rounded-full backdrop-blur-sm transition-opacity disabled:opacity-0",
        className,
      )}
      style={{ background: `color-mix(in srgb, ${fg} 14%, transparent)`, color: fg }}
    >
      {children}
    </button>
  );
}

/* ---------- One story ---------- */

type ReelProps = {
  item: FeedItem;
  index: number;
  total: number;
  saved: boolean;
  onSave: (slug: string, wasSaved: boolean) => void;
  onShare: (item: FeedItem) => void;
  onNext: (i: number) => void;
  onSlide: () => void;
  registerReel: (i: number, el: HTMLElement | null) => void;
  registerTrack: (i: number, el: HTMLDivElement | null) => void;
};

const Reel = memo(function Reel({ item, index, saved, onSave, onShare, onNext, onSlide, registerReel, registerTrack }: ReelProps) {
  const p = coverPalette(item.slug, item.cover);
  const parts = useMemo(() => splitStory(item.story), [item.story]);
  const count = parts.length + 3; // cover + story part(s) + takeaway + go deeper
  const [slide, setSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const deeperHref = `/lectures/${item.slug}?depth=five`;

  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const s = Math.round(el.scrollLeft / el.clientWidth);
    if (s !== slide) {
      setSlide(s);
      onSlide();
      // Reaching the takeaway finishes the one-minute story (counts toward series progress).
      if (s >= count - 2) markRead(item.slug, "feed");
    }
  };

  const slideTo = (s: number) => {
    const el = trackRef.current;
    if (el) el.scrollTo({ left: s * el.clientWidth, behavior: scrollBehavior() });
  };

  // Phones: tap the right edge to advance, the left edge to go back (like stories). The last slide's right edge moves to the next story.
  const onTap = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    if (window.getSelection()?.toString()) return;
    const x = e.clientX / window.innerWidth;
    if (x > 0.72) {
      if (slide >= count - 1) onNext(index + 1);
      else slideTo(slide + 1);
    } else if (x < 0.28 && slide > 0) {
      slideTo(slide - 1);
    }
  };

  const text = { color: p.fg };
  const muted = { color: `color-mix(in srgb, ${p.fg} 72%, transparent)` };

  return (
    <section
      ref={(el) => registerReel(index, el)}
      data-index={index}
      aria-roledescription="story"
      aria-label={item.title}
      className="relative h-dvh snap-start snap-always overflow-hidden"
      style={{ background: p.bg, ...text }}
    >
      {/* Progress through this story's slides. */}
      <div className="absolute inset-x-0 top-[calc(3.5rem+env(safe-area-inset-top))] z-20 mx-auto flex max-w-[520px] gap-1 px-4" aria-hidden>
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full" style={{ background: `color-mix(in srgb, ${p.fg} 22%, transparent)` }}>
            <span
              className="block h-full origin-left rounded-full transition-transform duration-300 ease-[var(--ease-out-soft)]"
              style={{ background: p.fg, transform: `scaleX(${i <= slide ? 1 : 0})` }}
            />
          </span>
        ))}
      </div>

      <div
        ref={(el) => {
          trackRef.current = el;
          registerTrack(index, el);
        }}
        onScroll={onScroll}
        onClick={onTap}
        aria-roledescription="carousel"
        className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {/* 1. Cover */}
        <Slide n={1} count={count}>
          {/* Art takes only the height the text leaves free, so on short screens (in-app browsers,
              Safari with toolbars) it shrinks instead of running under the title. */}
          <div className="mx-auto flex h-full max-w-[520px] flex-col pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-[calc(4.75rem+env(safe-area-inset-top))]">
            <div className="relative min-h-0 flex-1" aria-hidden>
              <div className="absolute inset-0 grid place-items-center">
                <StoryObject slug={item.slug} className="h-[72%] max-h-72 w-auto" />
              </div>
            </div>
            <div className="shrink-0 px-6 pt-4">
              <p className="eyebrow" style={{ color: p.accent }}>
                {item.category} <span className="mx-1.5 opacity-50">/</span> <span style={muted}>{item.company}</span>
              </p>
              <h2 className="display mt-3 text-[clamp(1.9rem,4.8svh,3rem)]">{item.title}</h2>
              <p className="mt-3 font-serif text-[clamp(1.05rem,2.4svh,1.4rem)] italic leading-snug" style={muted}>
                {item.hook}
              </p>
              <div className="mt-5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => slideTo(1)}
                  className="pressable inline-flex items-center gap-2 text-sm font-medium"
                >
                  Read in a minute <ChevronRight className="size-4 animate-nudge-x" aria-hidden />
                </button>
                <AiNote sources={item.sources} style={muted} />
              </div>
            </div>
          </div>
        </Slide>

        {/* 2. The story (one or two slides) */}
        {parts.map((part, i) => (
          <Slide key={i} n={i + 2} count={count}>
            <SlideBody>
              <p className="eyebrow" style={{ color: p.accent }}>
                The story{parts.length > 1 && <span style={muted}> · {i + 1}/{parts.length}</span>}
              </p>
              <p className="mt-4 font-sans text-[clamp(1rem,2.2svh,1.1875rem)] leading-[1.65] text-pretty">{part}</p>
            </SlideBody>
          </Slide>
        ))}

        {/* 3. The receipts (case study) + takeaway */}
        <Slide n={parts.length + 2} count={count}>
          <SlideBody>
            <p className="eyebrow" style={muted}>
              The receipts
            </p>
            <p className="mt-3 text-[clamp(0.98rem,2svh,1.1rem)] leading-relaxed" style={muted}>
              {item.caseStudy}
            </p>
            <div className="my-8 h-px" style={{ background: `color-mix(in srgb, ${p.fg} 20%, transparent)` }} />
            <p className="eyebrow" style={{ color: p.accent }}>
              So basically
            </p>
            <blockquote className="mt-3 font-serif text-[clamp(1.5rem,3.6svh,2rem)] italic leading-[1.25] text-balance">
              {item.takeaway}
            </blockquote>
          </SlideBody>
        </Slide>

        {/* 4. Go deeper */}
        <Slide n={count} count={count}>
          <SlideBody>
            <p className="eyebrow" style={{ color: p.accent }}>
              That was one minute
            </p>
            <p className="display mt-4 text-[clamp(2rem,4.6svh,2.75rem)]">Curious how it actually worked?</p>
            <div className="mt-8 flex flex-col gap-3">
              <Link
                href={deeperHref}
                onClick={() => {
                  if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
                    posthog.capture("feed_deep_reading_started", { lecture_slug: item.slug, placement: "end_card" });
                  }
                }}
                className="pressable inline-flex h-12 items-center justify-between gap-3 rounded-full px-6 text-[0.9375rem] font-medium"
                style={{ background: p.fg, color: p.bg }}
              >
                Continue in {item.fiveMinutes} minutes <ArrowRight className="size-4" aria-hidden />
              </Link>
              <button
                type="button"
                onClick={() => onNext(index + 1)}
                className="pressable inline-flex h-12 items-center justify-between gap-3 rounded-full border px-6 text-[0.9375rem]"
                style={{ borderColor: `color-mix(in srgb, ${p.fg} 35%, transparent)` }}
              >
                Next story <ChevronDown className="size-4" aria-hidden />
              </button>
            </div>

          </SlideBody>
        </Slide>
      </div>

      {/* Desktop: side arrows for the slides. */}
      <button
        type="button"
        aria-label="Previous part (←)"
        onClick={() => slideTo(slide - 1)}
        className={cn(
          "pressable absolute left-[max(1rem,calc(50%-330px))] top-1/2 z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur-sm transition-opacity md:inline-flex",
          slide === 0 && "pointer-events-none opacity-0",
        )}
        style={{ background: `color-mix(in srgb, ${p.fg} 14%, transparent)` }}
      >
        <ChevronLeft className="size-5" aria-hidden />
      </button>
      <button
        type="button"
        aria-label="Next part (→)"
        onClick={() => slideTo(slide + 1)}
        className={cn(
          "pressable absolute right-[max(5rem,calc(50%-330px))] top-1/2 z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur-sm transition-opacity md:inline-flex",
          slide >= count - 1 && "pointer-events-none opacity-0",
        )}
        style={{ background: `color-mix(in srgb, ${p.fg} 14%, transparent)` }}
      >
        <ChevronRight className="size-5" aria-hidden />
      </button>

      {/* Actions, always in thumb reach. */}
      <div className="absolute inset-x-0 bottom-0 z-20 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-[520px] items-center gap-2 px-4">
          <Link
            href={deeperHref}
            onClick={() => {
              if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
                posthog.capture("feed_deep_reading_started", { lecture_slug: item.slug, placement: "action_bar" });
              }
            }}
            className="pressable inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium backdrop-blur-sm"
            style={{ background: `color-mix(in srgb, ${p.fg} 14%, transparent)` }}
          >
            <span className="truncate">Go deeper · {item.fiveMinutes} min</span>
            <ArrowRight className="size-4 shrink-0" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => onSave(item.slug, saved)}
            aria-pressed={saved}
            aria-label={saved ? `Remove “${item.title}” from saved` : `Save “${item.title}”`}
            className="pressable inline-flex size-11 items-center justify-center rounded-full backdrop-blur-sm"
            style={{ background: `color-mix(in srgb, ${p.fg} 14%, transparent)` }}
          >
            {saved ? (
              <BookmarkCheck className="size-5" style={{ color: p.accent, fill: `color-mix(in srgb, ${p.accent} 25%, transparent)` }} aria-hidden />
            ) : (
              <Bookmark className="size-5" aria-hidden />
            )}
          </button>
          <button
            type="button"
            onClick={() => onShare(item)}
            aria-label={`Share “${item.title}”`}
            className="pressable inline-flex size-11 items-center justify-center rounded-full backdrop-blur-sm"
            style={{ background: `color-mix(in srgb, ${p.fg} 14%, transparent)` }}
          >
            <Share2 className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
});

function AiNote({ sources, style }: { sources: number; style: CSSProperties }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-xs" style={style}>
      <Sparkles className="size-3.5" aria-hidden />
      AI-generated · {sources} {sources === 1 ? "source" : "sources"}
    </span>
  );
}

function Slide({ n, count, children }: { n: number; count: number; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${n} of ${count}`}
      className="relative h-full w-full shrink-0 snap-center snap-always overflow-hidden"
    >
      {children}
    </div>
  );
}

/** "safe" alignment: if text is ever taller than the screen, it starts at the top instead of being clipped. */
function SlideBody({ children, end }: { children: ReactNode; end?: boolean }) {
  return (
    <div
      className={cn(
        "no-scrollbar relative mx-auto flex h-full max-w-[520px] flex-col overflow-y-auto px-6",
        "pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-[calc(5rem+env(safe-area-inset-top))]",
        end ? "justify-end-safe" : "justify-center-safe",
      )}
    >
      {children}
    </div>
  );
}
