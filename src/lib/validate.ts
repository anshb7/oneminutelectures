import type { Lecture } from "./types";

/**
 * Dependency-free structural validation of the content file.
 * Runs at build/start time; any problem fails loudly instead of rendering a broken page.
 */

type Path = string;

class Checker {
  errors: string[] = [];

  fail(path: Path, msg: string) {
    this.errors.push(`${path}: ${msg}`);
  }

  obj(v: unknown, path: Path): v is Record<string, unknown> {
    if (typeof v !== "object" || v === null || Array.isArray(v)) {
      this.fail(path, "expected object");
      return false;
    }
    return true;
  }

  str(o: Record<string, unknown>, key: string, path: Path, { nullable = false, nonEmpty = true } = {}) {
    const v = o[key];
    if (v === null && nullable) return;
    if (typeof v !== "string") return this.fail(`${path}.${key}`, nullable ? "expected string or null" : "expected string");
    if (nonEmpty && v.trim() === "") this.fail(`${path}.${key}`, "must not be empty");
  }

  num(o: Record<string, unknown>, key: string, path: Path, { nullable = false } = {}) {
    const v = o[key];
    if (v === null && nullable) return;
    if (typeof v !== "number" || !Number.isFinite(v)) this.fail(`${path}.${key}`, "expected number");
  }

  strArr(o: Record<string, unknown>, key: string, path: Path) {
    const v = o[key];
    if (!Array.isArray(v) || v.some((x) => typeof x !== "string")) {
      this.fail(`${path}.${key}`, "expected string[]");
      return [] as string[];
    }
    return v as string[];
  }

  arr(o: Record<string, unknown>, key: string, path: Path): unknown[] {
    const v = o[key];
    if (!Array.isArray(v)) {
      this.fail(`${path}.${key}`, "expected array");
      return [];
    }
    return v;
  }
}

/** Validates the lecture list returned by the API. */
export function validateLectures(data: unknown): Lecture[] {
  const c = new Checker();
  const lectures = Array.isArray(data) ? data : [];
  if (!Array.isArray(data)) c.fail("lectures", "expected an array");

  const slugs = new Set<string>();
  const ids = new Set<string>();

  lectures.forEach((raw, i) => {
    const p = `lectures[${i}]`;
    if (!c.obj(raw, p)) return;
    const L = raw;

    for (const k of ["id", "slug", "type", "status", "editorial_review", "title", "subtitle", "company", "category", "hook"]) {
      c.str(L, k, p);
    }
    c.str(L, "published_at", p, { nullable: true });
    c.str(L, "research_verified_on", p, { nullable: true });

    if (typeof L.id === "string") {
      if (ids.has(L.id)) c.fail(`${p}.id`, `duplicate id "${L.id}"`);
      ids.add(L.id);
    }
    if (typeof L.slug === "string") {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(L.slug)) c.fail(`${p}.slug`, "must be kebab-case");
      if (slugs.has(L.slug)) c.fail(`${p}.slug`, `duplicate slug "${L.slug}"`);
      slugs.add(L.slug);
    }

    c.strArr(L, "tags", p);
    c.strArr(L, "related_concepts", p);
    c.strArr(L, "key_takeaways", p);
    c.strArr(L, "editorial_notes", p);

    if (c.obj(L.reading_time_minutes, `${p}.reading_time_minutes`)) {
      for (const k of ["one_minute", "five_minute"]) c.num(L.reading_time_minutes, k, `${p}.reading_time_minutes`);
    }

    // Sources
    const sourceIds = new Set<string>();
    c.arr(L, "sources", p).forEach((s, j) => {
      const sp = `${p}.sources[${j}]`;
      if (!c.obj(s, sp)) return;
      c.str(s, "id", sp);
      c.str(s, "title", sp);
      c.str(s, "publisher", sp);
      c.str(s, "url", sp);
      c.num(s, "year", sp, { nullable: true });
      if (typeof s.url === "string" && !/^https?:\/\//.test(s.url)) c.fail(`${sp}.url`, "must be an http(s) URL");
      if (typeof s.id === "string") {
        if (sourceIds.has(s.id)) c.fail(`${sp}.id`, `duplicate source id "${s.id}"`);
        sourceIds.add(s.id);
      }
    });

    const checkRefs = (ids: string[], path: Path) => {
      for (const id of ids) if (!sourceIds.has(id)) c.fail(path, `source id "${id}" does not resolve to a source`);
    };

    // One minute
    if (c.obj(L.one_minute, `${p}.one_minute`)) {
      const om = L.one_minute;
      for (const k of ["hook", "story", "case_study", "takeaway"]) c.str(om, k, `${p}.one_minute`);
      c.num(om, "estimated_word_count", `${p}.one_minute`);
      checkRefs(c.strArr(om, "source_ids", `${p}.one_minute`), `${p}.one_minute.source_ids`);
    }

    // Sectioned depths
    // deep_dive is retired; older lectures still carry one, so check it only when present.
    for (const depth of ["five_minute", "deep_dive"]) {
      const dp = `${p}.${depth}`;
      if (depth === "deep_dive" && L[depth] == null) continue;
      if (!c.obj(L[depth], dp)) continue;
      const d = L[depth] as Record<string, unknown>;
      c.num(d, "estimated_word_count", dp);
      const sections = c.arr(d, "sections", dp);
      if (sections.length === 0) c.fail(`${dp}.sections`, "must contain at least one section");
      sections.forEach((s, k) => {
        const sp = `${dp}.sections[${k}]`;
        if (!c.obj(s, sp)) return;
        c.str(s, "heading", sp);
        c.str(s, "body", sp);
        checkRefs(c.strArr(s, "source_ids", sp), `${sp}.source_ids`);
      });
    }

    // Reader aids: optional, since older lectures have none.
    if (L.also_explains != null) {
      c.arr(L, "also_explains", p).forEach((a, k) => {
        const ap = `${p}.also_explains[${k}]`;
        if (!c.obj(a, ap)) return;
        c.str(a, "question", ap);
        c.str(a, "answer", ap);
        checkRefs(c.strArr(a, "source_ids", ap), `${ap}.source_ids`);
      });
    }
    if (L.glossary != null) {
      c.arr(L, "glossary", p).forEach((g, k) => {
        const gp = `${p}.glossary[${k}]`;
        if (!c.obj(g, gp)) return;
        c.str(g, "term", gp);
        c.str(g, "definition", gp);
      });
    }
    if (L.diagram != null && c.obj(L.diagram, `${p}.diagram`)) {
      const d = L.diagram;
      const dp = `${p}.diagram`;
      if (d.kind !== "chain" && d.kind !== "loop") c.fail(`${dp}.kind`, 'expected "chain" or "loop"');
      c.str(d, "title", dp);
      c.str(d, "after_section", dp, { nonEmpty: false });
      c.str(d, "loop_label", dp, { nullable: true });
      const steps = c.arr(d, "steps", dp);
      if (steps.length < 2) c.fail(`${dp}.steps`, "must contain at least two steps");
      steps.forEach((s, k) => {
        const sp = `${dp}.steps[${k}]`;
        if (!c.obj(s, sp)) return;
        c.str(s, "label", sp);
        c.str(s, "detail", sp);
      });
    }
  });

  if (c.errors.length) {
    throw new Error(`Invalid lecture content (${c.errors.length} problem${c.errors.length > 1 ? "s" : ""}):\n- ${c.errors.join("\n- ")}`);
  }

  return data as Lecture[];
}
