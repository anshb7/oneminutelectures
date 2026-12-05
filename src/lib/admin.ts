import "server-only";
import { categoryName } from "./site";
import type { Lecture } from "./types";

/** Server-side calls to the content API's admin routes. The token never reaches the browser. */
const API_URL = (process.env.API_URL || "http://localhost:8000").replace(/\/$/, "");

export interface RunStep {
  step: string;
  input_tokens: number;
  cached_input_tokens: number;
  output_tokens: number;
  reasoning_tokens: number;
  web_searches: number;
  cost_usd: number | null;
}

export interface Run {
  id: number;
  topic: string;
  category: string;
  model: string;
  status: "queued" | "running" | "succeeded" | "failed";
  slug: string | null;
  error: string | null;
  steps: RunStep[];
  cost_usd: number | null;
  created_at: string;
  finished_at: string | null;
}

async function admin(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: "no-store",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.ADMIN_TOKEN}`, ...init?.headers },
  });
  if (!res.ok) throw new Error(`Content API ${res.status}: ${await res.text()}`);
  return res;
}

export async function getRuns(): Promise<Run[]> {
  return (await admin("/admin/runs")).json();
}

/** Which database the API uses. From dev, Publish copies the lecture to the live (production) database. */
export async function getApiEnv(): Promise<{ env: "dev" | "prod"; can_publish_live: boolean }> {
  return (await admin("/admin/env")).json();
}

const renamed = (l: Lecture): Lecture => ({ ...l, category: categoryName(l.category) });

export async function getDrafts(): Promise<Lecture[]> {
  return ((await admin("/admin/drafts")).json() as Promise<Lecture[]>).then((ls) => ls.map(renamed));
}

/** Any lecture, draft or published. Undefined if there is none with this slug. */
export async function getAnyLecture(slug: string): Promise<Lecture | undefined> {
  const res = await fetch(`${API_URL}/admin/lectures/${encodeURIComponent(slug)}`, {
    cache: "no-store",
    headers: { Authorization: `Bearer ${process.env.ADMIN_TOKEN}` },
  });
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`Content API ${res.status}: ${await res.text()}`);
  return renamed(await res.json());
}

export async function publishLecture(slug: string): Promise<void> {
  await admin(`/admin/lectures/${encodeURIComponent(slug)}/publish`, { method: "POST" });
}

export async function rejectLecture(slug: string): Promise<void> {
  await admin(`/admin/lectures/${encodeURIComponent(slug)}`, { method: "DELETE" });
}

export async function startRuns(topics: string[], category: string): Promise<number[]> {
  return (await admin("/admin/runs", { method: "POST", body: JSON.stringify({ topics, category }) })).json();
}
