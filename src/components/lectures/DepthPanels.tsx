import { Fragment, type ReactNode } from "react";
import type { NumberedSource } from "@/lib/content";
import { makeAnnotator } from "@/lib/glossary";
import type { Diagram, Lecture, Section } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { Citations } from "./Citations";
import { DepthSwitch } from "./DepthReader";
import { GlossaryTerm } from "./GlossaryTerm";
import { MechanismDiagram } from "./MechanismDiagram";

/** Story text with the first use of each glossary term made tappable. */
type Annotate = (text: string) => ReactNode;

function glossaryText(lecture: Lecture): Annotate {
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

/* ---------- One minute ---------- */

export function OneMinutePanel({ lecture, sources }: { lecture: Lecture; sources: NumberedSource[] }) {
  const om = lecture.one_minute;
  const text = glossaryText(lecture);
  return (
    <div>
      <p className="font-serif text-[1.75rem] leading-[1.25] tracking-[0.005em] text-ink text-balance sm:text-[2rem]">
        {om.hook}
      </p>

      <div className="article-body mt-8">
        <p className="dropcap">
          {text(om.story)}
          <Citations ids={om.source_ids} sources={sources} />
        </p>
      </div>

      <aside aria-label="The case in brief" className="mt-10 grid gap-2 border-y border-rule py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
        <p className="eyebrow pt-1 text-ink-3">The case in brief</p>
        <p className="text-[1.0625rem] leading-relaxed text-ink-2">{om.case_study}</p>
      </aside>

      <figure className="mt-12">
        <p className="eyebrow text-accent">The takeaway</p>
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
}: {
  sections: Section[];
  sources: NumberedSource[];
  idPrefix: string;
  text: Annotate;
  diagram?: Diagram | null;
}) {
  const after = diagramIndex(sections, diagram);
  return (
    <div className="space-y-12">
      {sections.map((s, i) => (
        <Fragment key={i}>
          <section aria-labelledby={`${idPrefix}-${slugify(s.heading)}`}>
            <h2
              id={`${idPrefix}-${slugify(s.heading)}`}
              className="flex items-baseline gap-4 font-serif text-[1.65rem] leading-tight tracking-[0.005em] text-ink sm:text-[1.85rem]"
            >
              <span className="font-sans text-xs font-medium tabular-nums text-ink-3" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{s.heading}</span>
            </h2>
            <div className="article-body mt-4">
              {paragraphs(s.body).map((p, j, all) => (
                <p key={j} className={i === 0 && j === 0 ? "dropcap" : undefined}>
                  {text(p)}
                  {j === all.length - 1 && <Citations ids={s.source_ids} sources={sources} />}
                </p>
              ))}
            </div>
          </section>
          {i === after && diagram && <MechanismDiagram diagram={diagram} />}
        </Fragment>
      ))}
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
      />
    </div>
  );
}
