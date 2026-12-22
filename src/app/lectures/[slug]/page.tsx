import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  getLecture,
  getNextLecture,
  getRelatedLectures,
  getSeriesFor,
  isIndexable,
  numberSources,
  resolveConcepts,
  toSummary,
} from "@/lib/content";
import { IS_PREVIEW, SITE_NAME, SITE_URL } from "@/lib/site";
import { conceptLabel, formatDate, readingMinutes, slugify } from "@/lib/utils";
import { LectureCover } from "@/components/ui/LectureCover";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { ShareButton } from "@/components/ui/ShareButton";
import { LectureCard } from "@/components/lectures/LectureCard";
import { DepthReader } from "@/components/lectures/DepthReader";
import { FiveMinutePanel, OneMinutePanel } from "@/components/lectures/DepthPanels";
import { ReadingProgress } from "@/components/lectures/ReadingProgress";
import { SourcesList } from "@/components/lectures/SourcesList";
import { AlsoExplains } from "@/components/lectures/AlsoExplains";
import { RelatedConcepts } from "@/components/lectures/RelatedConcepts";
import { ReadMarker, SeriesProgress } from "@/components/series/SeriesClient";

export async function generateMetadata({ params }: PageProps<"/lectures/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const lecture = await getLecture(slug);
  if (!lecture) return {};
  const url = `/lectures/${lecture.slug}`;
  // The one-minute hook names the concrete facts people search for; the subtitle states the idea.
  const description = lecture.one_minute.hook || lecture.subtitle;
  return {
    title: lecture.title,
    description,
    keywords: [lecture.company, lecture.category, ...lecture.tags],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: lecture.title,
      description,
      section: lecture.category,
      tags: lecture.tags,
      ...(lecture.published_at ? { publishedTime: lecture.published_at } : {}),
    },
    twitter: { card: "summary_large_image", title: lecture.title, description },
    robots: isIndexable(lecture) ? { index: true, follow: true } : { index: false, follow: !IS_PREVIEW },
  };
}

export default async function LecturePage({ params }: PageProps<"/lectures/[slug]">) {
  const { slug } = await params;
  const lecture = await getLecture(slug);
  if (!lecture) notFound();

  const sources = numberSources(lecture);
  const om = lecture.one_minute;
  const minutes = {
    one: readingMinutes(om.hook, om.story, om.case_study, om.takeaway),
    five: readingMinutes(...lecture.five_minute.sections.map((s) => `${s.heading} ${s.body}`)),
  };
  const inSeries = await getSeriesFor(lecture.slug);
  const nextInSeries = inSeries?.series.lectures[inSeries.index + 1];
  // Inside a series, the next story is the next part; after its last part, the usual next story.
  const next = nextInSeries ?? (await getNextLecture(lecture));
  const related = (await getRelatedLectures(lecture))
    .filter((r) => r.lecture.slug !== next?.slug)
    .slice(0, 2);

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so story text can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(lecture)).replace(/</g, "\\u003c") }}
      />
      <ReadingProgress targetId="lecture-article" />

      {lecture.status === "draft" && (
        // Only reachable locally: the dev API serves drafts so you can see them in place before publishing.
        <div className="border-b border-rule bg-accent-soft px-5 py-2.5 text-center text-sm text-accent">
          Draft — only visible on your local site.{" "}
          <Link href={`/admin/review/${lecture.slug}`} className="font-medium underline underline-offset-2">
            Review and publish
          </Link>
        </div>
      )}

      <article id="lecture-article" className="pb-8">
        {/* Header */}
        <header className="mx-auto max-w-4xl px-5 pt-12 text-center sm:px-8 md:pt-20">
          <p className="eyebrow">
            <Link href={`/topics/${slugify(lecture.category)}`} className="text-accent hover:text-ink">
              {lecture.category}
            </Link>
            <span className="mx-2 text-ink-3/60" aria-hidden>/</span>
            <span className="text-ink-3">{lecture.company}</span>
          </p>
          <h1 className="display mx-auto mt-6 max-w-[18ch] text-[2.6rem] sm:text-6xl lg:text-[4.5rem]">{lecture.title}</h1>
          <p className="mx-auto mt-6 max-w-2xl font-serif text-xl leading-snug text-ink-2 sm:text-2xl">{lecture.subtitle}</p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm text-ink-3">
            <a
              href="#sources-heading"
              className="inline-flex items-center gap-1.5 rounded-full border border-rule px-3 py-1 text-xs font-medium text-ink-2 transition-colors hover:border-ink-3 hover:text-ink"
            >
              <Sparkles className="size-3.5 text-accent" aria-hidden />
              AI-generated · {sources.length} {sources.length === 1 ? "source" : "sources"} cited
            </a>
            {lecture.published_at && <time dateTime={lecture.published_at}>{formatDate(lecture.published_at)}</time>}
            <span>
              ≈ {minutes.one} min to start <span aria-hidden>·</span> {minutes.five} min for the full story
            </span>
          </div>
          <div className="mt-6 flex items-center justify-center gap-2">
            <ShareButton title={lecture.title} text={lecture.hook} />
            <BookmarkButton slug={lecture.slug} title={lecture.title} variant="pill" />
          </div>
          {inSeries && (
            <p className="mt-5 text-sm text-ink-3">
              Part {inSeries.index + 1} of {inSeries.series.lectures.length} in{" "}
              <Link href={`/series/${inSeries.series.slug}`} className="text-accent underline-offset-4 hover:underline">
                {inSeries.series.title}
              </Link>
            </p>
          )}
        </header>

        <div className="mx-auto mt-12 max-w-5xl px-5 sm:px-8">
          <LectureCover slug={lecture.slug} cover={lecture.cover} className="aspect-[16/9] rounded-[8px] sm:aspect-[21/9]" />
        </div>

        {/* The question that frames the story */}
        <div className="mx-auto mt-14 max-w-[42rem] px-5 sm:px-0">
          <p className="eyebrow text-ink-3">The question</p>
          <p className="mt-3 font-serif text-[1.375rem] italic leading-snug text-ink-2">{lecture.hook}</p>
        </div>

        {/* Reading depths */}
        <div className="mx-auto mt-10 max-w-[42rem] px-5 sm:px-0">
          <DepthReader
            minutes={minutes}
            panels={{
              one: <OneMinutePanel lecture={lecture} sources={sources} />,
              five: <FiveMinutePanel lecture={lecture} sources={sources} />,
            }}
          />
          {/* Reaching the end of either depth counts the story as read. */}
          <ReadMarker slug={lecture.slug} />
        </div>

        <div className="mx-auto mt-24 max-w-3xl px-5 empty:hidden sm:px-8">
          <AlsoExplains items={lecture.also_explains} sources={sources} />
        </div>

        {/* Key takeaways */}
        <section aria-labelledby="takeaways-heading" className="mx-auto mt-24 max-w-3xl px-5 sm:px-8">
          <h2 id="takeaways-heading" className="display text-3xl">
            Key takeaways
          </h2>
          <ol className="mt-6 space-y-0">
            {lecture.key_takeaways.map((t, i) => (
              <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-2 border-t border-rule py-5">
                <span className="font-serif text-2xl leading-none text-accent">{i + 1}</span>
                <p className="font-serif text-[1.25rem] leading-snug text-ink">{t}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="mx-auto mt-24 max-w-3xl space-y-20 px-5 sm:px-8">
          <SourcesList lecture={lecture} sources={sources} />
          <RelatedConcepts concepts={await resolveConcepts(lecture)} />
        </div>
      </article>

      {/* Where this story sits in its series */}
      {inSeries && (
        <section aria-labelledby="series-heading" className="mx-auto mt-16 max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <p id="series-heading" className="eyebrow text-ink-3">
              Series · Part {inSeries.index + 1} of {inSeries.series.lectures.length}
            </p>
            <Link href={`/series/${inSeries.series.slug}`} className="font-serif text-xl text-ink hover:text-accent">
              {inSeries.series.title}
            </Link>
          </div>
          <SeriesProgress
            slugs={inSeries.series.lectures.map((l) => l.slug)}
            current={lecture.slug}
            className="mt-4"
          />
          {!nextInSeries && (
            <p className="mt-4 text-[0.9375rem] text-ink-2">
              That’s the last part.{" "}
              <Link href="/series" className="text-accent underline-offset-4 hover:underline">
                Pick another series
              </Link>
            </p>
          )}
        </section>
      )}

      {/* Continue reading */}
      {next && (
      <section aria-labelledby="next-heading" className={`mx-auto max-w-6xl px-5 sm:px-8 ${inSeries ? "mt-6" : "mt-16"}`}>
        <Link
          href={`/lectures/${next.slug}`}
          className="group grid overflow-hidden rounded-[8px] border border-rule bg-paper-2/60 transition-colors hover:border-ink-3 md:grid-cols-[1fr_1.4fr]"
        >
          <LectureCover slug={next.slug} cover={next.cover} className="min-h-[200px]" />
          <div className="p-7 sm:p-10">
            <p id="next-heading" className="eyebrow text-ink-3">
              {nextInSeries ? `Next in series · Part ${inSeries!.index + 2}` : "Next story"}
            </p>
            <p className="display mt-3 text-3xl sm:text-4xl">{next.title}</p>
            <p className="mt-3 leading-relaxed text-ink-2">{next.hook}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-[0.9375rem] font-medium text-ink">
              Start reading <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
          </div>
        </Link>
      </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mx-auto mt-20 max-w-6xl px-5 sm:px-8">
          <h2 id="related-heading" className="eyebrow border-b border-rule pb-4 text-ink-3">
            Shares ideas with this story
          </h2>
          <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <LectureCard key={r.lecture.slug} lecture={toSummary(r.lecture)} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

/** Structured data so search engines read the page as an article, with its date, image, topic and place in the site. */
function articleJsonLd(lecture: NonNullable<Awaited<ReturnType<typeof getLecture>>>) {
  const url = `${SITE_URL}/lectures/${lecture.slug}`;
  const site = { "@type": "Organization", name: SITE_NAME, url: SITE_URL };
  const topicUrl = `${SITE_URL}/topics/${slugify(lecture.category)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        mainEntityOfPage: url,
        url,
        headline: lecture.title,
        alternativeHeadline: lecture.subtitle,
        description: lecture.one_minute.hook || lecture.subtitle,
        image: `${url}/opengraph-image`,
        ...(lecture.published_at ? { datePublished: lecture.published_at } : {}),
        ...(lecture.research_verified_on ? { dateModified: lecture.research_verified_on } : {}),
        articleSection: lecture.category,
        keywords: lecture.tags.map(conceptLabel).join(", "),
        about: lecture.company,
        inLanguage: "en",
        author: site,
        publisher: site,
        citation: lecture.sources.map((s) => s.url),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: lecture.category, item: topicUrl },
          { "@type": "ListItem", position: 3, name: lecture.title, item: url },
        ],
      },
    ],
  };
}
