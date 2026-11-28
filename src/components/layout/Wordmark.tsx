import { cn } from "@/lib/utils";

/** Typographic wordmark: the name set in the serif, no glyph. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-serif text-[1.4rem] leading-none tracking-[-0.015em] text-ink", className)}>
      Off<span className="italic">Syllabus</span>
    </span>
  );
}
