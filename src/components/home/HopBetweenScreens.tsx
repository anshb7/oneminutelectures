"use client";

import { useEffect } from "react";

/** How far into the next screen, as a share of the window, a scroll has to end before it is carried the rest of the way. */
const THRESHOLD = 0.15;

/**
 * Homepage only. When scrolling stops between two screens (`[data-screen]`), finishes the move: on to the next
 * one past the threshold, otherwise back. It never acts mid-scroll, so the reader's own scrolling always wins.
 * CSS scroll snapping can't do this: its threshold is fixed at half a screen.
 */
export function HopBetweenScreens() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let touching = false;
    let rested = window.scrollY;

    const settle = () => {
      if (touching) return;
      const y = window.scrollY;
      const height = window.innerHeight;
      const down = y > rested;
      rested = y;
      const screens = [...document.querySelectorAll("[data-screen]")].slice(1);
      for (const next of screens) {
        const end = Math.round(next.getBoundingClientRect().top + y);
        const start = end - height; // the last position where only the screen before it shows
        if (y <= start + 1 || y >= end - 1) continue;
        const progress = (y - start) / height;
        const forward = down ? progress > THRESHOLD : progress > 1 - THRESHOLD;
        window.scrollTo({ top: forward ? end : start, behavior: "smooth" });
        return;
      }
    };
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 140);
    };
    const onTouchStart = () => {
      touching = true;
    };
    const onTouchEnd = (e: TouchEvent) => {
      touching = e.touches.length > 0;
      wait();
    };
    window.addEventListener("scroll", wait, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", wait);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, []);
  return null;
}
