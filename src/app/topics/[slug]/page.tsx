import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTopic, getTopicIntro, getTopics, toSummary } from "@/lib/content";
import { tint } from "@/lib/covers";
import { PageStage } from "@/components/layout/PageStage";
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
  const all = await getTopics();
  const others = all.filter((t) => t.slug !== topic.slug);

  return (
    <>
      <PageStage
        palette={tint(all.findIndex((t) => t.slug === topic.slug))}
        title={topic.name}
        intro={getTopicIntro(topic.name)}
        above={<Link href="/topics" className="hover:underline">Topics</Link>}
      />
      <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 md:pt-14">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {topic.lectures.map((l) => (
          <LectureCard key={l.slug} lecture={toSummary(l)} headingLevel={2} />
        ))}
      </div>

      {others.length > 0 && (
        <aside className="mt-16">
          <h2 className="display text-3xl">Other topics</h2>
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
    </>
  );
}
