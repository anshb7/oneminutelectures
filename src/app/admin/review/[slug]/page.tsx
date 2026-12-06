import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAnyLecture, getApiEnv } from "@/lib/admin";
import { numberSources } from "@/lib/content";
import { readingMinutes } from "@/lib/utils";
import { LectureCover } from "@/components/ui/LectureCover";
import { DepthReader } from "@/components/lectures/DepthReader";
import { FiveMinutePanel, OneMinutePanel } from "@/components/lectures/DepthPanels";
import { SourcesList } from "@/components/lectures/SourcesList";
import { AlsoExplains } from "@/components/lectures/AlsoExplains";
import { ReviewButtons } from "@/components/admin/ReviewButtons";

export const metadata: Metadata = { title: "Review", robots: { index: false, follow: false } };

/** A draft shown the way readers will see it, with the editor's notes and the Publish / Reject decision on top. */
export default async function ReviewPage({ params }: PageProps<"/admin/review/[slug]">) {
  const { slug } = await params;
  const [lecture, api] = await Promise.all([getAnyLecture(slug), getApiEnv()]);
  if (!lecture) notFound();

  const sources = numberSources(lecture);
  const om = lecture.one_minute;
  const minutes = {
    one: readingMinutes(om.hook, om.story, om.case_study, om.takeaway),
    five: readingMinutes(...lecture.five_minute.sections.map((s) => `${s.heading} ${s.body}`)),
  };
  const isDraft = lecture.status === "draft";

  return (
    <div className="pb-16">
      {/* Decision bar */}
      <div className="sticky top-0 z-30 border-b border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-3 text-sm">
            <Link href="/admin" className="text-ink-3 hover:text-ink">
              ← Admin
            </Link>
            <span className="rounded-full bg-paper-3 px-2.5 py-1 text-xs font-medium text-ink-2">
              {isDraft ? "Draft · not on the site" : "Published"}
            </span>
          </div>
          {isDraft ? (
            <ReviewButtons slug={lecture.slug} title={lecture.title} fromDev={api.env === "dev" && api.can_publish_live} />
          ) : (
            <Link href={`/lectures/${lecture.slug}`} className="link-underline text-sm">
              View on the site
            </Link>
          )}
        </div>
      </div>

      {/* Notes from the pipeline's editorial-review step: what to check before publishing */}
      {lecture.editorial_notes.length > 0 && (
        <aside className="mx-auto mt-8 max-w-3xl rounded-[8px] border border-rule bg-paper-2/60 p-6 sm:mx-auto sm:p-7">
          <p className="eyebrow text-accent">Check before publishing</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[0.9375rem] leading-relaxed text-ink-2">
            {lecture.editorial_notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        </aside>
      )}

      <article>
        <header className="mx-auto max-w-4xl px-5 pt-12 text-center sm:px-8">
          <p className="eyebrow">
            <span className="text-accent">{lecture.category}</span>
            <span className="mx-2 text-ink-3/60" aria-hidden>/</span>
            <span className="text-ink-3">{lecture.company}</span>
          </p>
          <h1 className="display mx-auto mt-6 max-w-[18ch] text-[2.6rem] sm:text-6xl">{lecture.title}</h1>
          <p className="mx-auto mt-6 max-w-2xl font-serif text-xl leading-snug text-ink-2 sm:text-2xl">{lecture.subtitle}</p>
          <p className="mt-6 text-sm text-ink-3">
            {lecture.tags.join(" · ")}
            {lecture.cover && ` · cover: ${lecture.cover.motif} on ${lecture.cover.palette}`}
          </p>
        </header>

        <div className="mx-auto mt-10 max-w-5xl px-5 sm:px-8">
          <LectureCover slug={lecture.slug} cover={lecture.cover} className="aspect-[16/9] rounded-[8px] sm:aspect-[21/9]" />
        </div>

        <div className="mx-auto mt-14 max-w-[42rem] px-5 sm:px-0">
          <p className="eyebrow text-ink-3">The question</p>
          <p className="mt-3 font-serif text-[1.375rem] italic leading-snug text-ink-2">{lecture.hook}</p>
        </div>

        <div className="mx-auto mt-10 max-w-[42rem] px-5 sm:px-0">
          <DepthReader
            minutes={minutes}
            panels={{
              one: <OneMinutePanel lecture={lecture} sources={sources} />,
              five: <FiveMinutePanel lecture={lecture} sources={sources} />,
            }}
          />
        </div>

        <div className="mx-auto mt-20 max-w-3xl px-5 empty:hidden sm:px-8">
          <AlsoExplains items={lecture.also_explains} sources={sources} />
        </div>

        <section aria-labelledby="takeaways-heading" className="mx-auto mt-20 max-w-3xl px-5 sm:px-8">
          <h2 id="takeaways-heading" className="display text-3xl">
            Key takeaways
          </h2>
          <ol className="mt-6">
            {lecture.key_takeaways.map((t, i) => (
              <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-2 border-t border-rule py-5">
                <span className="font-serif text-2xl leading-none text-accent">{i + 1}</span>
                <p className="font-serif text-[1.25rem] leading-snug text-ink">{t}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="mx-auto mt-20 max-w-3xl px-5 sm:px-8">
          <SourcesList lecture={lecture} sources={sources} />
        </div>
      </article>
    </div>
  );
}
