"""API over the lectures database.

Public:  GET /lectures, GET /lectures/{slug}           (what the website reads; published lectures only)
         GET /health                                    (200 when the database answers; used by Railway)
Admin:   GET /admin/runs, POST /admin/runs              (needs header  Authorization: Bearer <ADMIN_TOKEN>)
         GET /admin/drafts, GET /admin/lectures/{slug}
         POST /admin/lectures/{slug}/publish, DELETE /admin/lectures/{slug}

Generated lectures are drafts. In prod nobody outside the admin panel sees them until an editor publishes them.
In dev (local SQLite) the public routes serve drafts too, so the local site shows a new lecture exactly as it will
look; publishing from dev copies the lecture into the production database, where it goes live.

Run:  uvicorn omlgen.api:app
"""

import secrets
from datetime import datetime
from typing import Literal

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel
from sqlalchemy import text

from . import config, jobs
from .db import DB
from .schema import Lecture

app = FastAPI(title="OffSyllabus API")
db = DB(config.DATABASE_URL, env=config.ENV)
print(f"omlgen API using {db.label}", flush=True)
db.fail_unfinished_runs("Stopped: the API restarted before this run finished.")

# Statuses the public routes serve: locally, drafts too, so you can see them on the local site before publishing.
PUBLIC = ("draft", "published") if config.ENV == "dev" else ("published",)
_prod_db: DB | None = None


def prod_db() -> DB:
    """The production database, for publishing from dev. Opened on first use."""
    global _prod_db
    if not config.PROD_DATABASE_URL:
        raise HTTPException(status_code=503, detail="Set OMLGEN_PROD_DATABASE_URL in content-gen/.env to publish from dev.")
    if _prod_db is None:
        _prod_db = DB(config.PROD_DATABASE_URL, env="prod")
    return _prod_db


# ------------------------------------------------------------------ public


@app.get("/health")
def health() -> dict[str, str]:
    """Liveness check that also proves the database is reachable (a deploy only goes live once this passes)."""
    try:
        with db.engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception:
        raise HTTPException(status_code=503, detail="database unreachable")
    return {"status": "ok", "env": config.ENV}


@app.get("/lectures")
def list_lectures(status: Literal["published"] | None = None) -> list[Lecture]:
    """Published lectures in site order (in dev, drafts too). In prod, drafts are only served on the admin routes.
    (`?status=published` is still accepted; it was how the site asked for this before.)"""
    return db.all(PUBLIC)


@app.get("/lectures/{slug}")
def get_lecture(slug: str) -> Lecture:
    lecture = db.get(slug)
    if lecture is None or lecture.status not in PUBLIC:
        raise HTTPException(status_code=404, detail=f"No lecture '{slug}'")
    return lecture


# ------------------------------------------------------------------ admin


def require_admin(authorization: str = Header(default="")) -> None:
    if not config.ADMIN_TOKEN:
        raise HTTPException(status_code=503, detail="Set ADMIN_TOKEN in content-gen/.env to use the admin API.")
    if not secrets.compare_digest(authorization, f"Bearer {config.ADMIN_TOKEN}"):
        raise HTTPException(status_code=401, detail="Invalid admin token")


class Step(BaseModel):
    step: str
    input_tokens: int
    cached_input_tokens: int
    output_tokens: int
    reasoning_tokens: int
    web_searches: int
    cost_usd: float | None


class Run(BaseModel):
    id: int
    topic: str
    category: str
    model: str
    status: str
    slug: str | None
    error: str | None
    steps: list[Step]
    cost_usd: float | None
    created_at: datetime
    finished_at: datetime | None


class NewRuns(BaseModel):
    topics: list[str]
    category: str


@app.get("/admin/runs", dependencies=[Depends(require_admin)])
def list_runs() -> list[Run]:
    """Every generation run, newest first, with token usage and cost per step."""
    return [Run.model_validate(r, from_attributes=True) for r in db.runs()]


@app.post("/admin/runs", dependencies=[Depends(require_admin)], status_code=202)
def start_runs(body: NewRuns) -> list[int]:
    """Queue one run per topic. They run one at a time in the background."""
    topics = [t.strip() for t in body.topics if t.strip()]
    if not topics or not body.category.strip():
        raise HTTPException(status_code=422, detail="Give at least one topic and a category.")
    if not config.OPENAI_MODEL:
        raise HTTPException(status_code=503, detail="Set OPENAI_MODEL in content-gen/.env.")
    return jobs.queue(db, topics, body.category.strip())


@app.get("/admin/drafts", dependencies=[Depends(require_admin)])
def list_drafts() -> list[Lecture]:
    """Lectures waiting for review, oldest first."""
    return db.all(("draft",))


@app.get("/admin/lectures/{slug}", dependencies=[Depends(require_admin)])
def get_any_lecture(slug: str) -> Lecture:
    """One lecture whatever its status, for reviewing a draft."""
    lecture = db.get(slug)
    if lecture is None:
        raise HTTPException(status_code=404, detail=f"No lecture '{slug}'")
    return lecture


@app.get("/admin/env", dependencies=[Depends(require_admin)])
def env() -> dict[str, str | bool]:
    """Which database this API uses, and whether publishing from it reaches the live site."""
    return {"env": config.ENV, "can_publish_live": config.ENV == "prod" or bool(config.PROD_DATABASE_URL)}


@app.post("/admin/lectures/{slug}/publish", dependencies=[Depends(require_admin)])
def publish_lecture(slug: str) -> Lecture:
    """Approve a draft: it goes live on the site. From dev, the lecture is copied into the production database
    (which gives it its own id) and published there; the dev copy is marked published too."""
    lecture = db.get(slug)
    if lecture is None:
        raise HTTPException(status_code=404, detail=f"No lecture '{slug}'")
    if config.ENV == "dev":
        live = prod_db()
        live.save(lecture.model_copy(update={"status": "draft", "published_at": None}))
        published = live.publish(slug)
        db.publish(slug)
        return published
    return db.publish(slug)


@app.delete("/admin/lectures/{slug}", dependencies=[Depends(require_admin)], status_code=204)
def reject_lecture(slug: str) -> None:
    """Reject a draft: it is deleted. Published lectures can't be deleted here."""
    lecture = db.get(slug)
    if lecture is None:
        raise HTTPException(status_code=404, detail=f"No lecture '{slug}'")
    if lecture.status != "draft":
        raise HTTPException(status_code=409, detail="Only drafts can be rejected.")
    db.delete(slug)
