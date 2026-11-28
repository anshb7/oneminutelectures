import "server-only";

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

export async function startRuns(topics: string[], category: string): Promise<number[]> {
  return (await admin("/admin/runs", { method: "POST", body: JSON.stringify({ topics, category }) })).json();
}
