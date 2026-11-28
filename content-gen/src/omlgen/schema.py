"""Data models.

The site models (`Lecture` and its parts) mirror the site's content JSON exactly. The writing
steps reuse them as their structured outputs, so only research, sections, framing and review
need models of their own.
"""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

SCHEMA_VERSION = "1.0"


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid")


# ------------------------------------------------------------------ site schema


class Source(Model):
    id: str = Field(description="Short id such as s1, s2.")
    title: str
    publisher: str
    url: str = Field(description="Exact URL of a page found or opened with web search.")
    year: Optional[int] = Field(description="Publication year shown on the page, else null.")


class Section(Model):
    heading: str
    body: str
    source_ids: list[str]


class OneMinute(Model):
    hook: str
    story: str
    case_study: str
    takeaway: str
    source_ids: list[str]
    estimated_word_count: int


class SectionedDepth(Model):
    sections: list[Section]
    estimated_word_count: int


class ReadingTimes(Model):
    one_minute: int = 1
    five_minute: int = 5
    deep_dive: int = 10


class Lecture(Model):
    id: str = Field(default="", description='Permanent id such as "OML-0007", assigned by the database on first save.')
    slug: str
    type: str = "case_study"
    status: str = "draft"
    editorial_review: str = "required"
    title: str
    subtitle: str
    company: str
    category: str
    tags: list[str]
    hook: str
    reading_time_minutes: ReadingTimes = Field(default_factory=ReadingTimes)
    one_minute: OneMinute
    five_minute: SectionedDepth
    deep_dive: SectionedDepth
    key_takeaways: list[str]
    related_concepts: list[str]
    sources: list[Source]
    editorial_notes: list[str]
    published_at: Optional[str] = None
    research_verified_on: Optional[str] = None

    def unresolved_citations(self) -> list[str]:
        known = {s.id for s in self.sources}
        cited = self.one_minute.source_ids + [i for s in self.five_minute.sections + self.deep_dive.sections for i in s.source_ids]
        return sorted(set(cited) - known)


class EditorialPolicy(Model):
    status: str
    citations: str
    depth_notes: str
    publication: str


class ContentFile(Model):
    schema_version: str
    collection: str
    editorial_policy: EditorialPolicy
    lectures: list[Lecture]


# ------------------------------------------------------------------ step outputs


class Fact(Model):
    claim: str
    source_ids: list[str]


class Research(Model):
    sources: list[Source]
    facts: list[Fact]
    myths_to_avoid: list[str]


class Sections(Model):
    sections: list[Section]


class Framing(Model):
    company: str = Field(description="The main company the story is about, spelled as the company spells it.")
    slug: str = Field(description="2-5 word kebab-case id starting with the company, e.g. costco-hot-dog-pricing.")
    title: str
    subtitle: str
    hook: str
    tags: list[str]
    key_takeaways: list[str]
    related_concepts: list[str]


class Review(Model):
    notes: list[str]
