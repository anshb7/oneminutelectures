import type { Metadata } from "next";
import Link from "next/link";
import { getApiEnv, getDrafts, getRuns, type Run } from "@/lib/admin";
import { getTopics } from "@/lib/content";
import { TOPIC_INTROS } from "@/lib/site";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ReviewButtons } from "@/components/admin/ReviewButtons";
import { LectureCover } from "@/components/ui/LectureCover";
import { cn } from "@/lib/utils";
import { generateLectures } from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const usd = (n: number | null) => (n === null ? "—" : `$${n < 1 ? n.toFixed(4) : n.toFixed(2)}`);
const num = (n: number) => n.toLocaleString("en-US");
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

const STATUS_STYLE: Record<Run["status"], string> = {
  queued: "bg-paper-3 text-ink-2",
  running: "bg-accent-soft text-accent",
  succeeded: "bg-[#dfe8d8] text-[#35552a] dark:bg-[#24331f] dark:text-[#a9c99a]",
  failed: "bg-[#f3d9d4] text-[#8a2a1a] dark:bg-[#3d1f1a] dark:text-[#eba293]",
};

function sum(runs: Run[], pick: (r: Run) => number) {
  return runs.reduce((total, r) => total + pick(r), 0);
}

export default async function AdminPage() {
  const [runs, topics, drafts, api] = await Promise.all([getRuns(), getTopics(), getDrafts(), getApiEnv()]);
  const fromDev = api.env === "dev";
  const draftSlugs = new Set(drafts.map((d) => d.slug));
  // Categories the site has an introduction for, plus any already used by a lecture.
  const categories = [...new Set([...Object.keys(TOPIC_INTROS), ...topics.map((t) => t.name)])];
  const priced = runs.filter((r) => r.cost_usd !== null);
  const succeeded = runs.filter((r) => r.status === "succeeded");
  const totalCost = sum(priced, (r) => r.cost_usd!);
  const pricedSucceeded = succeeded.filter((r) => r.cost_usd !== null);
  const active = runs.some((r) => r.status === "queued" || r.status === "running");
  const tokens = (r: Run, key: "input_tokens" | "output_tokens") => r.steps.reduce((t, s) => t + s[key], 0);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-8 md:pt-16">
      <AutoRefresh active={active} />
      <p className="eyebrow text-accent">Admin</p>
      <h1 className="display mt-3 text-5xl">Generation &amp; costs</h1>
      <p className="mt-3 text-sm text-ink-3">
        {fromDev
          ? "Dev database (local). New lectures show on this local site as drafts; Publish sends them to the live site."
          : "Production database. New lectures stay hidden until you publish them."}
      </p>

      {/* Review queue: generated lectures wait here until published */}
      <section aria-labelledby="review-heading" className="mt-10">
        <h2 id="review-heading" className="font-serif text-2xl">
          Waiting for review <span className="text-ink-3">({drafts.length})</span>
        </h2>
        {drafts.length === 0 ? (
          <p className="mt-3 text-ink-2">Nothing to review. New lectures land here as drafts and go live only when you publish them.</p>
        ) : (
          <ul className="mt-5 divide-y divide-rule border-y border-rule">
            {drafts.map((d) => (
              <li key={d.slug} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
                <LectureCover slug={d.slug} cover={d.cover} className="aspect-[4/3] w-28 shrink-0 rounded-[4px]" />
                <div className="min-w-0 flex-1">
                  <p className="eyebrow text-ink-3">{d.category} · {d.company}</p>
                  <Link href={`/admin/review/${d.slug}`} className="mt-1 block font-serif text-xl text-ink hover:text-accent">
                    {d.title}
                  </Link>
                  <p className="mt-1 text-sm text-ink-3">
                    {d.sources.length} sources
                    {d.editorial_notes.length > 0 && ` · ${d.editorial_notes.length} notes to check`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Link href={`/admin/review/${d.slug}`} className="link-underline text-sm">
                    Read
                  </Link>
                  <ReviewButtons slug={d.slug} title={d.title} fromDev={fromDev && api.can_publish_live} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Totals */}
      <dl className="mt-10 grid gap-px overflow-hidden rounded-[8px] border border-rule bg-rule sm:grid-cols-4">
        {[
          ["Total spent", usd(totalCost)],
          ["Runs", `${runs.length} (${succeeded.length} ok, ${runs.filter((r) => r.status === "failed").length} failed)`],
          ["Average per lecture", pricedSucceeded.length ? usd(sum(pricedSucceeded, (r) => r.cost_usd!) / pricedSucceeded.length) : "—"],
          ["Tokens (in / out)", `${num(sum(runs, (r) => tokens(r, "input_tokens")))} / ${num(sum(runs, (r) => tokens(r, "output_tokens")))}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-paper p-5">
            <dt className="text-sm text-ink-3">{label}</dt>
            <dd className="mt-1 font-serif text-2xl">{value}</dd>
          </div>
        ))}
      </dl>
      {priced.length < runs.length && (
        <p className="mt-3 text-sm text-ink-3">
          {runs.length - priced.length} run(s) used a model with no price set in content-gen/src/omlgen/pricing.py, so
          they are not included in the totals.
        </p>
      )}

      {/* Generate */}
      <section aria-labelledby="generate-heading" className="mt-14 rounded-[8px] border border-rule bg-paper-2/50 p-6 sm:p-8">
        <h2 id="generate-heading" className="font-serif text-2xl">Generate lectures</h2>
        <p className="mt-1 text-sm text-ink-3">
          One topic per line. Runs go one at a time in the background; this page updates while they run. Each
          finished lecture waits above as a draft until you publish it.
        </p>
        <form action={generateLectures} className="mt-6 grid gap-5">
          <label className="grid gap-2">
            <span className="text-sm font-medium">Topics</span>
            <textarea
              name="topics"
              required
              rows={4}
              placeholder={"Why Southwest flew only one aircraft type\nHow Lego came back from near-bankruptcy"}
              className="rounded-[6px] border border-rule bg-paper p-3 font-serif text-lg focus:border-ink-3 focus:outline-none"
            />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-medium">Category</span>
              <select
                name="category"
                className="h-11 rounded-[6px] border border-rule bg-paper px-3 focus:border-ink-3 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium">
                Or a new category <span className="font-normal text-ink-3">(optional, overrides the list)</span>
              </span>
              <input
                name="new_category"
                placeholder="e.g. Science & Society"
                className="h-11 rounded-[6px] border border-rule bg-paper px-3 focus:border-ink-3 focus:outline-none"
              />
            </label>
          </div>
          <div>
            <SubmitButton />
          </div>
        </form>
      </section>

      {/* Runs */}
      <section aria-labelledby="runs-heading" className="mt-14">
        <h2 id="runs-heading" className="font-serif text-2xl">Runs</h2>
        {runs.length === 0 ? (
          <p className="mt-4 text-ink-2">No runs yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-rule text-ink-3">
                <tr>
                  <th className="py-3 pr-4 font-medium">Started</th>
                  <th className="py-3 pr-4 font-medium">Topic</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 pr-4 text-right font-medium">Tokens in / out</th>
                  <th className="py-3 pr-4 text-right font-medium">Searches</th>
                  <th className="py-3 text-right font-medium">Cost</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id} className="border-b border-rule/70 align-top">
                    <td className="whitespace-nowrap py-3 pr-4 text-ink-3">{when(r.created_at)}</td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-ink">{r.topic}</p>
                      <p className="text-ink-3">
                        {r.category} · {r.model}
                        {r.slug && (
                          <>
                            {" · "}
                            {draftSlugs.has(r.slug) ? (
                              <Link href={`/admin/review/${r.slug}`} className="link-underline">
                                review draft
                              </Link>
                            ) : (
                              <Link href={`/lectures/${r.slug}`} className="link-underline">
                                view lecture
                              </Link>
                            )}
                          </>
                        )}
                      </p>
                      {r.error && <p className="mt-1 text-[#8a2a1a] dark:text-[#eba293]">{r.error}</p>}
                      {r.steps.length > 0 && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-ink-3">Cost by step</summary>
                          <table className="mt-2 w-full text-xs">
                            <tbody>
                              {r.steps.map((s, i) => (
                                <tr key={i} className="text-ink-2">
                                  <td className="py-0.5 pr-3">{s.step}</td>
                                  <td className="py-0.5 pr-3 text-right tabular-nums">
                                    {num(s.input_tokens)} in{s.cached_input_tokens > 0 && ` (${num(s.cached_input_tokens)} cached)`}
                                  </td>
                                  <td className="py-0.5 pr-3 text-right tabular-nums">
                                    {num(s.output_tokens)} out ({num(s.reasoning_tokens)} reasoning)
                                  </td>
                                  <td className="py-0.5 pr-3 text-right tabular-nums">{s.web_searches || ""}</td>
                                  <td className="py-0.5 text-right tabular-nums">{usd(s.cost_usd)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </details>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", STATUS_STYLE[r.status])}>
                        {r.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 text-right tabular-nums">
                      {num(tokens(r, "input_tokens"))} / {num(tokens(r, "output_tokens"))}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums">{sum([r], (x) => x.steps.reduce((t, s) => t + s.web_searches, 0))}</td>
                    <td className="py-3 text-right font-medium tabular-nums">{usd(r.cost_usd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
