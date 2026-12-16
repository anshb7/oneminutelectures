"""Turn a story written by hand (or by Claude with /new-story) into a draft lecture. No OpenAI calls.

A story file is YAML frontmatter plus the five-minute version as Markdown, one `## Heading [s1, s2]` per section.
See .claude/skills/new-story/template.md. `check` returns errors (must be fixed) and warnings (worth a look).
"""

import re
from pathlib import Path

import frontmatter
import requests

from .pipeline import depth, tidy_explainers, word_count
from .schema import AlsoExplains, Cover, Diagram, GlossaryTerm, Lecture, Model, OneMinute, Section, Sections, Source
from .typography import smarten_lecture

ONE_MINUTE_WORDS = (110, 170)
FIVE_MINUTE_WORDS = (800, 1200)
HEADING = re.compile(r"^## +(.+?) *\[([^\]\n]*)\] *$", re.MULTILINE)
STOCK_PHRASES = re.compile(
    r"\b(currently|recently|game-changer|revolutioni[sz]ed|crucially|ultimately|at its core|in other words"
    r"|it is worth noting|the lesson is|a reminder that)\b", re.IGNORECASE)


class StoryOneMinute(Model):
    hook: str
    story: str
    case_study: str
    takeaway: str
    source_ids: list[str]


class StoryMeta(Model):
    slug: str
    subject: str
    category: str
    title: str
    subtitle: str
    hook: str
    tags: list[str]
    related_concepts: list[str]
    cover: Cover
    researched_on: str
    one_minute: StoryOneMinute
    key_takeaways: list[str]
    also_explains: list[AlsoExplains]
    glossary: list[GlossaryTerm]
    diagram: Diagram | None
    sources: list[Source]


def parse(text: str) -> Lecture:
    post = frontmatter.loads(text)
    meta = StoryMeta.model_validate(post.metadata)
    before, *parts = HEADING.split(post.content)
    stray = [line for line in post.content.splitlines() if line.startswith("#") and not HEADING.match(line)]
    if before.strip() or stray or not parts:
        raise ValueError("The five-minute version must be sections that each start with '## Heading [s1, s2]'")
    sections = [
        Section(heading=heading, source_ids=[i.strip() for i in ids.split(",") if i.strip()], body=body.strip())
        for heading, ids, body in zip(parts[::3], parts[1::3], parts[2::3])
    ]
    om = meta.one_minute
    return smarten_lecture(Lecture(
        slug=meta.slug, title=meta.title, subtitle=meta.subtitle, company=meta.subject, category=meta.category,
        tags=meta.tags, hook=meta.hook,
        one_minute=OneMinute(**om.model_dump(),
                             estimated_word_count=word_count(om.hook, om.story, om.case_study, om.takeaway)),
        five_minute=depth(Sections(sections=sections)),
        key_takeaways=meta.key_takeaways, related_concepts=meta.related_concepts, sources=meta.sources,
        editorial_notes=[], cover=meta.cover, research_verified_on=meta.researched_on,
        also_explains=meta.also_explains, glossary=meta.glossary, diagram=meta.diagram,
    ))


def link_status(url: str) -> int | None:
    """HTTP status, or None if the site couldn't be reached."""
    try:
        with requests.get(url, stream=True, timeout=20, headers={"User-Agent": "Mozilla/5.0"}) as r:
            return r.status_code
    except requests.RequestException:
        return None


def check(lecture: Lecture, others: list[Lecture], *, status=link_status) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    def within(label: str, n: int, low: int, high: int) -> None:
        if not low <= n <= high:
            errors.append(f"{label}: {n}, should be {low}-{high}")

    within("one-minute story words", word_count(lecture.one_minute.story), *ONE_MINUTE_WORDS)
    within("five-minute words", lecture.five_minute.estimated_word_count, *FIVE_MINUTE_WORDS)
    within("five-minute sections", len(lecture.five_minute.sections), 5, 7)
    within("key takeaways", len(lecture.key_takeaways), 3, 4)
    within("'this also explains' items", len(lecture.also_explains), 2, 3)
    within("cover variant", lecture.cover.variant, 0, 3)

    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", lecture.slug):
        errors.append(f"slug must be lowercase words joined by hyphens: {lecture.slug}")

    ids = [s.id for s in lecture.sources]
    if len(ids) != len(set(ids)):
        errors.append("two sources share an id")
    if missing := lecture.unresolved_citations():
        errors.append(f"cited but not listed in sources: {', '.join(missing)}")
    if unused := set(ids) - lecture.cited_ids():
        errors.append(f"listed in sources but never cited: {', '.join(sorted(unused))}")

    tidied = tidy_explainers(lecture, lambda m: errors.append(m.strip()))
    if len(tidied.glossary) < len(lecture.glossary) and not any("glossary" in e for e in errors):
        errors.append("glossary has duplicate terms or more than 8")
    if lecture.diagram and tidied.diagram and tidied.diagram != lecture.diagram:
        errors.append("diagram: needs 3-5 steps, an after_section that matches a heading, and loop_label only on a loop")

    for s in lecture.sources:
        code = status(s.url)
        if code in (404, 410):
            errors.append(f"dead link {s.id}: {s.url}")
        elif code is None or code >= 400:
            warnings.append(f"could not check {s.id} ({code or 'no response'}), open it in a browser: {s.url}")

    text = " ".join([lecture.title, lecture.subtitle, lecture.one_minute.story,
                     *(s.body for s in lecture.five_minute.sections), *lecture.key_takeaways])
    if found := sorted({m.group(0).lower() for m in STOCK_PHRASES.finditer(text)}):
        warnings.append(f"house style avoids: {', '.join(found)}")
    used = {a.question.lower(): o.slug for o in others if o.slug != lecture.slug for a in o.also_explains}
    for a in lecture.also_explains:
        if a.question.lower() in used:
            warnings.append(f"'{a.question}' is already used in {used[a.question.lower()]}")
    return errors, warnings


def load(path: Path) -> Lecture:
    return parse(path.read_text(encoding="utf-8"))
