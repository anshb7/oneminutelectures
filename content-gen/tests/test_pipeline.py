"""Offline tests with a fake LLM: no API key or network needed."""


from datetime import date

import pytest
from openai.lib._pydantic import to_strict_json_schema

from omlgen.db import DB
from omlgen.exporter import export_json, import_json
from omlgen.pipeline import generate
from omlgen.schema import (AlsoExplains, Cover, Diagram, DiagramStep, Explainers, Fact, Framing, GlossaryTerm, MOTIFS,
                           OneMinute, PaletteName, Research, Review, Section, Sections, Source)
from omlgen.skills import instructions_for

VISITED = "https://example.com/report"


class FakeLLM:
    def __init__(self, model: str = "gpt-5.5", reasoning_effort: str = "medium", cite: str = "s1"):
        self.model = model
        self.cite = cite
        self.skills: list[str] = []
        self.inputs: list[str] = []
        self.usage: list[dict] = []

    def generate(self, skill, input, schema, *, web_search=False):
        self.skills.append(skill)
        self.inputs.append(input)
        self.usage.append({"step": skill, "input_tokens": 1000, "cached_input_tokens": 0, "output_tokens": 100,
                           "reasoning_tokens": 50, "web_searches": 2 if web_search else 0, "cost_usd": 0.01})
        outputs = {
            "research": Research(
                sources=[
                    Source(id="s1", title="Report", publisher="Example", url=VISITED + "?b=2&a=1", year=2024),
                    Source(id="s2", title="Invented", publisher="Nobody", url="https://made-up.example/x", year=None),
                ],
                facts=[Fact(claim="It happened.", source_ids=["s1"])],
                myths_to_avoid=[],
            ),
            "one-minute": OneMinute(hook="Hook.", story="It's a story.", case_study="Since 1985.",
                                    takeaway="Prices signal.", source_ids=[self.cite], estimated_word_count=0),
            "five-minute": Sections(sections=[Section(heading="Before", body="Body text.", source_ids=["s1"])]),
            "framing": Framing(subject="Example", slug="example-pricing", title="Why Example holds a price", subtitle="A promise.",
                               hook="Would you raise it?", tags=["pricing-strategy"], key_takeaways=["A", "B", "C"],
                               related_concepts=["pricing-strategy"],
                               cover=Cover(motif="steady", palette="sky", variant=6)),
            "editorial-review": Review(notes=["Confirm the 1985 date."]),
            "explainers": Explainers(
                also_explains=[
                    AlsoExplains(question="Why cinemas sell a medium popcorn", answer="The same idea.", source_ids=[self.cite]),
                    AlsoExplains(question="Why phone plans come in threes", answer="Unsourced.", source_ids=["s9"]),
                ],
                glossary=[
                    GlossaryTerm(term="story", definition="A told sequence of events."),
                    GlossaryTerm(term="Story", definition="Duplicate."),
                    GlossaryTerm(term="switching costs", definition="Not in the text."),
                ],
                diagram=Diagram(kind="chain", title="How it works", loop_label="ignored for a chain",
                                steps=[DiagramStep(label=f"Step {i}", detail="Happens.") for i in range(6)],
                                after_section="No such heading"),
            ),
            "parallels": Research(
                sources=[
                    Source(id="p1", title="Parallel", publisher="Example", url=VISITED + "?a=1&b=2", year=2025),
                    Source(id="p2", title="Invented", publisher="Nobody", url="https://made-up.example/y", year=None),
                ],
                facts=[Fact(claim="Parallel: cinemas.", source_ids=["p1"]), Fact(claim="Parallel: made up.", source_ids=["p2"])],
                myths_to_avoid=[],
            ),
        }
        return outputs[skill], {"https://example.com/report?a=1&b=2"} if web_search else set()


def test_generate_builds_a_grounded_draft():
    llm = FakeLLM()
    lecture = generate(llm, topic="Why Example holds a price", category="Business & Strategy", log=lambda _: None,
                       today=date(2026, 12, 2))

    assert llm.skills == ["research", "one-minute", "five-minute", "explainers", "framing", "editorial-review"]
    assert lecture.company == "Example"
    assert lecture.slug == "example-pricing" and lecture.status == "draft" and lecture.published_at is None
    assert [s.id for s in lecture.sources] == ["s1"], "source never visited by web search is dropped"
    assert lecture.one_minute.estimated_word_count == 8
    assert lecture.editorial_notes == ["Confirm the 1985 date."]
    assert lecture.unresolved_citations() == []
    assert lecture.research_verified_on == "2026-12-02"
    assert '"today": "2026-12-02"' in llm.inputs[0], "every step knows today's date"
    assert lecture.cover == Cover(motif="steady", palette="sky", variant=2), "variant is kept in 0-3"
    assert lecture.deep_dive is None, "the deep dive is retired"


def test_explainers_are_tidied_for_the_site():
    lecture = make_lecture()
    assert [a.question for a in lecture.also_explains] == ["Why cinemas sell a medium popcorn"], "unsourced parallel dropped"
    assert [g.term for g in lecture.glossary] == ["story"], "terms missing from the text and duplicates are dropped"
    d = lecture.diagram
    assert len(d.steps) == 5 and d.after_section == "Before" and d.loop_label is None


def test_a_diagram_with_too_few_steps_is_dropped():
    from omlgen.pipeline import tidy_explainers

    lecture = make_lecture()
    short = lecture.diagram.model_copy(update={"steps": lecture.diagram.steps[:2]})
    assert tidy_explainers(lecture.model_copy(update={"diagram": short}), log=lambda _: None).diagram is None


def test_enrich_adds_explainers_to_an_older_lecture():
    from omlgen.pipeline import enrich

    old = make_lecture().model_copy(update={"also_explains": [], "glossary": [], "diagram": None, "status": "published"})
    where_else = Section(heading="Where else you’ll see this", body="Elsewhere.", source_ids=["s1"])
    old = old.model_copy(update={"five_minute": old.five_minute.model_copy(update={"sections": old.five_minute.sections + [where_else]})})

    llm = FakeLLM(cite="s2")  # the parallel source p1 is renumbered to s2, after the lecture's own s1
    enriched = enrich(llm, old, log=lambda _: None)
    assert llm.skills == ["parallels", "explainers"]
    assert [s.id for s in enriched.sources] == ["s1", "s2"], "unvisited source dropped; new one renumbered"
    assert '"claim": "Parallel: cinemas."' in llm.inputs[1] and "made up" not in llm.inputs[1]
    assert [a.source_ids for a in enriched.also_explains] == [["s2"]]
    assert [s.heading for s in enriched.five_minute.sections] == ["Before"], "old 'where else' section replaced"
    assert enriched.status == "published" and enriched.slug == old.slug and enriched.one_minute == old.one_minute
    assert enriched.unresolved_citations() == []


def test_older_lectures_with_a_deep_dive_still_load():
    from omlgen.schema import Lecture

    data = make_lecture().model_dump()
    data["deep_dive"] = {"sections": [{"heading": "Mechanism", "body": "More.", "source_ids": ["s9"]}], "estimated_word_count": 1}
    data["reading_time_minutes"]["deep_dive"] = 10
    lecture = Lecture.model_validate(data)
    assert lecture.unresolved_citations() == ["s9"], "old deep-dive citations are still checked"


def test_cover_lists_match_the_site():
    """The site draws covers from src/lib/covers.ts; the pipeline must only pick names it knows."""
    import re
    from pathlib import Path
    from typing import get_args

    ts = (Path(__file__).parents[2] / "src/lib/covers.ts").read_text()

    def keys(const: str) -> list[str]:
        body = ts.split(f"export const {const} = {{", 1)[1].split("\n}", 1)[0]
        return re.findall(r"^  (\w+):", body, re.M)

    assert keys("MOTIFS") == list(MOTIFS)
    assert keys("PALETTES") == list(get_args(PaletteName))


def test_citing_an_unvisited_source_fails():
    with pytest.raises(ValueError, match="s2"):
        generate(FakeLLM(cite="s2"), topic="Why?", category="X", log=lambda _: None)


def make_lecture():
    return generate(FakeLLM(), topic="Why?", category="Business & Strategy", log=lambda _: None)


def test_lectures_round_trip_through_the_database_and_export(tmp_path):
    db = DB(f"sqlite:///{tmp_path / 'test.sqlite3'}")
    lecture = db.save(make_lecture())
    assert lecture.id == "OML-0001"
    assert db.get(lecture.slug) == lecture

    out = tmp_path / "out.json"
    export_json(db, out, ("draft", "published"))
    db2 = DB(f"sqlite:///{tmp_path / 'test2.sqlite3'}")
    assert [l.slug for l in import_json(db2, out)] == [lecture.slug]
    assert db2.get(lecture.slug) == lecture


def test_ids_are_assigned_in_order_and_never_change(tmp_path):
    db = DB(f"sqlite:///{tmp_path / 'test.sqlite3'}")
    first = db.save(make_lecture())
    second = db.save(make_lecture().model_copy(update={"slug": "example-two", "id": "ignored"}))
    assert (first.id, second.id) == ("OML-0001", "OML-0002")
    # Re-saving (e.g. an edit) and publishing keep the id.
    assert db.save(first.model_copy(update={"title": "Edited"})).id == "OML-0001"
    assert db.publish("example-two").id == "OML-0002"


def test_old_rows_get_ids_on_startup(tmp_path):
    url = f"sqlite:///{tmp_path / 'test.sqlite3'}"
    db = DB(url)
    db.save(make_lecture())
    from sqlalchemy.orm import Session
    from omlgen.db import LectureRow
    with Session(db.engine) as s, s.begin():  # simulate a row written before ids existed
        row = s.get_one(LectureRow, 1)
        row.data = {**row.data, "id": row.slug}
    assert DB(url).get("example-pricing").id == "OML-0001"


def test_publish_sets_date(tmp_path):
    db = DB(f"sqlite:///{tmp_path / 'test.sqlite3'}")
    db.save(make_lecture())
    lecture = db.publish("example-pricing")
    assert lecture.status == "published" and lecture.published_at
    assert [l.slug for l in db.all(("published",))] == ["example-pricing"]


def test_step_schemas_are_valid_openai_structured_outputs():
    for model in (Research, OneMinute, Sections, Framing, Review, Explainers):
        to_strict_json_schema(model)


def test_every_skill_loads_with_house_style():
    for skill in ("research", "one-minute", "five-minute", "explainers", "framing", "editorial-review", "parallels"):
        text = instructions_for(skill)
        assert text.startswith("# House style") and f"# Task: {skill}" in text


# ------------------------------------------------------------------ costs and runs


def test_step_cost_uses_published_gpt_5_5_prices():
    from omlgen.pricing import step_cost

    # 1M uncached input ($5) + 1M cached ($0.50) + 1M output ($30) + 3 searches ($0.03)
    assert step_cost("gpt-5.5", 2_000_000, 1_000_000, 1_000_000, 3) == pytest.approx(35.53)
    assert step_cost("unpriced-model", 10, 0, 10, 0) is None


def test_run_records_usage_and_cost(tmp_path, monkeypatch):
    from omlgen import jobs

    monkeypatch.setattr(jobs, "OpenAILLM", FakeLLM)
    db = DB(f"sqlite:///{tmp_path / 'test.sqlite3'}")
    run_id = db.create_run("Why Example holds a price", "Business & Strategy", "gpt-5.5")
    jobs.run(db, run_id, log=lambda _: None)

    run = db.get_run(run_id)
    assert run.status == "succeeded" and run.slug == "example-pricing"
    lecture = db.get("example-pricing")
    assert lecture.status == "draft" and lecture.published_at is None, "generated lectures wait for review"
    assert [s["step"] for s in run.steps][0] == "research" and len(run.steps) == 6
    assert run.cost_usd == pytest.approx(0.06) and run.finished_at
    assert db.get("example-pricing") is not None


def test_drafts_stay_off_the_public_api_until_published(tmp_path, monkeypatch):
    from fastapi import HTTPException
    from omlgen import config

    # api.py opens its database on import; point it at a throwaway file.
    monkeypatch.setattr(config, "DATABASE_URL", f"sqlite:///{tmp_path / 'api.sqlite3'}")
    from omlgen import api

    db = DB(f"sqlite:///{tmp_path / 'test.sqlite3'}")
    monkeypatch.setattr(api, "db", db)
    monkeypatch.setattr(config, "ENV", "prod")
    monkeypatch.setattr(api, "PUBLIC", ("published",))
    draft = db.save(make_lecture())

    assert api.list_lectures() == [] and [l.slug for l in api.list_drafts()] == [draft.slug]
    with pytest.raises(HTTPException) as e:
        api.get_lecture(draft.slug)
    assert e.value.status_code == 404
    assert api.get_any_lecture(draft.slug).slug == draft.slug

    assert api.publish_lecture(draft.slug).status == "published"
    assert [l.slug for l in api.list_lectures()] == [draft.slug] and api.list_drafts() == []
    with pytest.raises(HTTPException) as e:
        api.reject_lecture(draft.slug)
    assert e.value.status_code == 409, "published lectures can't be rejected"

    rejected = db.save(make_lecture().model_copy(update={"slug": "example-rejected"}))
    api.reject_lecture(rejected.slug)
    assert db.get(rejected.slug) is None


def test_dev_shows_drafts_locally_and_publishes_them_to_prod(tmp_path, monkeypatch):
    from omlgen import config

    monkeypatch.setattr(config, "DATABASE_URL", f"sqlite:///{tmp_path / 'api.sqlite3'}")
    from omlgen import api

    dev = DB(f"sqlite:///{tmp_path / 'dev.sqlite3'}")
    live_url = f"sqlite:///{tmp_path / 'live.sqlite3'}"
    live = DB(live_url)
    live.save(make_lecture().model_copy(update={"slug": "already-live"}))  # so the ids differ between databases
    monkeypatch.setattr(api, "db", dev)
    monkeypatch.setattr(config, "ENV", "dev")
    monkeypatch.setattr(config, "PROD_DATABASE_URL", live_url)
    monkeypatch.setattr(api, "PUBLIC", ("draft", "published"))
    monkeypatch.setattr(api, "_prod_db", None)
    draft = dev.save(make_lecture())

    assert [l.slug for l in api.list_lectures()] == [draft.slug], "the local site shows drafts"
    assert api.get_lecture(draft.slug).status == "draft"
    assert live.get(draft.slug) is None

    published = api.publish_lecture(draft.slug)
    assert published.status == "published" and published.published_at and published.id == "OML-0002"
    assert live.get(draft.slug) == published, "publishing from dev puts it in the production database"
    assert dev.get(draft.slug).status == "published"


def test_failed_run_still_records_what_it_spent(tmp_path, monkeypatch):
    from omlgen import jobs

    monkeypatch.setattr(jobs, "OpenAILLM", lambda model, effort: FakeLLM(model, effort, cite="s2"))
    db = DB(f"sqlite:///{tmp_path / 'test.sqlite3'}")
    run_id = db.create_run("Why?", "X", "gpt-5.5")
    with pytest.raises(ValueError):
        jobs.run(db, run_id, log=lambda _: None)
    run = db.get_run(run_id)
    assert run.status == "failed" and "s2" in run.error
    assert len(run.steps) == 6 and run.cost_usd == pytest.approx(0.06)


# ------------------------------------------------------------------ deployed database

import os

from omlgen.db import normalize_url


def test_postgres_urls_from_hosts_are_accepted():
    assert normalize_url("postgres://u:p@host:5432/db") == "postgresql+psycopg://u:p@host:5432/db"
    assert normalize_url("postgresql://u:p@host/db") == "postgresql+psycopg://u:p@host/db"
    # Supabase's Prisma snippet
    assert normalize_url("postgresql://u:p@h:6543/postgres?pgbouncer=true") == "postgresql+psycopg://u:p@h:6543/postgres"
    assert normalize_url("postgresql://u:p@h/db?pgbouncer=true&sslmode=require") == "postgresql+psycopg://u:p@h/db?sslmode=require"
    assert normalize_url("sqlite:///x.sqlite3") == "sqlite:///x.sqlite3"


def seed(db):
    first = db.save(make_lecture())
    db.save(make_lecture().model_copy(update={"slug": "example-two"}))
    run_id = db.create_run("Why?", "X", "gpt-5.5")
    db.update_run(run_id, status="succeeded", slug=first.slug, cost_usd=0.06)
    return first


def check_migrated(target):
    assert [(l.id, l.slug) for l in target.all()] == [("OML-0001", "example-pricing"), ("OML-0002", "example-two")]
    run = target.runs()[0]
    assert run.cost_usd == pytest.approx(0.06)
    if target.engine.dialect.name == "postgresql":  # SQLite has no time zones; Postgres must keep them
        assert run.created_at.tzinfo is not None
    # New lectures continue numbering after the migrated ones.
    assert target.save(make_lecture().model_copy(update={"slug": "example-three"})).id == "OML-0003"


def test_migrate_copies_everything_and_keeps_ids(tmp_path):
    source = DB(f"sqlite:///{tmp_path / 'a.sqlite3'}")
    seed(source)
    target = DB(f"sqlite:///{tmp_path / 'b.sqlite3'}")
    assert source.migrate_to(target) == (2, 1)
    check_migrated(target)
    with pytest.raises(ValueError, match="already has data"):
        source.migrate_to(target)


# Runs against a real Postgres when OMLGEN_TEST_POSTGRES_URL points at a throwaway database (it is wiped).
PG = os.environ.get("OMLGEN_TEST_POSTGRES_URL")


@pytest.fixture
def pg():
    if not PG:
        pytest.skip("set OMLGEN_TEST_POSTGRES_URL to run Postgres tests")
    from omlgen.db import Base
    db = DB(PG)
    Base.metadata.drop_all(db.engine)
    Base.metadata.create_all(db.engine)
    yield db
    Base.metadata.drop_all(db.engine)
    db.engine.dispose()


def test_postgres_round_trip_and_ids(pg):
    lecture = seed(pg)
    assert pg.get(lecture.slug) == lecture and lecture.id == "OML-0001"
    assert pg.publish("example-two").id == "OML-0002"


def test_migrate_sqlite_to_postgres(tmp_path, pg):
    source = DB(f"sqlite:///{tmp_path / 'a.sqlite3'}")
    seed(source)
    assert source.migrate_to(pg) == (2, 1)
    check_migrated(pg)


def test_smarten_fixes_quotes_apostrophes_and_dashes():
    from omlgen.typography import smarten

    assert smarten("It's \"a light-hearted test\" - and it's the 'index'.") == "It’s “a light-hearted test”—and it’s the ‘index’."
    assert smarten("Where else you'll see this") == "Where else you’ll see this"
    assert smarten("the countries' prices in the '90s, 1,000-1,600 words") == "the countries’ prices in the ’90s, 1,000-1,600 words"
    assert smarten("Already “curly” and it’s fine—really.") == "Already “curly” and it’s fine—really."


def test_generated_lectures_get_typographic_punctuation():
    llm = FakeLLM()
    lecture = generate(llm, topic="Why?", category="Business & Strategy", log=lambda _: None)
    assert "'" not in lecture.one_minute.story + lecture.title


# ------------------------------------------------------------------ hand-written stories (/new-story)


def story_file(words: int = 170) -> str:
    """The skill's own template, filled in just enough to pass, so the two can't drift apart."""
    from pathlib import Path

    text = (Path(__file__).parents[2] / ".claude/skills/new-story/template.md").read_text()
    head = text.rsplit("\n---\n", 1)[0].replace("YYYY-MM-DD", "2026-12-07")
    head = head.replace("One paragraph, 110-170 words.", "It's " + "word " * 119)
    extra = "".join(f"  - {{id: s{i}, title: T, publisher: P, url: 'https://example.com/{i}', year: null}}\n" for i in (2, 3, 4))
    body = "".join(f"## {h} [s1, s2]\n\nexact words {'word ' * words}\n\n" for h in ("One", "Exact heading", "Three", "Four", "Five"))
    return f"{head}\n{extra}---\n\n{body}"


def test_the_new_story_template_passes_the_checks():
    from omlgen.handwritten import check, parse

    lecture = parse(story_file())
    assert check(lecture, [], status=lambda _: 200) == ([], [])
    assert lecture.status == "draft" and lecture.published_at is None
    assert len(lecture.five_minute.sections) == 5 and lecture.five_minute.sections[0].source_ids == ["s1", "s2"]
    assert lecture.one_minute.story.startswith("It’s")


def test_story_checks_catch_problems():
    from omlgen.handwritten import check, parse

    text = story_file(words=20).replace("term: exact words", "term: missing words").replace("source_ids: [s4]", "source_ids: [s9]")
    errors, warnings = check(parse(text), [parse(story_file())], status=lambda u: 404 if u.endswith("/2") else 403)
    joined = "\n".join(errors)
    for expected in ("five-minute words", "glossary term not found", "not listed in sources: s9", "never cited: s4", "dead link s2"):
        assert expected in joined
    assert any("could not check s1 (403)" in w for w in warnings), "sites that block scripts only warn"
    with pytest.raises(ValueError, match="Heading"):
        parse(story_file().replace("## Three [s1, s2]", "## Three"))


def test_saving_a_draft_never_touches_prod_or_published_stories(tmp_path, monkeypatch):
    from omlgen import cli, config, handwritten

    monkeypatch.setattr(handwritten.check, "__kwdefaults__", {"status": lambda _: 200})
    db = DB(f"sqlite:///{tmp_path / 'test.sqlite3'}")
    path = tmp_path / "story.md"
    path.write_text(story_file())
    monkeypatch.setattr(config, "ENV", "prod")
    with pytest.raises(SystemExit, match="only saved in dev"):
        cli.save_draft(db, path, check_only=False)
    monkeypatch.setattr(config, "ENV", "dev")
    cli.save_draft(db, path, check_only=True)
    assert db.all() == []
    cli.save_draft(db, path, check_only=False)
    cli.save_draft(db, path, check_only=False)  # a draft can be saved again after edits
    assert [l.status for l in db.all()] == ["draft"]
    db.publish("subject-and-idea")
    with pytest.raises(SystemExit, match="already published"):
        cli.save_draft(db, path, check_only=False)
