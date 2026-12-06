"""Typographic punctuation for reader-facing text: curly quotes and apostrophes, and real dashes.

The writing model usually produces these itself but not always, so every generated lecture is passed
through `smarten_lecture` before it is saved. Ids, slugs, tags, URLs and cover specs are left alone.
"""

import re

from .schema import Lecture

_RULES = [
    (re.compile(r"\s+-{1,2}\s+"), "—"),  # " - " or " -- " between words: em dash, unspaced (the site's style)
    (re.compile(r"(?<=\w)--(?=\w)"), "—"),
    (re.compile(r"(?<=\w)'(?=\w)"), "’"),  # don't, it's, Macdonald's
    (re.compile(r"'(?=\d0s\b)"), "’"),  # '90s
    (re.compile(r'(^|[\s(\[{—–/])"'), r"\1“"),  # opening double quote
    (re.compile(r'"'), "”"),
    (re.compile(r"(^|[\s(\[{—–/])'"), r"\1‘"),  # opening single quote
    (re.compile(r"'"), "’"),  # closing single quote or trailing possessive (countries')
]


def smarten(text: str) -> str:
    for pattern, replacement in _RULES:
        text = pattern.sub(replacement, text)
    return text


def smarten_lecture(lecture: Lecture) -> Lecture:
    om = lecture.one_minute
    return lecture.model_copy(
        update={
            "title": smarten(lecture.title),
            "subtitle": smarten(lecture.subtitle),
            "company": smarten(lecture.company),
            "hook": smarten(lecture.hook),
            "one_minute": om.model_copy(
                update={k: smarten(getattr(om, k)) for k in ("hook", "story", "case_study", "takeaway")}
            ),
            "five_minute": lecture.five_minute.model_copy(
                update={
                    "sections": [
                        s.model_copy(update={"heading": smarten(s.heading), "body": smarten(s.body)})
                        for s in lecture.five_minute.sections
                    ]
                }
            ),
            "key_takeaways": [smarten(t) for t in lecture.key_takeaways],
            "also_explains": [
                a.model_copy(update={"question": smarten(a.question), "answer": smarten(a.answer)})
                for a in lecture.also_explains
            ],
            "glossary": [
                g.model_copy(update={"term": smarten(g.term), "definition": smarten(g.definition)})
                for g in lecture.glossary
            ],
            "diagram": lecture.diagram
            and lecture.diagram.model_copy(
                update={
                    "title": smarten(lecture.diagram.title),
                    "loop_label": lecture.diagram.loop_label and smarten(lecture.diagram.loop_label),
                    "after_section": smarten(lecture.diagram.after_section),
                    "steps": [
                        s.model_copy(update={"label": smarten(s.label), "detail": smarten(s.detail)})
                        for s in lecture.diagram.steps
                    ],
                }
            ),
        }
    )
