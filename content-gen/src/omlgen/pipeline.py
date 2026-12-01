"""Generate one lecture draft.

    research -> one-minute -> five-minute -> deep-dive -> framing -> editorial-review

Research uses web search; any source whose URL the search never visited is dropped. Writers cite
source ids, and the finished lecture must have no unresolved citations.
"""

import json
from datetime import date

from pydantic import BaseModel
from w3lib.url import canonicalize_url

from .schema import Framing, Lecture, OneMinute, Research, Review, Sections, SectionedDepth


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

    log("· deep-dive")
    deep, _ = llm.generate("deep-dive", f"{context}\n\n{block('Five-minute version', five)}", Sections)

    log("· framing")
    draft = {"one_minute": one.model_dump(), "five_minute": five.model_dump(), "deep_dive": deep.model_dump()}
    framing, _ = llm.generate("framing", f"{context}\n\n{block('Draft', draft)}", Framing)

    cited = set(one.source_ids) | {i for s in five.sections + deep.sections for i in s.source_ids}
    lecture = Lecture(
        slug=framing.slug,
        title=framing.title,
        subtitle=framing.subtitle,
        company=framing.company,
        category=category,
        tags=framing.tags,
        hook=framing.hook,
        one_minute=one,
        five_minute=depth(five),
        deep_dive=depth(deep),
        key_takeaways=framing.key_takeaways,
        related_concepts=framing.related_concepts,
        cover=framing.cover.model_copy(update={"variant": framing.cover.variant % 4}),
        sources=[s for s in sources if s.id in cited],
        editorial_notes=[],
        research_verified_on=today.isoformat(),
    )

    log("· editorial-review")
    review, _ = llm.generate("editorial-review", f"{context}\n\n{block('Draft lecture', lecture)}", Review)
    lecture = lecture.model_copy(update={"editorial_notes": review.notes})

    unresolved = lecture.unresolved_citations()
    if unresolved:
        raise ValueError(f"Draft cites sources that were not found by web search: {unresolved}")
    return lecture
