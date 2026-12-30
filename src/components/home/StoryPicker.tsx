import Link from "next/link";
import { StoryTile } from "@/components/illustrations/StoryTile";
import type { CoverSpec } from "@/lib/covers";

/** Every story: its object, who it is about and its title, so it is clear what a tap opens. */
export function StoryPicker({ stories }: { stories: { slug: string; title: string; about: string; cover: CoverSpec | null }[] }) {
  return (
    <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
      {stories.map((s) => (
        <li key={s.slug} className="border-t border-rule">
          <Link href={`/lectures/${s.slug}`} className="group flex h-full items-center gap-4 py-4">
            <StoryTile slug={s.slug} cover={s.cover} />
            <span>
              <span className="block text-sm text-ink-3">{s.about}</span>
              <span className="mt-1 block font-serif text-lg leading-snug text-ink decoration-1 underline-offset-4 group-hover:underline">
                {s.title}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
