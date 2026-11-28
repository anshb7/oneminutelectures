import Link from "next/link";
import type { ResolvedConcept } from "@/lib/content";
import { conceptLabel } from "@/lib/utils";

/** Concepts that appear in another lecture link to it; the rest are plain labels. */
export function RelatedConcepts({ concepts }: { concepts: ResolvedConcept[] }) {
  return (
    <section aria-labelledby="concepts-heading">
      <h2 id="concepts-heading" className="display text-3xl">
        Explore related concepts
      </h2>
      <ul className="mt-6 grid gap-x-8 gap-y-0 sm:grid-cols-2">
        {concepts.map(({ concept, lectures }) => (
          <li key={concept} className="border-t border-rule py-4">
            <p className="font-serif text-[1.1875rem] text-ink">{conceptLabel(concept)}</p>
            {lectures.length > 0 && (
              <p className="mt-1 text-sm text-ink-3">
                Also in{" "}
                {lectures.map((l, i) => (
                  <span key={l.slug}>
                    {i > 0 && ", "}
                    <Link href={`/lectures/${l.slug}`} className="link-underline text-ink-2 hover:text-ink" title={l.title}>
                      {l.company}
                    </Link>
                  </span>
                ))}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
