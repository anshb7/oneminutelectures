import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]  # content-gen/
SKILLS_DIR = ROOT / "skills"

load_dotenv(ROOT / ".env")

OPENAI_MODEL = os.environ.get("OPENAI_MODEL", "")
OPENAI_REASONING_EFFORT = os.environ.get("OPENAI_REASONING_EFFORT", "medium")
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "")
POSTHOG_PROJECT_API_KEY = os.environ.get("POSTHOG_PROJECT_API_KEY", "")
POSTHOG_LOGS_TOKEN = os.environ.get("POSTHOG_LOGS_TOKEN", "")
POSTHOG_HOST = os.environ.get("POSTHOG_HOST", "")

# ------------------------------------------------------------------ database
# OMLGEN_ENV picks the database:
#   dev  (default)  local SQLite file — a sandbox
#   prod            Supabase Postgres — the live site (OMLGEN_PROD_DATABASE_URL)
ENV = os.environ.get("OMLGEN_ENV", "dev").strip().lower()
if ENV not in ("dev", "prod"):
    raise ValueError(f'OMLGEN_ENV must be "dev" or "prod", not "{ENV}".')

if ENV != "prod" and os.environ.get("OMLGEN_DEPLOYED"):
    # Set by the Dockerfile. A deployed API on the local SQLite file would serve an empty, throwaway database.
    raise ValueError(
        f'OMLGEN_ENV is "{ENV}" on a deployed server. Set OMLGEN_ENV=prod (or remove it) in the host\'s variables.'
    )

DEV_DATABASE_URL = os.environ.get("OMLGEN_DEV_DATABASE_URL") or f"sqlite:///{ROOT / 'data' / 'omlgen.sqlite3'}"
PROD_DATABASE_URL = os.environ.get("OMLGEN_PROD_DATABASE_URL", "").strip()

if ENV == "prod" and not PROD_DATABASE_URL:
    # Never fall back to SQLite in prod: lectures would silently land in a file the live site can't see.
    raise ValueError("OMLGEN_ENV=prod but OMLGEN_PROD_DATABASE_URL is not set.")

DATABASE_URL = PROD_DATABASE_URL if ENV == "prod" else DEV_DATABASE_URL
