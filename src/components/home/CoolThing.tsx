"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, Shuffle } from "lucide-react";
import { StoryObject } from "@/components/illustrations/StoryObject";
import { coverPalette, type CoverSpec } from "@/lib/covers";

export interface CoolThingItem {
  slug: string;
  /** Who or what it is about, so the drawing and the fact have a context from the start. */
  about: string;
  /** The story's opening line: a fact that stands on its own. */
  fact: string;
  /** The one-minute story, opened in place. */
  story: string;
  cover: CoverSpec | null;
}

/** The homepage's surprise: one fact at a time. The explanation opens right here, and "Tell me another" goes round forever. */
export function CoolThing({ items: initial }: { items: CoolThingItem[] }) {
  // The server shuffles on every request; keep the first order so a refresh in the background can't swap the fact.
  const [items] = useState(initial);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const item = items[index % items.length];
  const p = coverPalette(item.slug, item.cover);

  return (
    // It only lingers while closed: the opened story can be taller than the screen and has to scroll normally.
    <div
      id="surprise"
      ref={ref}
      data-screen
      data-linger={open ? undefined : ""}
      className="transition-colors duration-500"
      style={{ background: p.bg, color: p.fg }}
    >
      <section aria-label="One cool thing" className="sticky top-0">
      <div className="mx-auto grid min-h-svh max-w-6xl content-center items-center gap-x-14 gap-y-6 px-5 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-16 sm:px-8 md:grid-cols-[1fr_minmax(13rem,22rem)] md:pb-16">
        <div key={`c-${index}`} className="animate-fade md:sticky md:top-28 md:order-2 md:self-start">
          <StoryObject slug={item.slug} className="w-28 sm:w-36 md:w-full" />
        </div>

        <div className="md:order-1">
          <div aria-live="polite">
            <p className="mb-4 font-medium opacity-75">{item.about}</p>
            <p key={`f-${index}`} className="display animate-rise text-[clamp(1.85rem,4.7vw,4.25rem)] leading-[1.14]">
              {item.fact}
            </p>
          </div>

          {open && (
            <div id="cool-thing-story" className="animate-rise mt-7 max-w-[40rem]">
              <p className="text-[1.0625rem] leading-[1.75] md:text-lg">{item.story}</p>
              <Link
                href={`/lectures/${item.slug}?depth=five`}
                className="mt-5 inline-flex items-center gap-2 font-medium underline decoration-1 underline-offset-4"
              >
                Read the full story <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          )}

          <div className="mt-9 flex flex-wrap items-center gap-3">
            {!open && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="pressable h-12 rounded-full px-6 font-medium hover:opacity-90"
                style={{ background: p.fg, color: p.bg }}
              >
                Read it in a minute
              </button>
            )}
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setIndex((i) => i + 1);
                  ref.current?.scrollIntoView();
                }}
                className="pressable inline-flex h-12 items-center gap-2.5 rounded-full border-2 px-6 font-medium"
                style={open ? { background: p.fg, color: p.bg, borderColor: p.fg } : { borderColor: p.fg }}
              >
                <Shuffle className="size-4" aria-hidden />
                Tell me another
              </button>
            )}
          </div>
        </div>
      </div>
      </section>
    </div>
  );
}
