# OneMinuteLectures

Understand the world through real stories. Start with a minute. Go as deep as your curiosity takes you.

## Run locally

The site reads lectures from the content API, so start that first:

```bash
cd content-gen && source .venv/bin/activate && uvicorn omlgen.api:app --reload   # http://localhost:8000
```

Then, in another terminal:

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (validates content)
npm run typecheck
```

Copy `.env.example` to `.env.local` to configure:

| Variable | Default | Purpose |
| --- | --- | --- |
| `API_URL` | `http://localhost:8000` | Where the content API runs (server-side only) |
| `ADMIN_TOKEN` | — | Password for `/admin`; must match `ADMIN_TOKEN` in `content-gen/.env` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Canonical URLs, Open Graph, sitemap |
| `NEXT_PUBLIC_SITE_MODE` | `preview` | `preview` = whole site `noindex`, robots disallow, empty sitemap, editorial notice and editor's notes visible |

Even with `NEXT_PUBLIC_SITE_MODE=production`, a lecture is indexed and listed in the sitemap **only** when its `status` is `"published"`.

## Admin panel

`/admin` shows what every generation run cost (per step) and lets you queue new lectures from a list
of topics. The browser asks for a login: any username, password = `ADMIN_TOKEN`.

## Content

Lectures live in the content-gen database and reach the site through its API (`GET /lectures`). `src/lib/content.ts` fetches them on each request and `src/lib/validate.ts` checks them — missing fields, duplicate slugs, or a `source_ids` entry that doesn't resolve to a source show an error instead of a broken page. New lectures appear without rebuilding the site.

`oneminutelectures_first_five.json` is the original hand-written content, kept for reference. It uses an older format (with decision rooms), so `omlgen import` no longer accepts it.

To add a lecture, run `omlgen generate` (see `content-gen/README.md`). Routes, topic pages, search, and related-concept links are derived automatically. New categories get a topic page; add a one-line intro in `TOPIC_INTROS` (`src/lib/site.ts`). Cover art is keyed by slug in `src/components/ui/LectureCover.tsx` (with a neutral fallback).

## Structure

```
src/app/                      routes (rendered on request from the API)
  lectures/[slug]/            lecture page + per-lecture OG image
  topics/, topics/[slug]/     only categories with content
  explore/, about/            discovery, philosophy
  sitemap.ts, robots.ts       preview-aware
src/components/
  lectures/DepthReader.tsx    1 Minute | 5 Minutes | Deep Dive tabs, ?depth= sync
  lectures/ExploreClient.tsx  client-side search + filters + saved view
src/lib/                      types, content loader, validator, bookmarks (localStorage)
```
