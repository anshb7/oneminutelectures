import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllSeries, getSeries } from "@/lib/content";
import { tint } from "@/lib/covers";
import { PageStage } from "@/components/layout/PageStage";
import { StoryTile } from "@/components/illustrations/StoryTile";
import { ReadMark, SeriesContinue, SeriesProgress } from "@/components/series/SeriesClient";

export async function generateMetadata({ params }: PageProps<"/series/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const series = await getSeries(slug);
  if (!series) return {};
  return {
    title: series.title,
    description: series.blurb,
    alternates: { canonical: `/series/${series.slug}` },
    openGraph: { title: series.title, description: series.blurb, url: `/series/${series.slug}` },
  };
}

export default async function SeriesPage({ params }: PageProps<"/series/[slug]">) {
  const { slug } = await params;
  const series = await getSeries(slug);
  if (!series) notFound();
  const slugs = series.lectures.map((l) => l.slug);
  const all = await getAllSeries();
  const others = all.filter((s) => s.slug !== series.slug);

  return (
    <>
      <PageStage
        palette={tint(all.findIndex((s) => s.slug === series.slug))}
        title={series.title}
        intro={series.blurb}
        above={<Link href="/series" className="hover:underline">Series</Link>}
      >
        <div className="mt-9 max-w-md space-y-6">
          <SeriesProgress slugs={slugs} />
          <SeriesContinue slugs={slugs} />
        </div>
      </PageStage>
      <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8 md:pt-10">
      <ol>
        {series.lectures.map((l, i) => (
          <li key={l.slug} className="border-b border-rule">
            <Link
              href={`/lectures/${l.slug}`}
              className="group grid grid-cols-[1.5rem_5rem_1fr] items-center gap-4 py-6 sm:grid-cols-[2.5rem_8rem_1fr] sm:gap-7"
            >
              <span className="font-serif text-3xl leading-none text-ink-3">{i + 1}</span>
              <StoryTile slug={l.slug} cover={l.cover} className="sm:size-32" />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-3">
                  {l.company} <ReadMark slug={l.slug} />
                </span>
                <span className="mt-1.5 block font-serif text-[1.375rem] leading-snug text-ink decoration-1 underline-offset-4 group-hover:underline sm:text-[1.75rem]">
                  {l.title}
                </span>
                <span className="mt-2 line-clamp-2 max-w-3xl text-[0.9375rem] leading-relaxed text-ink-2">{l.hook}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {others.length > 0 && (
        <aside className="mt-16">
          <h2 className="display text-3xl">More series</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((s) => (
              <li key={s.slug}>
                <Link href={`/series/${s.slug}`} className="inline-flex h-10 items-center rounded-full border border-rule px-4 text-[0.9375rem] text-ink-2 hover:border-ink-3 hover:text-ink">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
      </div>
    </>
  );
}
