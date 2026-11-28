import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTopic, getTopicIntro, getTopics, toSummary } from "@/lib/content";
import { LectureCard } from "@/components/lectures/LectureCard";

export async function generateMetadata({ params }: PageProps<"/topics/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const topic = await getTopic(slug);
  if (!topic) return {};
  return {
    title: topic.name,
    description: getTopicIntro(topic.name),
    alternates: { canonical: `/topics/${topic.slug}` },
    openGraph: { title: topic.name, description: getTopicIntro(topic.name), url: `/topics/${topic.slug}` },
  };
}

export default async function TopicPage({ params }: PageProps<"/topics/[slug]">) {
  const { slug } = await params;
  const topic = await getTopic(slug);
  if (!topic) notFound();
  const others = (await getTopics()).filter((t) => t.slug !== topic.slug);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-8 md:pt-20">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-3">
        <Link href="/topics" className="link-underline hover:text-ink">Topics</Link>
        <span className="mx-2" aria-hidden>/</span>
        <span aria-current="page">{topic.name}</span>
      </nav>
      <header className="mt-6 max-w-3xl">
        <h1 className="display text-5xl sm:text-7xl">{topic.name}</h1>
        <p className="mt-6 font-serif text-xl leading-snug text-ink-2 sm:text-2xl">{getTopicIntro(topic.name)}</p>
        <p className="mt-6 text-sm text-ink-3">
          {topic.lectures.length} {topic.lectures.length === 1 ? "story" : "stories"} so far
        </p>
      </header>

      <div className="mt-14 grid gap-x-8 gap-y-14 border-t border-rule pt-12 sm:grid-cols-2 lg:grid-cols-3">
        {topic.lectures.map((l) => (
          <LectureCard key={l.slug} lecture={toSummary(l)} headingLevel={2} />
        ))}
      </div>

      {others.length > 0 && (
        <aside className="mt-20 border-t border-rule pt-8">
          <p className="eyebrow text-ink-3">Other topics</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((t) => (
              <li key={t.slug}>
                <Link href={`/topics/${t.slug}`} className="inline-flex h-10 items-center rounded-full border border-rule px-4 text-[0.9375rem] text-ink-2 hover:border-ink-3 hover:text-ink">
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
