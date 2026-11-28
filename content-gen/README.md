# omlgen — OneMinuteLectures content generation

Researches and writes lecture drafts with the OpenAI Responses API, stores them in SQLite, and
exports them in the JSON format the website reads. Every generated lecture is saved as a **draft**.

## Setup

```bash
cd content-gen
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt && pip install -e . --no-deps
cp .env.example .env          # add OPENAI_API_KEY and OPENAI_MODEL
omlgen models                 # models your key can use
```

## Use

```bash
omlgen generate --topic "Why Southwest flew only one aircraft type" --category "Business & Strategy"
omlgen list
omlgen show <slug>                                           # full lecture JSON, incl. editor notes
omlgen publish <slug>                                        # after human review
omlgen export --out lectures.json                            # drafts + published
omlgen export --out lectures.json --published-only
```

## API (what the website reads)

```bash
uvicorn omlgen.api:app --reload          # http://localhost:8000, docs at /docs
```

| Route | Returns |
| --- | --- |
| `GET /lectures` | all lectures, in site order |
| `GET /lectures?status=published` | published lectures only |
| `GET /lectures/{slug}` | one lecture (404 if missing) |
| `GET /admin/runs` | every generation run with tokens and cost per step (admin) |
| `POST /admin/runs` | `{"topics": [...], "category": "..."}` queues one run per topic (admin) |

Admin routes need the header `Authorization: Bearer <ADMIN_TOKEN>`. Queued runs go one at a time in a
background thread inside the API, so stopping or reloading the API stops them (they're marked failed).

## Costs

Every run records each step's input, cached and output tokens and web-search calls, and its cost
from the prices in [pricing.py](src/omlgen/pricing.py) (OpenAI's published gpt-5.5 rates). Failed runs
record what they spent too. Update `pricing.py` when prices change or you switch models.

## How it works

```
research -> one-minute -> five-minute -> deep-dive -> framing -> editorial-review
```

- Each step is a skill in `skills/<name>/SKILL.md`. A call sends `house-style` plus that step's
  skill as the Responses API `instructions`; edit a SKILL.md to change how a step writes.
- Each step returns structured output (`responses.parse(text_format=...)`). The writing steps reuse
  the site's own models (`OneMinute`, `Section`) from [schema.py](src/omlgen/schema.py).
- Research uses web search. Sources whose URL web search never visited are dropped, and a draft
  that cites a dropped source fails.
- The editorial-review step writes notes for the human editor into `editorial_notes`.

## Code

| File | Does |
| --- | --- |
| `schema.py` | site models + research, sections, framing and review outputs |
| `skills.py` | loads a skill and the house style |
| `llm.py` | one Responses API call per skill |
| `pipeline.py` | runs the steps and assembles the lecture |
| `db.py` | `lectures` and `runs` tables (SQLAlchemy; set `OMLGEN_DATABASE_URL` for another database) |
| `api.py` | FastAPI routes: lectures for the site, runs for the admin panel |
| `jobs.py` | runs generation in the background and records usage and cost |
| `pricing.py` | OpenAI prices used to cost each run |
| `exporter.py` | import/export the site's content JSON |
| `cli.py` | `omlgen` commands |

## Tests

```bash
pytest
```

Offline, with a fake LLM: the full step sequence, source grounding, the citation check, schema
compatibility with OpenAI structured outputs, and a byte-identical import/export of the site content.
