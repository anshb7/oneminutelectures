"""SQLite storage via SQLAlchemy.

lectures  one row per lecture, stored as site-schema JSON.
runs      one row per generation run: topic, status, and the token usage and cost of every step.
"""

from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

from sqlalchemy import JSON, String, Text, create_engine, select, update
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from .schema import Lecture


def now() -> datetime:
    return datetime.now(timezone.utc)


def lecture_id(row_id: int) -> str:
    """Permanent public id from the row number: 1 -> "OML-0001". Never changes, even if the title or slug is edited."""
    return f"OML-{row_id:04d}"


class Base(DeclarativeBase):
    pass


class LectureRow(Base):
    __tablename__ = "lectures"

    id: Mapped[int] = mapped_column(primary_key=True)  # insertion order = order on the site
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    status: Mapped[str] = mapped_column(String(20))
    data: Mapped[dict[str, Any]] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(default=now)
    updated_at: Mapped[datetime] = mapped_column(default=now, onupdate=now)


class RunRow(Base):
    __tablename__ = "runs"

    id: Mapped[int] = mapped_column(primary_key=True)
    topic: Mapped[str] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(120))
    model: Mapped[str] = mapped_column(String(120))
    status: Mapped[str] = mapped_column(String(20), default="queued")  # queued | running | succeeded | failed
    slug: Mapped[str | None] = mapped_column(String(120))
    error: Mapped[str | None] = mapped_column(Text)
    steps: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list)  # token usage and cost per step
    cost_usd: Mapped[float | None]
    created_at: Mapped[datetime] = mapped_column(default=now)
    finished_at: Mapped[datetime | None]


class DB:
    def __init__(self, url: str):
        if url.startswith("sqlite:///"):
            Path(url.removeprefix("sqlite:///")).parent.mkdir(parents=True, exist_ok=True)
        self.engine = create_engine(url)
        Base.metadata.create_all(self.engine)
        self._assign_missing_ids()

    def _assign_missing_ids(self) -> None:
        """Lectures saved before ids existed carried their slug as id; give them their permanent one."""
        with Session(self.engine) as s, s.begin():
            for row in s.scalars(select(LectureRow)):
                if row.data.get("id") != lecture_id(row.id):
                    row.data = {**row.data, "id": lecture_id(row.id)}

    def save(self, lecture: Lecture) -> Lecture:
        """Insert or update by slug. The database assigns the id; whatever id the lecture carried is replaced."""
        with Session(self.engine) as s, s.begin():
            row = s.scalar(select(LectureRow).where(LectureRow.slug == lecture.slug))
            if row is None:
                row = LectureRow(slug=lecture.slug, status=lecture.status, data={})
                s.add(row)
                s.flush()  # allocates row.id
            lecture = lecture.model_copy(update={"id": lecture_id(row.id)})
            row.status = lecture.status
            row.data = lecture.model_dump(mode="json")
            return lecture

    def get(self, slug: str) -> Lecture | None:
        with Session(self.engine) as s:
            row = s.scalar(select(LectureRow).where(LectureRow.slug == slug))
            return Lecture.model_validate(row.data) if row else None

    def all(self, statuses: tuple[str, ...] = ("draft", "published")) -> list[Lecture]:
        with Session(self.engine) as s:
            rows = s.scalars(select(LectureRow).where(LectureRow.status.in_(statuses)).order_by(LectureRow.id))
            return [Lecture.model_validate(r.data) for r in rows]

    def publish(self, slug: str) -> Lecture:
        lecture = self.get(slug)
        if lecture is None:
            raise KeyError(slug)
        lecture = lecture.model_copy(update={
            "status": "published",
            "editorial_review": "not_required",
            # Re-publishing keeps the original date.
            "published_at": lecture.published_at or date.today().isoformat(),
        })
        return self.save(lecture)

    # ------------------------------------------------------------------ runs

    def create_run(self, topic: str, category: str, model: str) -> int:
        with Session(self.engine) as s, s.begin():
            run = RunRow(topic=topic, category=category, model=model)
            s.add(run)
            s.flush()
            return run.id

    def get_run(self, run_id: int) -> RunRow:
        with Session(self.engine) as s:
            return s.get_one(RunRow, run_id)

    def update_run(self, run_id: int, **fields: Any) -> None:
        with Session(self.engine) as s, s.begin():
            run = s.get_one(RunRow, run_id)
            for key, value in fields.items():
                setattr(run, key, value)

    def runs(self) -> list[RunRow]:
        with Session(self.engine) as s:
            return list(s.scalars(select(RunRow).order_by(RunRow.id.desc())))

    def fail_unfinished_runs(self, reason: str) -> None:
        """Runs left queued or running when the server stopped will never finish."""
        with Session(self.engine) as s, s.begin():
            s.execute(update(RunRow).where(RunRow.status.in_(("queued", "running")))
                      .values(status="failed", error=reason, finished_at=now()))
