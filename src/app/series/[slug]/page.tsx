import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllSeries, getSeries } from "@/lib/content";
import { LectureCover } from "@/components/ui/LectureCover";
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
  const others = (await getAllSeries()).filter((s) => s.slug !== series.slug);

  return (
    <div className="mx-auto max-w-4xl px-5 pt-12 sm:px-8 md:pt-20">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-3">
        <Link href="/series" className="link-underline hover:text-ink">Series</Link>
        <span className="mx-2" aria-hidden>/</span>
        <span aria-current="page">{series.title}</span>
      </nav>
      <header className="mt-6">
        <h1 className="display text-5xl sm:text-7xl">{series.title}</h1>
        <p className="mt-6 max-w-3xl font-serif text-xl leading-snug text-ink-2 sm:text-2xl">{series.blurb}</p>
        <div className="mt-8 max-w-md space-y-5">
          <SeriesProgress slugs={slugs} />
          <SeriesContinue slugs={slugs} />
        </div>
      </header>

      <ol className="mt-14 border-t border-rule">
        {series.lectures.map((l, i) => (
          <li key={l.slug} className="border-b border-rule">
            <Link
              href={`/lectures/${l.slug}`}
              className="group grid grid-cols-[2.5rem_5rem_1fr] items-start gap-4 py-6 sm:grid-cols-[3rem_7rem_1fr] sm:gap-6"
            >
              <span className="font-serif text-3xl leading-none text-accent">{i + 1}</span>
              <LectureCover slug={l.slug} cover={l.cover} className="aspect-[4/3] rounded-md" />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-3">
                  {l.company} <ReadMark slug={l.slug} />
                </span>
                <span className="mt-1.5 block font-serif text-[1.375rem] leading-snug text-ink decoration-1 underline-offset-4 group-hover:underline sm:text-[1.625rem]">
                  {l.title}
                </span>
                <span className="mt-2 line-clamp-2 block text-[0.9375rem] leading-relaxed text-ink-2">{l.hook}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {others.length > 0 && (
        <aside className="mt-20 border-t border-rule pt-8">
          <p className="eyebrow text-ink-3">More series</p>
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
  );
}
