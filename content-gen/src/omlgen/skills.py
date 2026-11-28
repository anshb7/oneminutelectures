"""Skills: one folder per step under `skills/`, each with a SKILL.md (frontmatter + instructions).

Every call sends `house-style` plus the step's own skill as the Responses API `instructions`.
"""

from functools import cache

import frontmatter

from .config import SKILLS_DIR


@cache
def load(name: str) -> str:
    return frontmatter.load(SKILLS_DIR / name / "SKILL.md").content.strip()


def instructions_for(name: str) -> str:
    return f"# House style\n\n{load('house-style')}\n\n# Task: {name}\n\n{load(name)}"
