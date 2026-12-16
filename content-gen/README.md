# omlgen — OffSyllabus content generation

Researches and writes lectures with the OpenAI Responses API, stores them in a database (SQLite locally,
Postgres when deployed), and serves them to the website. Every generated lecture is saved as a **draft** and
gets a permanent id (`OML-0001`, `OML-0002`, …). Drafts never reach the public site: review them in the admin
panel (`/admin` → *Waiting for review*) and press **Publish** or **Reject**. The site labels stories as AI-generated.

**Locally (`OMLGEN_ENV=dev`)** the API also serves drafts, so a new lecture shows up on `localhost:3000` everywhere
(cards, feed, its own page) marked *Draft*, exactly as it will look. **Publish to live site** in the local `/admin`
copies it into the production database (needs `OMLGEN_PROD_DATABASE_URL`), where it goes live within a minute.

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
omlgen draft out/stories/<slug>.md [--check]                  # save a story written with /new-story (no OpenAI)
omlgen list
omlgen show <slug>                                           # full lecture JSON, incl. editor notes
omlgen publish <slug>                                        # same as Publish in /admin
omlgen export --out lectures.json                            # drafts + published
omlgen export --out lectures.json --published-only
omlgen enrich <slug> [<slug>…]                               # add reader aids to older lectures
omlgen enrich --all                                          # every lecture that has none yet
```

### Reader aids

Every new lecture gets three extras from the `explainers` step: **This also explains** (2-3 everyday parallels
from the research, each with sources, shown below both reading depths), a **glossary** (terms in the story
readers can tap for a one-line definition; terms not found word-for-word in the text are dropped) and a
**diagram** of the mechanism (3-5 steps, a chain or a loop, drawn by the site after the section it illustrates).

Lectures written before these existed have none. `omlgen enrich` adds them: a web search finds sourced
parallels (new sources are appended), then the same step writes all three. The story text isn't rewritten,
except that an old "Where else you'll see this" section is removed in favour of the new block. Enriched
lectures keep their status, so run it in dev, read the printout and the local page, then send them to
production with `export` / `import`. It costs roughly $0.60 per lecture with gpt-5.5, mostly web search.

## Database

`OMLGEN_ENV` in `.env` picks the database:

| `OMLGEN_ENV` | Database | Set |
| --- | --- | --- |
| `dev` (default) | SQLite file `data/omlgen.sqlite3` — a sandbox | nothing else |
| `prod` | Supabase Postgres — the live site | `OMLGEN_PROD_DATABASE_URL` (Supabase *Session pooler* URL, port 5432) |

With `OMLGEN_ENV=prod` and no production URL, every command stops with an error instead of falling back to
SQLite. The API prints `[dev]` or `[prod]` and the database on startup, and `generate`, `publish`, `import`
and `migrate` print it before writing. Tables are created automatically on first connect — no init step.

Switch for a single command without editing `.env`:

```bash
OMLGEN_ENV=prod omlgen list
```

Lecture ids (`OML-…`) are numbered per database, so the same story can have different ids in dev and prod.
To send a lecture written in dev to production:

```bash
omlgen export --out dev.json
OMLGEN_ENV=prod omlgen import dev.json      # existing slugs are updated in place
```

**Moving everything into an empty database** (every lecture and generation run, keeping lecture ids):

```bash
omlgen migrate --to "postgresql://user:password@host:5432/dbname"
```

Back up any time with `omlgen export --out backup.json` (add `OMLGEN_ENV=prod` for the live data).

## Deploy (Railway)

`Dockerfile` and `railway.json` in this folder are all Railway needs.

1. New project → **Deploy from GitHub repo** → pick this repo.
2. Service **Settings → Root Directory**: `content-gen`. Railway then builds the `Dockerfile` and uses
   `railway.json` (health check `/health`, restart on failure).
3. **Settings → Region**: Southeast Asia (Singapore) — closest to the Supabase database in Tokyo.
4. **Variables**:

   | Variable | Value |
   | --- | --- |
   | `OMLGEN_PROD_DATABASE_URL` | Supabase Session pooler URL (port 5432) |
   | `OPENAI_API_KEY` | your key |
   | `OPENAI_MODEL` | same as local |
   | `OPENAI_REASONING_EFFORT` | `medium` |
   | `ADMIN_TOKEN` | long random value (`openssl rand -base64 32`); the site uses the same one |

   `OMLGEN_ENV=prod` is already set by the image; don't set a `PORT` (Railway provides it).
5. **Settings → Networking → Generate Domain**. That URL is the site's `API_URL` on Vercel.

A deploy goes live only after `/health` confirms the database answers. Check it in a browser:
`https://<your-domain>.up.railway.app/health` → `{"status":"ok","env":"prod"}`.

## API (what the website reads)

```bash
uvicorn omlgen.api:app --reload          # http://localhost:8000, docs at /docs
```

| Route | Returns |
| --- | --- |
| `GET /lectures` | published lectures, in site order (drafts are never public) |
| `GET /lectures/{slug}` | one published lecture (404 if missing or a draft) |
| `GET /admin/drafts` | lectures waiting for review (admin) |
| `GET /admin/lectures/{slug}` | one lecture, draft or published (admin) |
| `POST /admin/lectures/{slug}/publish` | approve a draft: it goes live (admin) |
| `DELETE /admin/lectures/{slug}` | reject a draft: it is deleted; published lectures can't be (admin) |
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
research -> one-minute -> five-minute -> framing -> editorial-review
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
| `db.py` | `lectures` and `runs` tables (SQLAlchemy; SQLite in dev, Postgres in prod — see `config.py`) |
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

To also test against a real Postgres, point this at a **throwaway** database (its tables are dropped):

```bash
OMLGEN_TEST_POSTGRES_URL="postgresql:///omlgen_test" pytest
```
