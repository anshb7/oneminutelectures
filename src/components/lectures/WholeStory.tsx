"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import posthog from "posthog-js";

/**
 * The long version, folded away until asked for. It is always in the HTML (crawlers, no-JS), and links with
 * ?depth=five open it straight away; ?depth=deep is an old link to a retired third depth.
 */
export function WholeStory({ minutes, style, children }: { minutes: number; /** The story's colors. */ style: CSSProperties; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const depth = new URLSearchParams(window.location.search).get("depth");
    if (depth !== "five" && depth !== "deep") return;
    setOpen(true);
    requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: "instant", block: "start" }));
  }, []);

  const show = () => {
    setOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.set("depth", "five");
    window.history.replaceState(window.history.state, "", url);
    if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
      posthog.capture("reading_depth_selected", { depth: "five" });
    }
  };

  return (
    <div ref={ref}>
      {!open && (
        <p className="px-5 pt-16 text-center">
          <button
            type="button"
            onClick={show}
            className="pressable inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink px-6 font-medium text-ink hover:bg-ink hover:text-paper"
          >
            I want the whole story <span className="opacity-60">{minutes} min</span>
            <ChevronDown className="size-4" aria-hidden />
          </button>
        </p>
      )}
      <div id="whole-story" hidden={!open} className={open ? "animate-fade mt-14" : undefined} style={style}>
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24">{children}</div>
      </div>
    </div>
  );
}
