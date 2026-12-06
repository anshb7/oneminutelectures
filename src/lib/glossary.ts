import type { GlossaryTerm } from "./types";

export type Segment = string | { text: string; entry: GlossaryTerm };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Returns a function that splits text into plain strings and glossary matches. Only the first use of each term
 * is marked, across every call to the same annotator, so make one per reading depth and call it in reading order.
 * Matching ignores case and only matches whole words; longer terms win ("gross margin" before "margin").
 */
export function makeAnnotator(glossary: GlossaryTerm[] | undefined): (text: string) => Segment[] {
  const entries = (glossary ?? []).filter((g) => g.term.trim());
  if (entries.length === 0) return (text) => [text];

  const byKey = new Map(entries.map((g) => [g.term.trim().toLowerCase(), g]));
  const pattern = [...byKey.keys()].sort((a, b) => b.length - a.length).map(escape).join("|");
  const re = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${pattern})(?![\\p{L}\\p{N}_])`, "giu");
  const seen = new Set<string>();

  return (text) => {
    const out: Segment[] = [];
    let last = 0;
    for (const m of text.matchAll(re)) {
      const key = m[0].toLowerCase();
      const entry = byKey.get(key);
      if (!entry || seen.has(key)) continue;
      seen.add(key);
      if (m.index > last) out.push(text.slice(last, m.index));
      out.push({ text: m[0], entry });
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  };
}
