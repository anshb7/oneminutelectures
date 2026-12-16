import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { validateLectures } from "./validate";
import { IS_PREVIEW, TOPIC_INTROS, categoryName } from "./site";
import { MIN_SERIES_STORIES, SERIES } from "./series";
import type { Lecture, LectureSummary, Source, Topic } from "./types";
import { slugify } from "./utils";

/** The content API (content-gen/src/omlgen/api.py). */
const API_URL = (process.env.API_URL || "http://localhost:8000").replace(/\/$/, "");

/** How long the site keeps lectures before asking the API again. New lectures appear within this time. */
const REFRESH_SECONDS = 60;

/**
 * Every page reads lectures from the API. Responses are cached for REFRESH_SECONDS, so the API (and the
 * database behind it) is asked at most about once a minute instead of on every page view; `cache` makes
 * all calls within one render share a single request. The public API serves published lectures only;
 * drafts are reviewed in the admin panel (/admin) and appear here once published.
 */
const getLectures = cache(async (): Promise<Lecture[]> => {
  // Render on request instead of at build time, so `next build` never needs the API to be up.
  // The fetch below is still cached for REFRESH_SECONDS.
  await connection();
  const url = `${API_URL}/lectures?status=published`;
  const res = await fetch(url, { next: { revalidate: REFRESH_SECONDS, tags: ["lectures"] } });
  if (!res.ok) throw new Error(`Content API returned ${res.status} for ${url}`);
  return validateLectures(await res.json()).map((l) => ({ ...l, category: categoryName(l.category) }));
});

/** Every lecture, newest first (the swipe feed starts from the latest story). */
export async function getAllLectures(): Promise<Lecture[]> {
  return [...(await getLectures())].sort(newestFirst);
}

export async function getLecture(slug: string): Promise<Lecture | undefined> {
  return (await getLectures()).find((l) => l.slug === slug);
}

/**
 * Newest first: latest published_at, then the highest id (OML-0019 after OML-0018). A draft (only ever served
 * by the local dev API) counts as newest, so locally you see how it will look once published.
 */
function newestFirst(a: Pick<Lecture, "published_at" | "id">, b: Pick<Lecture, "published_at" | "id">): number {
  const da = a.published_at ?? "9999-12-31";
  const db = b.published_at ?? "9999-12-31";
  return db.localeCompare(da) || b.id.localeCompare(a.id, undefined, { numeric: true });
}

/** The homepage feature is the newest lecture. */
export async function getFeaturedLecture(): Promise<Lecture | undefined> {
  return [...(await getLectures())].sort(newestFirst)[0];
}

/** A lecture may be indexed only when the site is in production mode AND the lecture is published. */
export function isIndexable(lecture: Lecture): boolean {
  return !IS_PREVIEW && lecture.status === "published";
}

/** How long a lecture is labelled "New" after it is published. */
const NEW_FOR_DAYS = 7;

function isNew(publishedAt: string | null): boolean {
  if (!publishedAt) return false;
  const age = Date.now() - new Date(`${publishedAt}T00:00:00Z`).getTime();
  return age >= 0 && age < NEW_FOR_DAYS * 86_400_000;
}

export function toSummary(l: Lecture): LectureSummary {
  return {
    slug: l.slug,
    title: l.title,
    subtitle: l.subtitle,
    hook: l.hook,
    company: l.company,
    category: l.category,
    categorySlug: slugify(l.category),
    tags: l.tags,
    related_concepts: l.related_concepts,
    reading_time_minutes: l.reading_time_minutes,
    status: l.status,
    cover: l.cover ?? null,
    published_at: l.published_at,
    isNew: isNew(l.published_at),
  };
}

/** Every lecture as a card summary, newest first. */
export async function getAllSummaries(): Promise<LectureSummary[]> {
  return [...(await getLectures())].sort(newestFirst).map(toSummary);
}

/* ---------- Topics (derived from categories that actually have content) ---------- */

export async function getTopics(): Promise<Topic[]> {
  const map = new Map<string, Topic>();
  for (const l of await getLectures()) {
    const slug = slugify(l.category);
    if (!map.has(slug)) map.set(slug, { slug, name: l.category, lectures: [] });
    map.get(slug)!.lectures.push(l);
  }
  return [...map.values()];
}

export async function getTopic(slug: string): Promise<Topic | undefined> {
  return (await getTopics()).find((t) => t.slug === slug);
}

export function getTopicIntro(name: string): string {
  return TOPIC_INTROS[name] ?? `Stories about ${name.toLowerCase()}.`;
}

/* ---------- Series (hand-picked in src/lib/series.ts) ---------- */

export interface Series {
  slug: string;
  title: string;
  blurb: string;
  /** In reading order; only stories the API returned. */
  lectures: LectureSummary[];
}

/** Every series that has enough published stories, in the order SERIES lists them. */
export async function getAllSeries(): Promise<Series[]> {
  const bySlug = new Map((await getLectures()).map((l) => [l.slug, l]));
  return SERIES.map((s) => ({
    slug: s.slug,
    title: s.title,
    blurb: s.blurb,
    lectures: s.stories.flatMap((slug) => {
      const l = bySlug.get(slug);
      return l ? [toSummary(l)] : [];
    }),
  })).filter((s) => s.lectures.length >= MIN_SERIES_STORIES);
}

export async function getSeries(slug: string): Promise<Series | undefined> {
  return (await getAllSeries()).find((s) => s.slug === slug);
}

/** The series a lecture belongs to, with its position (0-based); the first match if it is in several. */
export async function getSeriesFor(lectureSlug: string): Promise<{ series: Series; index: number } | undefined> {
  for (const series of await getAllSeries()) {
    const index = series.lectures.findIndex((l) => l.slug === lectureSlug);
    if (index >= 0) return { series, index };
  }
  return undefined;
}

/* ---------- Sources ---------- */

export interface NumberedSource extends Source {
  n: number;
}

/** Sources numbered in the order the lecture lists them, so inline markers are stable. */
export function numberSources(l: Lecture): NumberedSource[] {
  return l.sources.map((s, i) => ({ ...s, n: i + 1 }));
}

/* ---------- Related concepts and lectures ---------- */

export interface ResolvedConcept {
  concept: string;
  /** Other lectures that list this concept among their tags or related concepts. */
  lectures: Pick<Lecture, "slug" | "title" | "company">[];
}

const conceptsOf = (l: Lecture) => new Set([...l.tags, ...l.related_concepts]);

export async function resolveConcepts(l: Lecture): Promise<ResolvedConcept[]> {
  const lectures = await getLectures();
  return l.related_concepts.map((concept) => ({
    concept,
    lectures: lectures
      .filter((o) => o.slug !== l.slug && conceptsOf(o).has(concept))
      .map(({ slug, title, company }) => ({ slug, title, company })),
  }));
}

/** Other lectures ranked by number of shared concepts (only those sharing at least one). */
export async function getRelatedLectures(l: Lecture): Promise<{ lecture: Lecture; shared: string[] }[]> {
  const mine = conceptsOf(l);
  return (await getLectures())
    .filter((o) => o.slug !== l.slug)
    .map((o) => ({ lecture: o, shared: [...conceptsOf(o)].filter((c) => mine.has(c)) }))
    .filter((r) => r.shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length);
}

/** The lecture after this one (wrapping around), or undefined when there is no other lecture. */
export async function getNextLecture(l: Lecture): Promise<Lecture | undefined> {
  const lectures = await getLectures();
  if (lectures.length < 2) return undefined;
  const i = lectures.findIndex((o) => o.slug === l.slug);
  return lectures[(i + 1) % lectures.length];
}
