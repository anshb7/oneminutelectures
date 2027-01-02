"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";
import posthog from "posthog-js";

type Status = "idle" | "copied" | "error";

/** Native share sheet when available; otherwise copy the current URL (including ?depth=). */
export function ShareButton({ title, text }: { title: string; text?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const flash = (s: Status) => {
    setStatus(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2400);
  };

  const share = async () => {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
          posthog.capture("lecture_shared", { method: "native" });
        }
        return;
      } catch (err) {
        if ((err as DOMException)?.name === "AbortError") return; // user closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
        posthog.capture("lecture_shared", { method: "clipboard" });
      }
      flash("copied");
    } catch {
      flash("error");
    }
  };

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={share}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rule px-3.5 text-sm text-ink-2 transition-colors hover:border-ink-3 hover:text-ink"
      >
        {status === "copied" ? <Check className="size-4 text-accent" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
        <span>{status === "copied" ? "Link copied" : "Share"}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {status === "copied" ? "Link copied to clipboard" : status === "error" ? "Could not copy the link" : ""}
      </span>
      {status === "error" && (
        <span className="absolute left-0 top-full mt-2 whitespace-nowrap rounded-md bg-ink px-2.5 py-1.5 text-xs text-paper">
          Couldn’t copy. Use the address bar.
        </span>
      )}
    </span>
  );
}
