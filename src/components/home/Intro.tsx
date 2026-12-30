import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { StoryTile } from "@/components/illustrations/StoryTile";
import { PALETTES, panelStyle, type CoverSpec } from "@/lib/covers";

export const INTRO_PALETTE = PALETTES.paper;

/** The first screen: what this place is, with a few real titles as a taste. Scrolling on leads to a surprise story. */
export function Intro({ tasters }: { tasters: { slug: string; title: string; cover: CoverSpec | null }[] }) {
  return (
    <div data-screen data-linger style={panelStyle(INTRO_PALETTE)}>
      <section className="sticky top-0">
        <SiteHeader stage />
        <div className="mx-auto grid min-h-svh max-w-6xl content-center items-center gap-x-16 gap-y-10 px-5 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-24 sm:px-8 md:grid-cols-[7fr_5fr] md:pb-16">
          <div className="animate-rise">
            <h1 className="display text-[clamp(2.6rem,6vw,5.25rem)]">The good stuff they left off the syllabus</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2 md:text-xl">
              True stories about the odd reasons things work the way they do. Each one takes about a minute, and there’s a
              longer version if you get hooked.
            </p>
            <a
              href="#surprise"
              className="pressable mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 font-medium text-paper hover:opacity-90"
            >
              Surprise me <ArrowDown className="size-4" aria-hidden />
            </a>
          </div>
          <div className="animate-fade">
            <p className="font-medium text-ink-3">You’ll find out</p>
            <ul className="mt-2">
              {tasters.map((t, i) => (
                <li key={t.slug} className={i > 1 ? "max-md:hidden" : undefined}>
                  <Link href={`/lectures/${t.slug}`} className="group flex items-center gap-4 border-b border-rule py-4">
                    <StoryTile slug={t.slug} cover={t.cover} className="size-16 md:size-20" />
                    <span className="font-serif text-lg leading-snug decoration-1 underline-offset-4 group-hover:underline md:text-xl">
                      {t.title.charAt(0).toLowerCase() + t.title.slice(1)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
