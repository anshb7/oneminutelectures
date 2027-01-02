import type { Metadata } from "next";
import Link from "next/link";
import { PALETTES } from "@/lib/covers";
import { PageStage } from "@/components/layout/PageStage";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About",
  description:
    "What OffSyllabus is, and how its stories are made and sourced.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageStage palette={PALETTES.paper} title="The good stuff they left off the syllabus" />
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
      <div className="article-body mt-12">
        <p>
          School covers a lot, but it skips most of the good stuff. Why Zara sends out half-empty trucks. How Ireland got
          by for months with its banks shut. What a house beat does to your brain.
        </p>
        <p>
          OffSyllabus tells those stories. Each one really happened, and each one shows you why something works the way it
          does.
        </p>
        <p>There are no tests and nothing to finish. Read one, tell a friend, come back whenever you like.</p>
      </div>

      <section aria-labelledby="depths-heading" className="mt-20">
        <h2 id="depths-heading" className="display text-3xl sm:text-4xl">Short or long</h2>
        <dl className="mt-8 divide-y divide-rule border-y border-rule">
          {[
            ["1 Minute", "What happened and why, in about a minute."],
            ["5 Minutes", "The full story, how it works, and where else you'll see it."],
          ].map(([term, desc]) => (
            <div key={term} className="grid gap-1 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="font-serif text-[1.1875rem] text-ink-3">{term}</dt>
              <dd className="font-serif text-[1.1875rem] leading-snug text-ink">{desc}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="how-stories-are-made" aria-labelledby="standards-heading" className="mt-20 scroll-mt-24">
        {/* Old links pointed at #editorial-standards. */}
        <span id="editorial-standards" aria-hidden />
        <h2 id="standards-heading" className="display text-3xl sm:text-4xl">How stories are made</h2>
        <ul className="mt-8 space-y-5 leading-relaxed text-ink-2">
          <li className="border-l-2 border-accent pl-5 text-ink">
            <strong className="font-semibold">Every story is generated with AI</strong>, from web research: company
            filings, official histories and reporting.
          </li>
          <li className="border-l-2 border-rule pl-5">
            Each story lists its sources. The small numbers in the text show which source each part came from, so you can
            check it yourself. Only pages the research actually opened can be cited.
          </li>
          <li className="border-l-2 border-rule pl-5">
            The numbers show where the information came from. They don’t mean someone else has fact-checked the story.
          </li>
          <li className="border-l-2 border-rule pl-5">
            If the famous version of a story goes further than the evidence, the story says so.
          </li>
          <li className="border-l-2 border-rule pl-5">
            The drawings are original. We don’t use company logos, or photos we don’t have the rights to.
          </li>
        </ul>
      </section>

      <div className="mt-16">
        <Link
          href="/explore"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[0.9375rem] font-medium text-paper hover:bg-ink-2"
        >
          Explore stories <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      </div>
    </>
  );
}
