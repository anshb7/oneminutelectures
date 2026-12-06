import type { NumberedSource } from "@/lib/content";
import type { AlsoExplains as Item } from "@/lib/types";
import { Citations } from "./Citations";

/** Everyday things the story's idea also explains. Shown below both reading depths. */
export function AlsoExplains({ items, sources }: { items: Item[] | undefined; sources: NumberedSource[] }) {
  if (!items?.length) return null;
  return (
    <section aria-labelledby="also-explains-heading">
      <h2 id="also-explains-heading" className="display text-3xl">
        This also explains
      </h2>
      <p className="mt-2 text-ink-3">The same idea, somewhere you’ll recognise.</p>
      <ul className="mt-6">
        {items.map((a, i) => (
          <li key={i} className="border-t border-rule py-6">
            <p className="font-serif text-[1.375rem] leading-snug text-ink">{a.question}</p>
            <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink-2">
              {a.answer}
              <Citations ids={a.source_ids} sources={sources} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
