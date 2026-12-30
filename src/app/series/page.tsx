import type { Metadata } from "next";
import { getAllSeries } from "@/lib/content";
import { PALETTES, tint } from "@/lib/covers";
import { PageStage } from "@/components/layout/PageStage";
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
    <>
      <PageStage palette={PALETTES.plum} title="Series" intro={DESCRIPTION} />
      <ul className="mx-auto grid max-w-6xl gap-5 px-5 pt-10 sm:px-8 md:grid-cols-2 md:pt-14">
        {all.map((s, i) => (
          <li key={s.slug} className="md:last:odd:col-span-2">
            <SeriesCard series={s} palette={tint(i)} />
          </li>
        ))}
      </ul>
    </>
  );
}
