import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { getLecture, getNextLecture, getSeriesFor, isIndexable, numberSources } from "@/lib/content";
import { splitBeats } from "@/lib/beats";
import { coverPalette, flipped, panelStyle, shaded } from "@/lib/covers";
import { IS_PREVIEW, SITE_NAME, SITE_URL } from "@/lib/site";
import { conceptLabel, formatDate, readingMinutes, slugify } from "@/lib/utils";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { AlsoExplains } from "@/components/lectures/AlsoExplains";
import { Citations } from "@/components/lectures/Citations";
import { FiveMinutePanel, glossaryText } from "@/components/lectures/DepthPanels";
import { SourcesDrawer } from "@/components/lectures/SourcesDrawer";
import { SourcesList } from "@/components/lectures/SourcesList";
import { WholeStory } from "@/components/lectures/WholeStory";
import { StoryObject } from "@/components/illustrations/StoryObject";
import { StoryEnd } from "@/components/lectures/StoryEnd";
import { ReadMarker } from "@/components/series/SeriesClient";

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
  const p = coverPalette(lecture.slug, lecture.cover);
  const colors = panelStyle(p);
  const text = glossaryText(lecture);
  const beats = splitBeats(om.story);
  const fiveMinutes = readingMinutes(...lecture.five_minute.sections.map((s) => `${s.heading} ${s.body}`));
  const inSeries = await getSeriesFor(lecture.slug);
  const nextInSeries = inSeries?.series.lectures[inSeries.index + 1];
  // Inside a series, the next story is the next part; after its last part, the usual next story.
  const next = nextInSeries ? await getLecture(nextInSeries.slug) : await getNextLecture(lecture);
  const np = next && coverPalette(next.slug, next.cover);

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so story text can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(lecture)).replace(/</g, "\\u003c") }}
      />

      {lecture.status === "draft" && (
        // Only reachable locally: the dev API serves drafts so you can see them in place before publishing.
        <div className="border-b border-rule bg-accent-soft px-5 py-2.5 text-center text-sm text-accent">
          Draft — only visible on your local site.{" "}
          <Link href={`/admin/review/${lecture.slug}`} className="font-medium underline underline-offset-2">
            Review and publish
          </Link>
        </div>
      )}

      {/* Color runs down to the footer: no gap above it (globals.css). */}
      <article data-flush>
        {/* The one-minute story, told in large text on the story's own color. */}
        <div
          className="relative"
          style={colors}
        >
          <SiteHeader stage />
          <header className="mx-auto grid min-h-svh max-w-6xl content-center items-center gap-x-14 gap-y-8 px-5 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-24 sm:px-8 md:grid-cols-[1fr_minmax(13rem,22rem)] md:pb-16">
            <div className="animate-fade md:order-2">
              <StoryObject slug={lecture.slug} className="w-36 sm:w-44 md:w-full" />
            </div>
            <div className="animate-rise md:order-1">
              <h1 className="display text-[clamp(2.4rem,5.6vw,5rem)]">{lecture.title}</h1>
              <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a
                  href="#story"
                  className="pressable inline-flex h-12 items-center gap-2 rounded-full px-6 font-medium hover:opacity-90"
                  style={{ background: p.fg, color: p.bg }}
                >
                  Read the story <ArrowDown className="size-4" aria-hidden />
                </a>
                <a href="#sources-heading" className="text-sm underline decoration-1 underline-offset-4 opacity-75 hover:opacity-100">
                  AI-generated, {sources.length} {sources.length === 1 ? "source" : "sources"}
                </a>
              </div>
            </div>
          </header>

          <div id="story" className="scroll-mt-0 pb-16 pt-10 md:pb-24 md:pt-16">
            <Beat>
              <p className="display text-[clamp(1.9rem,4.6vw,4rem)] leading-[1.14]">{om.hook}</p>
            </Beat>
            {beats.map((b, i) => (
              <Beat key={i}>
                <p className="font-serif text-[clamp(1.45rem,2.9vw,2.5rem)] leading-[1.32]">
                  {text(b)}
                  {i === beats.length - 1 && <Citations ids={om.source_ids} sources={sources} />}
                </p>
              </Beat>
            ))}
          </div>
        </div>

        {/* The takeaway, colors flipped */}
        <div style={panelStyle(flipped(p))}>
          <figure className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24">
            <p className="font-medium opacity-70">So basically</p>
            <blockquote className="beat display mt-5 text-[clamp(2rem,5vw,4.5rem)] leading-[1.1]">{om.takeaway}</blockquote>
          </figure>
          {/* Reaching this line counts the story as read. */}
          <ReadMarker slug={lecture.slug} />
          <StoryEnd title={lecture.title} text={lecture.hook} />
          <WholeStory minutes={fiveMinutes} style={colors}>
            <FiveMinutePanel lecture={lecture} sources={sources} />
            <section aria-labelledby="takeaways-heading" className="mt-16 md:mt-24">
              <h2 id="takeaways-heading" className="display text-[2rem] md:text-[2.75rem]">
                Tell a friend
              </h2>
              <ul className="mt-6 grid gap-x-12 md:mt-8 md:grid-cols-2">
                {lecture.key_takeaways.map((t, i) => (
                  <li key={i} className="border-t border-current/25 py-5 font-serif text-[1.375rem] leading-snug">
                    {t}
                  </li>
                ))}
              </ul>
            </section>
          </WholeStory>
        </div>

        <div className="py-16 md:py-20" style={panelStyle(shaded(p))}>
          <div className="mx-auto max-w-6xl px-5 pb-14 empty:hidden sm:px-8">
            <AlsoExplains items={lecture.also_explains} sources={sources} />
          </div>

          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SourcesDrawer label={`Where this comes from: ${sources.length} ${sources.length === 1 ? "source" : "sources"}`}>
              <div className="max-w-3xl">
                <p className="text-[1.0625rem] leading-relaxed text-ink-2">{om.case_study}</p>
                <p className="mb-10 mt-3 text-sm text-ink-3">
                  Written with AI from the sources below.
                  {lecture.published_at && (
                    <>
                      {" "}Added <time dateTime={lecture.published_at}>{formatDate(lecture.published_at)}</time>.
                    </>
                  )}
                </p>
                <SourcesList lecture={lecture} sources={sources} />
              </div>
            </SourcesDrawer>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-ink-3">
              {inSeries ? (
                <p>
                  Part {inSeries.index + 1} of {inSeries.series.lectures.length} in{" "}
                  <Link href={`/series/${inSeries.series.slug}`} className="text-accent underline-offset-4 hover:underline">
                    {inSeries.series.title}
                  </Link>
                </p>
              ) : (
                <span />
              )}
              <BookmarkButton slug={lecture.slug} title={lecture.title} variant="pill" />
            </div>
          </div>
        </div>
      </article>

      {/* Another cool thing, already in its own color */}
      {next && np && (
        <Link href={`/lectures/${next.slug}`} className="group block" style={{ background: np.bg, color: np.fg }}>
          <div className="mx-auto grid max-w-6xl items-center gap-x-14 gap-y-8 px-5 py-20 sm:px-8 md:grid-cols-[1fr_minmax(11rem,18rem)]">
            <StoryObject slug={next.slug} className="w-32 md:order-2 md:w-full" />
            <div className="md:order-1">
              <p className="font-medium opacity-75">
                {nextInSeries ? "Next in the series" : "Next story"}: {next.company}
              </p>
              <p className="display mt-4 text-[clamp(1.85rem,4.2vw,3.5rem)] leading-[1.14]">{next.one_minute.hook}</p>
              <span className="mt-8 inline-flex h-12 items-center gap-2 rounded-full px-6 font-medium" style={{ background: np.fg, color: np.bg }}>
                Read this one <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </div>
          </div>
        </Link>
      )}
    </>
  );
}

/** One step of the story: a few sentences in large text, close enough that the next one is always in view. */
function Beat({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-5 sm:px-8 md:py-7">
      <div className="beat max-w-[60rem]">{children}</div>
    </div>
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
