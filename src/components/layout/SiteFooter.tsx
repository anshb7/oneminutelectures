import Link from "next/link";
import { getTopics } from "@/lib/content";
import { SUPPORTING } from "@/lib/site";
import { Wordmark } from "./Wordmark";

export async function SiteFooter() {
  const topics = await getTopics();
  return (
    <footer className="mt-24 border-t border-rule bg-paper-2/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-sm font-serif text-lg leading-snug text-ink-2">{SUPPORTING}</p>
        </div>
        <div>
          <h2 className="eyebrow text-ink-3">Read</h2>
          <ul className="mt-4 space-y-2.5 text-[0.9375rem] text-ink-2">
            <li><Link className="hover:text-ink" href="/explore">All stories</Link></li>
            <li><Link className="hover:text-ink" href="/series">Series</Link></li>
            <li><Link className="hover:text-ink" href="/explore?saved=1">Saved stories</Link></li>
            <li><Link className="hover:text-ink" href="/about">About</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="eyebrow text-ink-3">Topics</h2>
          <ul className="mt-4 space-y-2.5 text-[0.9375rem] text-ink-2">
            {topics.map((t) => (
              <li key={t.slug}>
                <Link className="hover:text-ink" href={`/topics/${t.slug}`}>{t.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-rule/70">
        <p className="mx-auto max-w-6xl px-5 py-6 text-xs text-ink-3 sm:px-8">
          Every story cites its sources.{" "}
          <Link className="link-underline hover:text-ink-2" href="/about#how-stories-are-made">How stories are made</Link>. Original
          illustrations; no company logos or trademarks are used as artwork.
        </p>
      </div>
    </footer>
  );
}
