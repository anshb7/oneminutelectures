"""Storage via SQLAlchemy: SQLite locally, Postgres (or any SQLAlchemy database) when deployed.

lectures  one row per lecture, stored as site-schema JSON.
runs      one row per generation run: topic, status, and the token usage and cost of every step.

The database is chosen by OMLGEN_ENV (dev = SQLite, prod = Supabase; see config.py). Tables are created on first
connect; there is no separate init step. To move data between databases, use `omlgen migrate --to <url>`.
"""

from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

from sqlalchemy import JSON, DateTime, String, Text, create_engine, select, text, update
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from .schema import Lecture


def now() -> datetime:
    return datetime.now(timezone.utc)


def lecture_id(row_id: int) -> str:
    """Permanent public id from the row number: 1 -> "OML-0001". Never changes, even if the title or slug is edited."""
    return f"OML-{row_id:04d}"


# JSONB on Postgres (indexed, compact), plain JSON elsewhere.
JSONType = JSON().with_variant(JSONB(), "postgresql")


class Base(DeclarativeBase):
    type_annotation_map = {
        datetime: DateTime(timezone=True),
        dict[str, Any]: JSONType,
        list[dict[str, Any]]: JSONType,
    }


def normalize_url(url: str) -> str:
    """Hosts (Railway, Render, Neon, Supabase…) hand out postgres:// or postgresql:// URLs; use the psycopg 3
    driver for both. Drops Prisma's `pgbouncer=true` flag (in Supabase's copy-paste snippets), which psycopg rejects."""
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            url = "postgresql+psycopg://" + url.removeprefix(prefix)
            break
    if "?" in url:
        base, query = url.split("?", 1)
        params = [p for p in query.split("&") if p and not p.lower().startswith("pgbouncer=")]
        url = base + ("?" + "&".join(params) if params else "")
    return url


class LectureRow(Base):
    __tablename__ = "lectures"

    id: Mapped[int] = mapped_column(primary_key=True)  # insertion order = order on the site
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    status: Mapped[str] = mapped_column(String(20))
    data: Mapped[dict[str, Any]]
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
    steps: Mapped[list[dict[str, Any]]] = mapped_column(default=list)  # token usage and cost per step
    cost_usd: Mapped[float | None]
    created_at: Mapped[datetime] = mapped_column(default=now)
    finished_at: Mapped[datetime | None]


class DB:
    def __init__(self, url: str, env: str | None = None):
        self.env = env
        url = normalize_url(url)
        if url.startswith("sqlite:///"):
            Path(url.removeprefix("sqlite:///")).parent.mkdir(parents=True, exist_ok=True)
        # pre_ping: hosted databases close idle connections; check before use instead of failing a request.
        # prepare_threshold=None: no server-side prepared statements, which transaction-mode poolers
        # (Supabase port 6543, PgBouncer) can't keep track of. Costs nothing noticeable at this scale.
        connect_args = {"prepare_threshold": None} if url.startswith("postgresql") else {}
        self.engine = create_engine(url, pool_pre_ping=True, connect_args=connect_args)
        Base.metadata.create_all(self.engine)
        self._assign_missing_ids()

    @property
    def label(self) -> str:
        """Which database this is, safe to print: never includes the password."""
        u = self.engine.url
        where = f"SQLite ({u.database})" if u.get_backend_name() == "sqlite" else f"{u.get_backend_name()} at {u.host}/{u.database}"
        return f"[{self.env}] {where}" if self.env else where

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

    def delete(self, slug: str) -> None:
        with Session(self.engine) as s, s.begin():
            row = s.scalar(select(LectureRow).where(LectureRow.slug == slug))
            if row is not None:
                s.delete(row)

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

    # ------------------------------------------------------------------ migration

    def migrate_to(self, target: "DB") -> tuple[int, int]:
        """Copy every lecture and run into an empty database, keeping row ids (lecture ids derive from them)."""
        with Session(target.engine) as dst:
            if dst.scalar(select(LectureRow.id).limit(1)) is not None or dst.scalar(select(RunRow.id).limit(1)) is not None:
                raise ValueError("The target database already has data. Migrate only into an empty database.")

        def utc(v: Any) -> Any:
            # SQLite returns naive datetimes; they were written as UTC.
            return v.replace(tzinfo=timezone.utc) if isinstance(v, datetime) and v.tzinfo is None else v

        def copy(model: type[Base], rows: list[Any]) -> list[Any]:
            cols = [c.key for c in model.__table__.columns]
            return [model(**{c: utc(getattr(r, c)) for c in cols}) for r in rows]

        with Session(self.engine) as src, Session(target.engine) as dst, dst.begin():
            lectures = list(src.scalars(select(LectureRow).order_by(LectureRow.id)))
            runs = list(src.scalars(select(RunRow).order_by(RunRow.id)))
            dst.add_all(copy(LectureRow, lectures))
            dst.add_all(copy(RunRow, runs))
        target._reset_id_sequences()
        return len(lectures), len(runs)

    def _reset_id_sequences(self) -> None:
        """Rows inserted with explicit ids don't advance Postgres sequences; move them past the highest id."""
        if self.engine.dialect.name != "postgresql":
            return
        with self.engine.begin() as conn:
            for table in ("lectures", "runs"):
                conn.execute(text(
                    f"SELECT setval(pg_get_serial_sequence('{table}', 'id'), "
                    f"COALESCE((SELECT MAX(id) FROM {table}), 0) + 1, false)"
                ))

    def fail_unfinished_runs(self, reason: str) -> None:
        """Runs left queued or running when the server stopped will never finish."""
        with Session(self.engine) as s, s.begin():
            s.execute(update(RunRow).where(RunRow.status.in_(("queued", "running")))
                      .values(status="failed", error=reason, finished_at=now()))
