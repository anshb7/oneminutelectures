import { cn } from "@/lib/utils";

/** Typographic wordmark: a small clock-tick glyph plus the name set in the serif. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-ink", className)}>
      <svg viewBox="0 0 24 24" className="size-[22px]" aria-hidden>
        <circle cx="12" cy="12" r="10.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 12 V3.5 A8.5 8.5 0 0 1 19.36 7.75 Z" fill="var(--color-accent)" />
        <circle cx="12" cy="12" r="1.4" fill="currentColor" />
      </svg>
      <span className="font-serif text-[1.3rem] leading-none tracking-[-0.015em]">
        OneMinute<span className="italic">Lectures</span>
      </span>
    </span>
  );
}
