import type { Metadata } from "next";
import { getAllSeries } from "@/lib/content";
import { SeriesCard } from "@/components/series/SeriesCard";

const DESCRIPTION = "Short sets of stories that build on each other. Read them in order, a few minutes at a time.";

export const metadata: Metadata = {
  title: "Series",
  description: DESCRIPTION,
  alternates: { canonical: "/series" },
  openGraph: { title: "Series", description: DESCRIPTION, url: "/series" },
};

export default async function SeriesIndexPage() {
  const all = await getAllSeries();
  return (
    <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-8 md:pt-20">
      <header className="max-w-3xl">
        <h1 className="display text-5xl sm:text-7xl">Series</h1>
        <p className="mt-6 font-serif text-xl leading-snug text-ink-2 sm:text-2xl">{DESCRIPTION}</p>
      </header>
      <ul className="mt-14 grid gap-5 border-t border-rule pt-12 sm:grid-cols-2 lg:grid-cols-3">
        {all.map((s) => (
          <li key={s.slug}>
            <SeriesCard series={s} headingLevel={2} />
          </li>
        ))}
      </ul>
    </div>
  );
}
