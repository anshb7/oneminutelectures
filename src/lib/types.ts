/**
 * Types mirror the structure of `oneminutelectures_first_five.json` (schema_version 1.0).
 * Do not add fields here that the content file does not contain.
 */

import type { CoverSpec } from "./covers";

export type SourceId = string;

export interface Source {
  id: SourceId;
  title: string;
  publisher: string;
  url: string;
  year: number | null;
}

export interface Section {
  heading: string;
  body: string;
  source_ids: SourceId[];
}

export interface OneMinute {
  hook: string;
  story: string;
  case_study: string;
  takeaway: string;
  source_ids: SourceId[];
  estimated_word_count: number;
}

export interface SectionedDepth {
  sections: Section[];
  estimated_word_count: number;
}

export interface ReadingTimes {
  one_minute: number;
  five_minute: number;
  /** Retired: only older lectures carry it. */
  deep_dive?: number | null;
}

export type LectureStatus = "draft" | "published" | (string & {});

export interface Lecture {
  id: string;
  slug: string;
  type: string;
  status: LectureStatus;
  editorial_review: string;
  title: string;
  subtitle: string;
  company: string;
  category: string;
  tags: string[];
  hook: string;
  reading_time_minutes: ReadingTimes;
  one_minute: OneMinute;
  five_minute: SectionedDepth;
  /** Retired: older lectures still carry one, but the site no longer shows it. */
  deep_dive?: SectionedDepth | null;
  key_takeaways: string[];
  related_concepts: string[];
  sources: Source[];
  editorial_notes: string[];
  /** Cover art picked by the pipeline. Missing on older lectures; see coverSpec in covers.ts. */
  cover?: CoverSpec | null;
  published_at: string | null;
  research_verified_on: string | null;
}

export interface EditorialPolicy {
  status: string;
  citations: string;
  depth_notes: string;
  publication: string;
}

export interface ContentFile {
  schema_version: string;
  collection: string;
  editorial_policy: EditorialPolicy;
  lectures: Lecture[];
}

export type Depth = "one" | "five";

export interface Topic {
  slug: string;
  name: string;
  lectures: Lecture[];
}

/** Lightweight shape passed to client components (search, cards) to avoid shipping full articles. */
export interface LectureSummary {
  slug: string;
  title: string;
  subtitle: string;
  hook: string;
  company: string;
  category: string;
  categorySlug: string;
  tags: string[];
  related_concepts: string[];
  reading_time_minutes: ReadingTimes;
  status: LectureStatus;
  cover: CoverSpec | null;
  /** ISO date the lecture went live; null for drafts. */
  published_at: string | null;
  /** Published within the last NEW_FOR_DAYS days. */
  isNew: boolean;
}
