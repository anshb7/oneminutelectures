"""Run generation jobs one at a time in a background thread, recording usage and cost."""

from concurrent.futures import ThreadPoolExecutor

from . import config
from .db import DB, now
from .llm import OpenAILLM
from .pipeline import generate
from .posthog_logs import logger as posthog_logger

# One worker: runs happen in order, which keeps API rate limits and spending predictable.
executor = ThreadPoolExecutor(max_workers=1)


def run(db: DB, run_id: int, log=print) -> None:
    """Generate the lecture for one run and save it. Usage is recorded even when the run fails."""
    row = db.get_run(run_id)
    llm = OpenAILLM(row.model, config.OPENAI_REASONING_EFFORT)
    # One queued lecture run is one AI conversation; all its skills share the LLM instance's trace.
    llm.ai_session_id = f"generation-run-{run_id}"
    db.update_run(run_id, status="running")
    posthog_logger.info("lecture_generation_started", extra={"run_id": run_id, "model": row.model})
    try:
        lecture = generate(llm, topic=row.topic, category=row.category, log=log)
        # No human review step: a lecture goes live as soon as it is generated (the site labels it AI-generated).
        lecture = db.publish(db.save(lecture).slug)
        db.update_run(run_id, status="succeeded", slug=lecture.slug)
        posthog_logger.info("lecture_generation_completed", extra={"run_id": run_id, "status": "succeeded"})
    except Exception as e:
        db.update_run(run_id, status="failed", error=f"{type(e).__name__}: {e}")
        posthog_logger.error("lecture_generation_failed", extra={"run_id": run_id, "error_type": type(e).__name__})
        raise
    finally:
        costs = [step["cost_usd"] for step in llm.usage]
        total = None if None in costs else sum(costs)
        db.update_run(run_id, steps=llm.usage, cost_usd=total, finished_at=now())


def queue(db: DB, topics: list[str], category: str) -> list[int]:
    """Create a run per topic and hand them to the background worker."""
    ids = [db.create_run(topic, category, config.OPENAI_MODEL) for topic in topics]
    for run_id in ids:
        executor.submit(run, db, run_id, lambda _: None)
    return ids
