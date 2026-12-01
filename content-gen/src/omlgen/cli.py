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

    sub.add_parser("list", help="list lectures")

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
    if args.cmd in ("generate", "publish", "import", "migrate"):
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


if __name__ == "__main__":
    main()
