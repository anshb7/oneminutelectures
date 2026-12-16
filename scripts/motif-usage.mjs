#!/usr/bin/env node
/**
 * Which cover motifs the published stories use, so a new story can pick an unused one.
 *   node scripts/motif-usage.mjs            (reads the content API at API_URL, default http://localhost:8000)
 * A story's motif is the one in COVERS (src/lib/covers.ts) if it has one there, else the motif stored on it.
 */
import { readFileSync } from "node:fs";

const API_URL = (process.env.API_URL || "http://localhost:8000").replace(/\/$/, "");
const ts = readFileSync(new URL("../src/lib/covers.ts", import.meta.url), "utf8");
const block = (name) => ts.split(`export const ${name}`, 2)[1].split("\n};", 1)[0];

const motifs = [...block("MOTIFS").matchAll(/^ {2}(\w+): "(.*)",$/gm)].map(([, name, desc]) => ({ name, desc }));
const overrides = Object.fromEntries([...block("COVERS").matchAll(/^ {2}"([\w-]+)": \{ motif: "(\w+)"/gm)].map((m) => [m[1], m[2]]));

const res = await fetch(`${API_URL}/lectures?status=published`);
if (!res.ok) throw new Error(`Content API returned ${res.status}`);
const used = new Map(motifs.map((m) => [m.name, []]));
for (const l of await res.json()) {
  const motif = overrides[l.slug] ?? l.cover?.motif ?? "(derived from slug)";
  if (!used.has(motif)) used.set(motif, []);
  used.get(motif).push(l.slug);
}

const free = motifs.filter((m) => used.get(m.name).length === 0 && m.name !== "rings");
console.log(`Unused motifs (${free.length}):`);
for (const m of free) console.log(`  ${m.name.padEnd(10)} ${m.desc}`);
console.log("\nIn use:");
for (const [name, slugs] of used) if (slugs.length) console.log(`  ${name.padEnd(10)} ${slugs.length > 1 ? "REPEATED " : ""}${slugs.join(", ")}`);
