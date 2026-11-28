import type { NumberedSource } from "@/lib/content";
import type { Lecture, Section } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { Citations } from "./Citations";
import { DepthSwitch } from "./DepthReader";

/* ---------- One minute ---------- */

export function OneMinutePanel({ lecture, sources }: { lecture: Lecture; sources: NumberedSource[] }) {
  const om = lecture.one_minute;
  return (
    <div>
      <p className="font-serif text-[1.75rem] leading-[1.25] tracking-[-0.01em] text-ink text-balance sm:text-[2rem]">
        {om.hook}
      </p>

      <div className="article-body mt-8">
        <p className="dropcap">
          {om.story}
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

function Sections({ sections, sources, idPrefix }: { sections: Section[]; sources: NumberedSource[]; idPrefix: string }) {
  return (
    <div className="space-y-12">
      {sections.map((s, i) => (
        <section key={i} aria-labelledby={`${idPrefix}-${slugify(s.heading)}`}>
          <h2
            id={`${idPrefix}-${slugify(s.heading)}`}
            className="flex items-baseline gap-4 font-serif text-[1.65rem] leading-tight tracking-[-0.01em] text-ink sm:text-[1.85rem]"
          >
            <span className="font-sans text-xs font-medium tabular-nums text-ink-3" aria-hidden>
              {String(i + 1).padStart(2, "0")}
            </span>
            <span>{s.heading}</span>
          </h2>
          <div className="article-body mt-4">
            {paragraphs(s.body).map((text, j, all) => (
              <p key={j} className={i === 0 && j === 0 ? "dropcap" : undefined}>
                {text}
                {j === all.length - 1 && <Citations ids={s.source_ids} sources={sources} />}
              </p>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function FiveMinutePanel({ lecture, sources }: { lecture: Lecture; sources: NumberedSource[] }) {
  return (
    <div>
      <Sections sections={lecture.five_minute.sections} sources={sources} idPrefix="five" />
      <div className="mt-14 flex flex-wrap items-center gap-4 rounded-[6px] bg-paper-2 px-6 py-5">
        <p className="mr-auto font-serif text-lg text-ink-2">Mechanisms, trade-offs and limits.</p>
        <DepthSwitch to="deep">Take the deep dive</DepthSwitch>
      </div>
    </div>
  );
}

export function DeepDivePanel({ lecture, sources }: { lecture: Lecture; sources: NumberedSource[] }) {
  return (
    <div>
      <div className="mb-12 flex flex-wrap items-center gap-x-4 gap-y-3 border-l-2 border-accent pl-5">
        <p className="mr-auto text-[0.9375rem] leading-relaxed text-ink-2">
          The deep dive builds on the five-minute version and goes further into mechanisms and limitations.
        </p>
        <DepthSwitch to="five" className="border-rule px-4 py-2 text-sm">
          Read the 5-minute version first
        </DepthSwitch>
      </div>
      <Sections sections={lecture.deep_dive.sections} sources={sources} idPrefix="deep" />
    </div>
  );
}
