import { Fragment, type ReactNode } from "react";
import type { NumberedSource } from "@/lib/content";
import { makeAnnotator } from "@/lib/glossary";
import type { Diagram, Lecture, Section } from "@/lib/types";
import { coverPalette, type Palette } from "@/lib/covers";
import { slugify } from "@/lib/utils";
import { Citations } from "./Citations";
import { DepthSwitch } from "./DepthReader";
import { GlossaryTerm } from "./GlossaryTerm";
import { MechanismDiagram } from "./MechanismDiagram";

/** Story text with the first use of each glossary term made tappable. */
type Annotate = (text: string) => ReactNode;

export function glossaryText(lecture: Lecture): Annotate {
  const annotate = makeAnnotator(lecture.glossary);
  return (text) =>
    annotate(text).map((seg, i) =>
      typeof seg === "string" ? (
        <Fragment key={i}>{seg}</Fragment>
      ) : (
        <GlossaryTerm key={i} term={seg.entry.term} definition={seg.entry.definition} slug={lecture.slug}>
          {seg.text}
        </GlossaryTerm>
      ),
    );
}

/* ---------- One minute (the admin review; readers get the full-screen version) ---------- */

export function OneMinutePanel({ lecture, sources }: { lecture: Lecture; sources: NumberedSource[] }) {
  const om = lecture.one_minute;
  const text = glossaryText(lecture);
  return (
    <div>
      <p className="font-serif text-[1.75rem] leading-[1.25] text-ink text-balance sm:text-[2rem]">
        {om.hook}
      </p>

      <div className="article-body mt-8">
        <p className="dropcap">
          {text(om.story)}
          <Citations ids={om.source_ids} sources={sources} />
        </p>
      </div>

      <aside aria-label="The receipts" className="mt-10 grid gap-2 border-y border-rule py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
        <p className="eyebrow pt-1 text-ink-3">The receipts</p>
        <p className="text-[1.0625rem] leading-relaxed text-ink-2">{om.case_study}</p>
      </aside>

      <figure className="mt-12">
        <p className="eyebrow text-accent">So basically</p>
        <blockquote className="mt-3 font-serif text-[1.65rem] italic leading-[1.3] text-ink text-balance sm:text-[1.9rem]">
          {om.takeaway}
        </blockquote>
      </figure>

      <div className="mt-12 flex flex-wrap items-center gap-4 rounded-[6px] bg-paper-2 px-6 py-5">
        <p className="mr-auto font-serif text-lg text-ink-2">Curious how it actually worked?</p>
        <DepthSwitch to="five">Continue in 5 minutes</DepthSwitch>
      </div>
    </div>
  );
}

/* ---------- Sectioned depths ---------- */

/** A section body may hold several paragraphs separated by blank lines. */
const paragraphs = (body: string) => body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

/** Index of the section the diagram follows: its named heading, else the middle of the story (as the pipeline does). */
function diagramIndex(sections: Section[], diagram: Diagram | null | undefined): number {
  if (!diagram) return -1;
  const want = diagram.after_section.trim().toLowerCase();
  const i = sections.findIndex((s) => s.heading.trim().toLowerCase() === want);
  return i >= 0 ? i : Math.max(0, Math.floor(sections.length / 2) - 1);
}

function Sections({
  sections,
  sources,
  idPrefix,
  text,
  diagram,
  slug,
  palette,
}: {
  sections: Section[];
  sources: NumberedSource[];
  idPrefix: string;
  text: Annotate;
  diagram?: Diagram | null;
  slug: string;
  palette: Palette;
}) {
  const after = diagramIndex(sections, diagram);
  // The panel sits on the story's color, so the diagram takes the same colors flipped.
  const flipped: Palette = { bg: palette.fg, fg: palette.bg, accent: palette.bg };
  return (
    // Text takes the color around it. Wide enough, the heading stands beside its text and stays in view.
    <div className="@container">
      <div className="space-y-14 @3xl:space-y-20">
        {sections.map((s, i) => (
          <Fragment key={i}>
            <section
              aria-labelledby={`${idPrefix}-${slugify(s.heading)}`}
              className="grid gap-x-12 gap-y-4 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]"
            >
              <h2
                id={`${idPrefix}-${slugify(s.heading)}`}
                className="display text-[2rem] leading-[1.1] @3xl:sticky @3xl:top-10 @3xl:self-start @3xl:text-[2.75rem]"
              >
                {s.heading}
              </h2>
              <div className="space-y-5 text-[1.125rem] leading-[1.7] @3xl:pt-1.5 @3xl:text-[1.25rem]">
                {paragraphs(s.body).map((p, j, all) => (
                  <p key={j}>
                    {text(p)}
                    {j === all.length - 1 && <Citations ids={s.source_ids} sources={sources} />}
                  </p>
                ))}
              </div>
            </section>
            {i === after && diagram && <MechanismDiagram diagram={diagram} slug={slug} palette={flipped} />}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

export function FiveMinutePanel({ lecture, sources }: { lecture: Lecture; sources: NumberedSource[] }) {
  return (
    <div>
      <Sections
        sections={lecture.five_minute.sections}
        sources={sources}
        idPrefix="five"
        text={glossaryText(lecture)}
        diagram={lecture.diagram}
        slug={lecture.slug}
        palette={coverPalette(lecture.slug, lecture.cover)}
      />
    </div>
  );
}
