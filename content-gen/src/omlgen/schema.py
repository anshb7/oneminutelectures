"""Data models.

The site models (`Lecture` and its parts) mirror the site's content JSON exactly. The writing
steps reuse them as their structured outputs, so only research, sections, framing and review
need models of their own.
"""

from __future__ import annotations

from typing import Literal, Optional, get_args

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
    deep_dive: Optional[int] = None  # retired; kept so older lectures still load


# Cover art is drawn by the site from a small spec. These lists mirror src/lib/covers.ts (a test keeps them in
# sync); they are closed, so a generated cover can never be off-brand.
MOTIFS = {
    "grid": "Many parallel units with one lit path - parallelism, platforms built on hardware.",
    "field": "A field of possibilities with only a few lit - scarcity, selectivity.",
    "stack": "Layers stacked into a platform - infrastructure, building blocks, abstraction.",
    "hub": "A hub with spokes and outer nodes - ecosystems, network effects, shared bases.",
    "funnel": "Many inputs narrowing to one output - curation, limited assortment.",
    "flow": "A line of stations with a pull signal looping back - lean operations, process.",
    "lanes": "Parallel lanes, one moving fast - speed, responsiveness, supply chains.",
    "loop": "A flywheel of three arcs - subscriptions, habits, reinforcing cycles.",
    "repeat": "Identical units in rows - standardization, one type of everything.",
    "bricks": "Studded bricks with gaps - modular systems, disciplined focus.",
    "steady": "A flat line through a volatile one - stable pricing, consistency.",
    "overlap": "Three overlapping circles, one highlighted - places, roles, positioning.",
    "sidestep": "A rising race with one shape stepping aside - refusing to compete head-on.",
    "few": "A few large tiles over many faint small ones - focus, a short product line.",
    "threshold": "Bars against a cut-off line, one growing below it - filters, hurdle rates, missed shifts.",
    "fork": "A path splitting, the promising branch left dashed - invention vs. profit, roads not taken.",
    "topple": "A tall stack starting to tip - leaders falling, transitions, collapses.",
    "balance": "A beam on a fulcrum with weight on each side - bargains, negotiation, risk sharing.",
    "blueprint": "One dashed design copied out to many chips - licensing, neutral platforms.",
    "rings": "Concentric rings around a point - the neutral default.",
}
MotifName = Literal[
    "grid", "field", "stack", "hub", "funnel", "flow", "lanes", "loop", "repeat", "bricks",
    "steady", "overlap", "sidestep", "few", "threshold", "fork", "topple", "balance", "blueprint", "rings",
]
PaletteName = Literal["paper", "sand", "ochre", "sky", "navy", "forest", "teal", "oxblood", "plum"]
assert set(get_args(MotifName)) == set(MOTIFS)


class Cover(Model):
    motif: MotifName = Field(
        description="The motif whose idea best matches the lecture's central idea. "
        + " ".join(f"{k}: {v}" for k, v in MOTIFS.items())
    )
    palette: PaletteName = Field(description="Background palette: light (paper, sand, ochre, sky) or dark (navy, forest, teal, oxblood, plum).")
    variant: int = Field(description="0-3; changes the arrangement within the motif.")


class Lecture(Model):
    id: str = Field(default="", description='Permanent id such as "OML-0007", assigned by the database on first save.')
    slug: str
    type: str = "case_study"
    status: str = "draft"
    editorial_review: str = "required"
    title: str
    subtitle: str
    company: str  # the label above the title; for idea stories it names the idea or place, not a company
    category: str
    tags: list[str]
    hook: str
    reading_time_minutes: ReadingTimes = Field(default_factory=ReadingTimes)
    one_minute: OneMinute
    five_minute: SectionedDepth
    deep_dive: Optional[SectionedDepth] = None  # retired: older lectures keep theirs, the site no longer shows it
    key_takeaways: list[str]
    related_concepts: list[str]
    sources: list[Source]
    editorial_notes: list[str]
    cover: Optional[Cover] = None
    published_at: Optional[str] = None
    research_verified_on: Optional[str] = None

    def unresolved_citations(self) -> list[str]:
        known = {s.id for s in self.sources}
        cited = self.one_minute.source_ids + [i for s in self.five_minute.sections + (self.deep_dive.sections if self.deep_dive else []) for i in s.source_ids]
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
    subject: str = Field(description="Short label shown above the title: the company, place, organisation or idea at "
                         "the centre of the story, e.g. Costco, Singapore, Survivorship bias.")
    slug: str = Field(description="2-5 word kebab-case id starting with the subject, e.g. costco-hot-dog-pricing, "
                      "survivorship-bias-bombers.")
    title: str
    subtitle: str
    hook: str
    tags: list[str]
    key_takeaways: list[str]
    related_concepts: list[str]
    cover: Cover


class Review(Model):
    notes: list[str]
