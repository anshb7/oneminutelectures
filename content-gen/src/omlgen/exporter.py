"""Move lectures between the site's content JSON file and the database."""

import json
from pathlib import Path

from .db import DB
from .schema import SCHEMA_VERSION, ContentFile, EditorialPolicy, Lecture

EDITORIAL_POLICY = EditorialPolicy(
    status="draft_pending_human_review",
    citations="source_ids refer to sources within each lecture; inline evidence mapping is not independent factual verification",
    depth_notes="Five-minute and deep-dive word counts are currently shorter than their target durations; use as structured first drafts, expand during editorial pass",
    publication="Do not publish before checking supporting passages, image rights and case-study nuance",
)


def import_json(db: DB, path: Path) -> list[Lecture]:
    content = ContentFile.model_validate_json(path.read_text(encoding="utf-8"))
    for lecture in content.lectures:
        db.save(lecture)
    return content.lectures


def export_json(db: DB, path: Path, statuses: tuple[str, ...]) -> int:
    content = ContentFile(
        schema_version=SCHEMA_VERSION,
        collection="oneminutelectures-launch",
        editorial_policy=EDITORIAL_POLICY,
        lectures=db.all(statuses),
    )
    path.write_text(json.dumps(content.model_dump(mode="json"), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return len(content.lectures)
