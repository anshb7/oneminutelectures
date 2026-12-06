"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import posthog from "posthog-js";

const CARD_WIDTH = 320;
const MARGIN = 12;
const GAP = 8;

interface Position {
  left: number;
  top: number;
  width: number;
  above: boolean;
}

/**
 * A word in the story readers can tap to see what it means. The card is portalled to <body> and fixed to the
 * viewport (the reading panels animate with transforms, which would trap a fixed element), placed below the
 * word, or above it near the bottom of the screen. Tap again, tap elsewhere, press Escape or scroll to close.
 */
export function GlossaryTerm({
  children,
  term,
  definition,
  slug,
}: {
  children: ReactNode;
  term: string;
  definition: string;
  slug: string;
}) {
  const [pos, setPos] = useState<Position | null>(null);
  const trigger = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const id = useId();
  const open = pos !== null;

  const close = useCallback(() => setPos(null), []);

  const toggle = () => {
    if (open) return close();
    const el = trigger.current;
    if (!el) return;
    // A term can wrap across lines; anchor to the line the reader tapped (the first box).
    const r = el.getClientRects()[0] ?? el.getBoundingClientRect();
    const vw = window.innerWidth;
    const width = Math.min(CARD_WIDTH, vw - MARGIN * 2);
    const left = Math.min(Math.max(r.left + r.width / 2 - width / 2, MARGIN), vw - width - MARGIN);
    const above = r.bottom + 180 > window.innerHeight && r.top > 180;
    setPos({ left, width, above, top: above ? r.top - GAP : r.bottom + GAP });
    posthog.capture("glossary_term_opened", { lecture_slug: slug, term });
  };

  useEffect(() => {
    if (!open) return;
    const startY = window.scrollY;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        trigger.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!trigger.current?.contains(t) && !card.current?.contains(t)) close();
    };
    // Small scrolls happen while tapping on phones; only a real scroll closes the card.
    const onScroll = () => Math.abs(window.scrollY - startY) > 40 && close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", close);
    };
  }, [open, close]);

  return (
    <>
      {/* A span, not a <button>: buttons can't wrap mid-phrase, which would leave ragged lines in the text. */}
      <span
        ref={trigger}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        }}
        className={
          "cursor-pointer rounded-[2px] underline decoration-dotted decoration-[1.5px] underline-offset-[0.22em] transition-colors " +
          (open ? "bg-accent-soft decoration-accent" : "decoration-accent/60 hover:decoration-accent")
        }
      >
        {children}
      </span>
      {open &&
        createPortal(
          <div
            ref={card}
            id={id}
            role="tooltip"
            style={{ left: pos.left, top: pos.top, width: pos.width }}
            className={
              "fixed z-50 animate-fade rounded-[8px] border border-rule bg-paper px-4 py-3.5 shadow-lg shadow-black/10 " +
              (pos.above ? "-translate-y-full" : "")
            }
          >
            <p className="eyebrow text-accent">{term}</p>
            <p className="mt-1.5 font-sans text-[0.9375rem] leading-relaxed text-ink-2">{definition}</p>
          </div>,
          document.body,
        )}
    </>
  );
}
