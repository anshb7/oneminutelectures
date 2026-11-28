import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]  # content-gen/
SKILLS_DIR = ROOT / "skills"

load_dotenv(ROOT / ".env")

OPENAI_MODEL = os.environ.get("OPENAI_MODEL", "")
OPENAI_REASONING_EFFORT = os.environ.get("OPENAI_REASONING_EFFORT", "medium")
DATABASE_URL = os.environ.get("OMLGEN_DATABASE_URL", f"sqlite:///{ROOT / 'data' / 'omlgen.sqlite3'}")
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "")
