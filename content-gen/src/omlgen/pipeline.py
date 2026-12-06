"""Generate one lecture draft.

    research -> one-minute -> five-minute -> explainers -> framing -> editorial-review

Research uses web search; any source whose URL the search never visited is dropped. Writers cite
source ids, and the finished lecture must have no unresolved citations.

`enrich` adds the explainers (this also explains, glossary, diagram) to a lecture written before they existed:

    parallels (web search) -> explainers
"""

import json
import re
from datetime import date

from pydantic import BaseModel
from w3lib.url import canonicalize_url

from .schema import Explainers, Fact, Framing, Lecture, OneMinute, Research, Review, Sections, SectionedDepth, Source
from .typography import smarten_lecture


def block(title: str, data: BaseModel | dict) -> str:
    if isinstance(data, BaseModel):
        data = data.model_dump(mode="json")
    return f"## {title}\n```json\n{json.dumps(data, ensure_ascii=False, indent=1)}\n```"


def word_count(*texts: str) -> int:
    return sum(len(t.split()) for t in texts)


def depth(sections: Sections) -> SectionedDepth:
    return SectionedDepth(
        sections=sections.sections,
        estimated_word_count=sum(word_count(s.heading, s.body) for s in sections.sections),
    )


def generate(llm, *, topic: str, category: str, log=print, today: date | None = None) -> Lecture:
    today = today or date.today()
    # The date tells every step what "now" is, so recent stories aren't written from the model's training cutoff.
    brief = block("Brief", {"topic": topic, "category": category, "today": today.isoformat()})

    log("· research")
    research, visited = llm.generate("research", brief, Research, web_search=True)
    visited = {canonicalize_url(u) for u in visited}
    sources = [s for s in research.sources if canonicalize_url(s.url) in visited]
    research = research.model_copy(update={"sources": sources})

    context = f"{brief}\n\n{block('Research (the only facts and sources you may use)', research)}"

    log("· one-minute")
    one, _ = llm.generate("one-minute", context, OneMinute)
    one = one.model_copy(update={"estimated_word_count": word_count(one.hook, one.story, one.case_study, one.takeaway)})

    log("· five-minute")
    five, _ = llm.generate("five-minute", f"{context}\n\n{block('One-minute version', one)}", Sections)

    draft = {"one_minute": one.model_dump(), "five_minute": five.model_dump()}

    log("· explainers")
    explainers, _ = llm.generate("explainers", f"{context}\n\n{block('Draft', draft)}", Explainers)

    log("· framing")
    framing, _ = llm.generate("framing", f"{context}\n\n{block('Draft', draft)}", Framing)

    lecture = Lecture(
        slug=framing.slug,
        title=framing.title,
        subtitle=framing.subtitle,
        company=framing.subject,
        category=category,
        tags=framing.tags,
        hook=framing.hook,
        one_minute=one,
        five_minute=depth(five),
        key_takeaways=framing.key_takeaways,
        related_concepts=framing.related_concepts,
        cover=framing.cover.model_copy(update={"variant": framing.cover.variant % 4}),
        sources=sources,  # trimmed to the cited ones below, once the explainers are tidied
        editorial_notes=[],
        research_verified_on=today.isoformat(),
        **explainers.model_dump(),
    )

    lecture = tidy_explainers(smarten_lecture(lecture), log)
    cited = lecture.cited_ids()
    lecture = lecture.model_copy(update={"sources": [s for s in sources if s.id in cited]})

    log("· editorial-review")
    review, _ = llm.generate("editorial-review", f"{context}\n\n{block('Draft lecture', lecture)}", Review)
    lecture = lecture.model_copy(update={"editorial_notes": review.notes})

    unresolved = lecture.unresolved_citations()
    if unresolved:
        raise ValueError(f"Draft cites sources that were not found by web search: {unresolved}")
    return lecture


# ------------------------------------------------------------------ explainers

MAX_ALSO_EXPLAINS, MAX_GLOSSARY, MIN_STEPS, MAX_STEPS = 3, 8, 3, 5


def reader_text(lecture: Lecture) -> str:
    """The text the site makes glossary terms tappable in: the one-minute story and the five-minute sections."""
    return "\n".join([lecture.one_minute.story, *(s.body for s in lecture.five_minute.sections)])


def tidy_explainers(lecture: Lecture, log=print) -> Lecture:
    """Drop what the site can't use: glossary terms that aren't in the text (they could never be tapped),
    parallels without known sources, and diagrams with too few steps. A diagram pointing at a missing heading
    moves to the middle of the story."""
    known = {s.id for s in lecture.sources}
    also = []
    for a in lecture.also_explains:
        if a.source_ids and set(a.source_ids) <= known:
            also.append(a)
        else:
            log(f"  dropped 'this also explains' item without a known source: {a.question}")

    text, glossary, seen = reader_text(lecture), [], set()
    for g in lecture.glossary:
        key = g.term.strip().lower()
        if key in seen:
            continue
        if re.search(rf"(?<!\w){re.escape(g.term.strip())}(?!\w)", text, re.IGNORECASE):
            glossary.append(g.model_copy(update={"term": g.term.strip()}))
            seen.add(key)
        else:
            log(f"  dropped glossary term not found in the text: {g.term}")

    diagram = lecture.diagram
    if diagram and len(diagram.steps) < MIN_STEPS:
        log("  dropped diagram with fewer than three steps")
        diagram = None
    if diagram:
        headings = [s.heading for s in lecture.five_minute.sections]
        match = next((h for h in headings if h.lower() == diagram.after_section.strip().lower()), None)
        diagram = diagram.model_copy(update={
            "steps": diagram.steps[:MAX_STEPS],
            "after_section": match or headings[max(0, len(headings) // 2 - 1)],
            "loop_label": diagram.loop_label if diagram.kind == "loop" else None,
        })

    return lecture.model_copy(update={
        "also_explains": also[:MAX_ALSO_EXPLAINS],
        "glossary": glossary[:MAX_GLOSSARY],
        "diagram": diagram,
    })


WHERE_ELSE = re.compile(r"^where else", re.IGNORECASE)


def enrich(llm, lecture: Lecture, *, log=print, today: date | None = None) -> Lecture:
    """Add the explainers to an existing lecture. Its research wasn't kept, so a short web search finds sourced
    parallels for "this also explains"; the glossary and diagram come from the lecture's own text. Sources the
    lecture already lists are kept as they are, and its text is not rewritten, except that an old "Where else
    you'll see this" section is removed once the same idea has its own block."""
    today = today or date.today()
    story = block("Story", {
        "title": lecture.title,
        "subtitle": lecture.subtitle,
        "idea": lecture.one_minute.takeaway,
        "concepts": lecture.tags,
        "today": today.isoformat(),
    })

    log("· parallels")
    found, visited = llm.generate("parallels", story, Research, web_search=True)
    visited = {canonicalize_url(u) for u in visited}

    # Give the new sources ids that can't collide with the lecture's own.
    taken = {s.id for s in lecture.sources}
    n = 1 + max((int(m.group(1)) for i in taken if (m := re.fullmatch(r"s(\d+)", i))), default=0)
    renamed: dict[str, str] = {}
    new_sources: list[Source] = []
    for s in found.sources:
        if canonicalize_url(s.url) not in visited or s.id in renamed:
            continue
        while f"s{n}" in taken:
            n += 1
        renamed[s.id] = f"s{n}"
        taken.add(f"s{n}")
        new_sources.append(s.model_copy(update={"id": f"s{n}"}))
    facts = [
        Fact(claim=f.claim, source_ids=ids)
        for f in found.facts
        if (ids := [renamed[i] for i in f.source_ids if i in renamed])
    ]
    research = Research(sources=lecture.sources + new_sources, facts=facts, myths_to_avoid=found.myths_to_avoid)

    draft = {"one_minute": lecture.one_minute.model_dump(), "five_minute": lecture.five_minute.model_dump()}
    context = f"{story}\n\n{block('Research (the only facts and sources you may use)', research)}"

    log("· explainers")
    explainers, _ = llm.generate("explainers", f"{context}\n\n{block('Draft', draft)}", Explainers)

    enriched = Lecture.model_validate({**lecture.model_dump(), **explainers.model_dump(),
                                       "sources": [s.model_dump() for s in research.sources]})
    enriched = tidy_explainers(smarten_lecture(enriched), log)

    sections = enriched.five_minute.sections
    if enriched.also_explains and len(sections) > 1 and WHERE_ELSE.match(sections[-1].heading):
        enriched = enriched.model_copy(update={"five_minute": depth(Sections(sections=sections[:-1]))})

    cited = enriched.cited_ids()
    return enriched.model_copy(update={
        "sources": lecture.sources + [s for s in new_sources if s.id in cited],
    })
