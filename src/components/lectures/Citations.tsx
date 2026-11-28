import type { NumberedSource } from "@/lib/content";

/** Inline source markers. Each resolves to its entry in the Sources list (#source-{id}). */
export function Citations({ ids, sources }: { ids: string[]; sources: NumberedSource[] }) {
  const resolved = ids
    .map((id) => sources.find((s) => s.id === id))
    .filter((s): s is NumberedSource => Boolean(s))
    .sort((a, b) => a.n - b.n);
  if (resolved.length === 0) return null;

  return (
    <span className="ml-1 inline-flex translate-y-[-0.35em] flex-wrap gap-0.5 align-baseline font-sans">
      <span className="sr-only">Sources:</span>
      {resolved.map((s) => (
        <a
          key={s.id}
          href={`#source-${s.id}`}
          title={`${s.title} — ${s.publisher}`}
          aria-label={`Source ${s.n}: ${s.title}`}
          className="inline-flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-[3px] bg-paper-3/70 px-1 text-[0.6875rem] font-medium leading-none text-ink-2 no-underline transition-colors hover:bg-accent hover:text-paper"
        >
          {s.n}
        </a>
      ))}
    </span>
  );
}
