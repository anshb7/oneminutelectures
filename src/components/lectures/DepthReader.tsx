"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import posthog from "posthog-js";
import type { Depth } from "@/lib/types";
import { DEPTH_LABELS } from "@/lib/site";
import { cn } from "@/lib/utils";

const ORDER: Depth[] = ["one", "five"];
/** Old links may still say ?depth=deep (the retired third depth); the five-minute version now covers it. */
const parseDepth = (v: string | null): Depth => (v === "five" || v === "deep" ? "five" : "one");

const DepthContext = createContext<(d: Depth) => void>(() => {});

/**
 * Renders both depths in the server HTML (good for no-JS readers and crawlers) and shows one at a time.
 * The active depth is mirrored to `?depth=` with history.replaceState — no navigation, no reload.
 */
export function DepthReader({ panels, minutes }: { panels: Record<Depth, ReactNode>; minutes: Record<Depth, number> }) {
  const [depth, setDepthState] = useState<Depth>("one");
  const [animate, setAnimate] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<Depth, HTMLButtonElement | null>>({ one: null, five: null });

  // Initial depth from the URL (static pages can't read searchParams on the server).
  useEffect(() => {
    const read = () => {
      const d = new URLSearchParams(window.location.search).get("depth");
      setDepthState(parseDepth(d));
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  const setDepth = useCallback((d: Depth, opts: { scroll?: boolean } = {}) => {
    if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
      posthog.capture("reading_depth_selected", { depth: d });
    }
    setAnimate(true);
    setDepthState(d);
    const url = new URL(window.location.href);
    if (d === "one") url.searchParams.delete("depth");
    else url.searchParams.set("depth", d);
    window.history.replaceState(window.history.state, "", url);

    // Keep the reader oriented: if the selector has scrolled away, bring the start of the text back.
    if (opts.scroll !== false && barRef.current) {
      const top = barRef.current.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        barRef.current.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    }
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = ORDER.indexOf(depth);
    let next: Depth | null = null;
    if (e.key === "ArrowRight") next = ORDER[(i + 1) % ORDER.length];
    if (e.key === "ArrowLeft") next = ORDER[(i - 1 + ORDER.length) % ORDER.length];
    if (e.key === "Home") next = ORDER[0];
    if (e.key === "End") next = ORDER[ORDER.length - 1];
    if (next) {
      e.preventDefault();
      setDepth(next, { scroll: false });
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <DepthContext.Provider value={setDepth}>
      <div ref={barRef} className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-30 -mx-5 scroll-mt-[calc(4rem+env(safe-area-inset-top))] border-b border-rule bg-paper/95 px-5 py-3 backdrop-blur-sm sm:mx-0 sm:px-0">
        <div className="flex items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Reading depth"
            onKeyDown={onKeyDown}
            className="relative grid flex-1 grid-cols-2 rounded-full border border-rule bg-paper-2 p-1 sm:max-w-xs"
          >
            <span
              aria-hidden
              className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/2)] rounded-full bg-ink shadow-sm transition-transform duration-300 ease-[var(--ease-out-soft)]"
              style={{ transform: `translateX(${ORDER.indexOf(depth) * 100}%)` }}
            />
            {ORDER.map((d) => (
              <button
                key={d}
                ref={(el) => {
                  tabRefs.current[d] = el;
                }}
                role="tab"
                type="button"
                id={`depth-tab-${d}`}
                aria-selected={depth === d}
                aria-controls={`depth-panel-${d}`}
                tabIndex={depth === d ? 0 : -1}
                onClick={() => setDepth(d, { scroll: false })}
                className={cn(
                  "relative z-10 rounded-full px-2 py-2 text-[0.8125rem] font-medium transition-colors duration-200 sm:text-sm",
                  depth === d ? "text-paper" : "text-ink-2 hover:text-ink",
                )}
              >
                {DEPTH_LABELS[d]}
              </button>
            ))}
          </div>
          <p className="hidden text-[0.8125rem] text-ink-3 sm:block" aria-live="polite">
            ≈ {minutes[depth]} min read
          </p>
        </div>
      </div>

      {ORDER.map((d) => (
        <div
          key={d}
          role="tabpanel"
          id={`depth-panel-${d}`}
          aria-labelledby={`depth-tab-${d}`}
          hidden={depth !== d}
          className={cn("pt-10", animate && depth === d && "animate-rise")}
        >
          {panels[d]}
        </div>
      ))}
    </DepthContext.Provider>
  );
}

/** In-text prompt to move to another depth, e.g. at the end of the one-minute version. */
export function DepthSwitch({ to, children, className }: { to: Depth; children: ReactNode; className?: string }) {
  const setDepth = useContext(DepthContext);
  return (
    <button
      type="button"
      onClick={() => setDepth(to)}
      className={cn(
        "group inline-flex items-center gap-2 rounded-full border border-ink/80 px-5 py-2.5 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-ink hover:text-paper",
        className,
      )}
    >
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </button>
  );
}
