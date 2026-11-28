"""API over the lectures database.

Public:  GET /lectures, GET /lectures/{slug}           (what the website reads)
         GET /health                                    (200 when the database answers; used by Railway)
Admin:   GET /admin/runs, POST /admin/runs              (needs header  Authorization: Bearer <ADMIN_TOKEN>)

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

app = FastAPI(title="OneMinuteLectures API")
db = DB(config.DATABASE_URL, env=config.ENV)
print(f"omlgen API using {db.label}", flush=True)
db.fail_unfinished_runs("Stopped: the API restarted before this run finished.")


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
def list_lectures(status: Literal["draft", "published"] | None = None) -> list[Lecture]:
    """All lectures in site order. Pass ?status=published to get only published ones."""
    return db.all((status,) if status else ("draft", "published"))


@app.get("/lectures/{slug}")
def get_lecture(slug: str) -> Lecture:
    lecture = db.get(slug)
    if lecture is None:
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
