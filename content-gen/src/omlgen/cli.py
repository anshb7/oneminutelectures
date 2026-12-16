"""omlgen command line."""

import argparse
from pathlib import Path

from . import config
from .db import DB
from .exporter import export_json, import_json


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(prog="omlgen", description="OffSyllabus content generation")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("generate", help="research and write a new lecture draft")
    p.add_argument("--topic", required=True, help='e.g. "Why Costco keeps its $1.50 hot dog"')
    p.add_argument("--category", required=True)

    p = sub.add_parser("draft", help="check a hand-written story file and save it as a draft (dev only, no OpenAI)")
    p.add_argument("path", type=Path)
    p.add_argument("--check", action="store_true", help="only check it, don't save")

    sub.add_parser("list", help="list lectures")

    p = sub.add_parser("enrich", help="add 'this also explains', a glossary and a diagram to existing lectures")
    p.add_argument("slugs", nargs="*", help="lectures to enrich (default with --all: every lecture that has none)")
    p.add_argument("--all", action="store_true", help="every lecture without explainers")
    p.add_argument("--force", action="store_true", help="redo lectures that already have explainers")

    p = sub.add_parser("show", help="print a lecture as JSON")
    p.add_argument("slug")

    p = sub.add_parser("publish", help="publish a draft (it goes live on the site)")
    p.add_argument("slug")

    p = sub.add_parser("import", help="import a site content JSON file")
    p.add_argument("path", type=Path)

    p = sub.add_parser("export", help="write lectures to a site content JSON file")
    p.add_argument("--out", required=True, type=Path)
    p.add_argument("--published-only", action="store_true")

    p = sub.add_parser("migrate", help="copy all lectures and runs from this database into an empty one")
    p.add_argument("--to", required=True, help="target database URL, e.g. postgresql://user:pass@host/db")

    sub.add_parser("models", help="list models available to your OpenAI key")

    args = parser.parse_args(argv)
    db = DB(config.DATABASE_URL, env=config.ENV)
    if args.cmd in ("generate", "draft", "enrich", "publish", "import", "migrate"):
        # Writes: say where, so a production URL in the environment never goes unnoticed.
        print(f"Database: {db.label}")

    if args.cmd == "generate":
        from . import jobs

        run_id = db.create_run(args.topic, args.category, config.OPENAI_MODEL)
        jobs.run(db, run_id)
        run = db.get_run(run_id)
        lecture = db.get(run.slug)
        cost = f"${run.cost_usd:.4f}" if run.cost_usd is not None else "unknown (no price for this model)"
        print(f"Draft '{lecture.slug}': {lecture.title} ({len(lecture.sources)} sources, cost {cost})")
        print("Review and publish it at /admin, or run: omlgen publish " + lecture.slug)

    elif args.cmd == "draft":
        save_draft(db, args.path, check_only=args.check)

    elif args.cmd == "enrich":
        enrich_lectures(db, args.slugs, every=args.all, force=args.force)

    elif args.cmd == "list":
        for lecture in db.all():
            print(f"{lecture.status:<10} {lecture.slug:<36} {lecture.title}")

    elif args.cmd == "show":
        lecture = db.get(args.slug)
        print(lecture.model_dump_json(indent=2) if lecture else f"No lecture '{args.slug}'")

    elif args.cmd == "publish":
        lecture = db.publish(args.slug)
        print(f"Published '{lecture.slug}' on {lecture.published_at}")

    elif args.cmd == "migrate":
        lectures, runs = db.migrate_to(DB(args.to))
        print(f"Copied {lectures} lectures and {runs} runs. Set OMLGEN_PROD_DATABASE_URL to it and use OMLGEN_ENV=prod.")

    elif args.cmd == "import":
        lectures = import_json(db, args.path)
        print(f"Imported {len(lectures)} lectures")

    elif args.cmd == "export":
        statuses = ("published",) if args.published_only else ("draft", "published")
        print(f"Exported {export_json(db, args.out, statuses)} lectures to {args.out}")

    elif args.cmd == "models":
        from openai import OpenAI

        for model in sorted(m.id for m in OpenAI().models.list()):
            print(model)


def save_draft(db: DB, path: Path, *, check_only: bool) -> None:
    """Check a story file and save it as a draft. Never touches production or a published story."""
    from .handwritten import check, load

    if config.ENV != "dev":
        raise SystemExit("Drafts are only saved in dev. Publish from the local /admin when it's ready.")
    try:
        lecture = load(path)
    except ValueError as e:  # includes pydantic's validation errors
        raise SystemExit(f"{path}: {e}")
    current = db.get(lecture.slug)
    if current and current.status != "draft":
        raise SystemExit(f"'{lecture.slug}' is already published. Pick another slug.")

    errors, warnings = check(lecture, db.all())
    for w in warnings:
        print(f"  warning: {w}")
    for e in errors:
        print(f"  error: {e}")
    if errors:
        raise SystemExit(f"Not saved: {len(errors)} to fix")
    summary = f"{lecture.five_minute.estimated_word_count} words, {len(lecture.sources)} sources"
    if check_only:
        print(f"Passed: {lecture.title} ({summary})")
        return
    db.save(lecture)
    print(f"Draft saved: {lecture.title} ({summary})")
    print(f"Review it at http://localhost:3000/admin/review/{lecture.slug}")


def has_explainers(lecture) -> bool:
    return bool(lecture.also_explains or lecture.glossary or lecture.diagram)


def enrich_lectures(db: DB, slugs: list[str], *, every: bool, force: bool) -> None:
    """Run the parallels and explainers steps on existing lectures and save them in place (status unchanged).
    Read the printout, or the lecture on the local site, before sending enriched lectures to production."""
    from .llm import OpenAILLM
    from .pipeline import enrich

    if bool(slugs) == every:
        raise SystemExit("Name the lectures to enrich, or pass --all.")
    lectures = db.all() if every else []
    for slug in slugs:
        lecture = db.get(slug)
        if lecture is None:
            raise SystemExit(f"No lecture '{slug}'")
        lectures.append(lecture)
    todo = [l for l in lectures if force or not has_explainers(l)]
    print(f"Enriching {len(todo)} of {len(lectures)} lectures" + ("" if force else " (the rest already have explainers)"))

    total = 0.0
    for lecture in todo:
        print(f"\n{lecture.slug}")
        llm = OpenAILLM(config.OPENAI_MODEL, config.OPENAI_REASONING_EFFORT)
        llm.ai_session_id = f"enrich-{lecture.slug}"
        try:
            enriched = enrich(llm, lecture)
        except Exception as e:  # one failure shouldn't stop the batch
            print(f"  failed: {type(e).__name__}: {e}")
            continue
        finally:
            costs = [step["cost_usd"] or 0 for step in llm.usage]
            total += sum(costs)
        db.save(enriched)
        for a in enriched.also_explains:
            print(f"  also explains: {a.question} [{', '.join(a.source_ids)}]")
        print(f"  glossary: {', '.join(g.term for g in enriched.glossary) or 'none'}")
        d = enriched.diagram
        print(f"  diagram: {d.title} ({d.kind}, {len(d.steps)} steps, after '{d.after_section}')" if d else "  diagram: none")
        print(f"  cost ${sum(costs):.4f}")
    print(f"\nTotal cost ${total:.4f}")


if __name__ == "__main__":
    main()
