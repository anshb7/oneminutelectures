"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";
import posthog from "posthog-js";

type Status = "idle" | "preparing" | "copied" | "error";

const track = (method: string) => {
  if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
    posthog.capture("lecture_shared", { method });
  }
};

/**
 * One smart Share: on devices that can share files, hand over the lecture's story image (the
 * Spotify-style card) so it can go straight to Instagram/WhatsApp Stories. Otherwise share the
 * link via the native sheet, and failing that copy the URL.
 */
export function ShareButton({ title, text, slug }: { title: string; text?: string; slug?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const flash = (s: Status) => {
    setStatus(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2400);
  };

  /** Fetch the story card as a shareable File, or null if it can't be shared here. */
  const storyFile = async (): Promise<File | null> => {
    if (!slug || typeof navigator.canShare !== "function") return null;
    try {
      const res = await fetch(`${window.location.origin}/lectures/${slug}/story`);
      if (!res.ok) return null;
      const blob = await res.blob();
      const file = new File([blob], `${slug}.png`, { type: blob.type || "image/png" });
      return navigator.canShare({ files: [file] }) ? file : null;
    } catch {
      return null;
    }
  };

  const share = async () => {
    const url = window.location.href;

    // Preferred path: share the story image where the platform supports it.
    setStatus("preparing");
    const file = await storyFile();
    if (file) {
      try {
        await navigator.share({ files: [file], title, text, url });
        track("file");
        setStatus("idle");
        return;
      } catch (err) {
        if ((err as DOMException)?.name === "AbortError") {
          setStatus("idle");
          return; // user closed the sheet
        }
        // Otherwise fall through to sharing the link.
      }
    }

    // Link via the native sheet.
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        track("native");
        setStatus("idle");
        return;
      } catch (err) {
        if ((err as DOMException)?.name === "AbortError") {
          setStatus("idle");
          return;
        }
      }
    }

    // Last resort: copy the link.
    try {
      await navigator.clipboard.writeText(url);
      track("clipboard");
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
        disabled={status === "preparing"}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rule px-3.5 text-sm text-ink-2 transition-colors hover:border-ink-3 hover:text-ink disabled:opacity-70"
      >
        {status === "copied" ? <Check className="size-4 text-accent" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
        <span>{status === "copied" ? "Link copied" : status === "preparing" ? "Preparing…" : "Share"}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {status === "copied" ? "Link copied to clipboard" : status === "error" ? "Could not copy the link" : ""}
      </span>
      {status === "error" && (
        <span className="absolute left-0 top-full mt-2 whitespace-nowrap rounded-md bg-ink px-2.5 py-1.5 text-xs text-paper">
          Couldn’t copy—use the address bar.
        </span>
      )}
    </span>
  );
}
