"use client";

import { useTransition } from "react";
import { publishDraft, rejectDraft } from "@/app/admin/actions";

/**
 * Publish puts the draft live; Reject deletes it (after a confirmation).
 * In dev, Publish copies the lecture from the local database to the live site, so it asks first.
 */
export function ReviewButtons({ slug, title, fromDev = false }: { slug: string; title: string; fromDev?: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!fromDev || confirm(`Publish “${title}” to the live site?`)) start(() => publishDraft(slug));
        }}
        className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-medium text-paper transition-colors hover:bg-ink-2 disabled:opacity-50"
      >
        {pending ? "Working…" : fromDev ? "Publish to live site" : "Publish"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm(`Reject and delete “${title}”? This can't be undone.`)) start(() => rejectDraft(slug));
        }}
        className="inline-flex h-10 items-center rounded-full border border-rule px-5 text-sm text-ink-2 transition-colors hover:border-ink-3 hover:text-ink disabled:opacity-50"
      >
        Reject
      </button>
    </div>
  );
}
