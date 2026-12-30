"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Folded by default; opens itself when a source marker in the text (or a #source link) points inside. */
export function SourcesDrawer({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const openFor = (hash: string) => {
      if (/^#sources?-/.test(hash) && ref.current) ref.current.open = true;
    };
    openFor(window.location.hash);
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    // Capture phase: the drawer is open before the browser jumps to the target.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#source"]');
      if (a) openFor(a.getAttribute("href")!);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return (
    <details ref={ref} className="group border-y border-rule">
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[0.9375rem] text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
        {label}
        <span aria-hidden className="text-xl leading-none transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="pb-10 pt-4">{children}</div>
    </details>
  );
}
