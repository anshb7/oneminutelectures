import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why OneMinuteLectures teaches big ideas through real-world case studies, and how each story is built and sourced.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-12 sm:px-8 md:pt-20">
      <p className="eyebrow text-accent">About</p>
      <h1 className="display mt-5 text-5xl sm:text-[4rem]">Sometimes, all it takes is a good story.</h1>

      <div className="article-body mt-12">
        <p className="dropcap">
          We believe understanding the world shouldn’t require reading an entire textbook or sitting through hours of
          lectures. Sometimes, all it takes is a good story.
        </p>
        <p>
          OneMinuteLectures starts every idea with something that really happened: a company that changed how it
          delivered a product, a price that refused to move, a platform that made switching hard. The story comes
          first. The concept underneath it comes second—once you already care about the answer.
        </p>
        <p>
          It is not a course, and there is nothing to pass. It is for anyone who has wondered how something in business,
          markets or technology actually works, and wants a clear explanation without the jargon.
        </p>
      </div>

      <section aria-labelledby="depths-heading" className="mt-20">
        <h2 id="depths-heading" className="display text-3xl sm:text-4xl">Read at the depth you want</h2>
        <dl className="mt-8 divide-y divide-rule border-y border-rule">
          {[
            ["1 Minute", "The story, the idea underneath it, and one takeaway."],
            ["5 Minutes", "The context, decisions, mechanisms and outcome, section by section."],
            ["Deep Dive", "Economics, trade-offs, competing explanations and limits of the lesson."],
          ].map(([term, desc]) => (
            <div key={term} className="grid gap-1 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="eyebrow pt-1 text-accent">{term}</dt>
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
            Every story lists the sources it draws on, and numbered markers in the text show which sources informed each
            passage, so you can check the evidence yourself. Only pages the research actually opened can be cited.
          </li>
          <li className="border-l-2 border-rule pl-5">
            Those markers are a map, not a verdict: they show where a passage draws its evidence from, which is not the
            same as an independent fact-check.
          </li>
          <li className="border-l-2 border-rule pl-5">
            Stories are written to separate what the record shows from interpretation. Where a popular retelling goes
            further than the evidence, the story says so.
          </li>
          <li className="border-l-2 border-rule pl-5">
            Illustrations are original and abstract. We don’t use company logos or photography we don’t have rights to.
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
  );
}
