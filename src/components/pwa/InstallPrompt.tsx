"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import posthog from "posthog-js";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISSED = "oml:install-dismissed:v1";
const VISITS = "oml:visits:v1";

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/**
 * A small, dismissible card on phones offering to add the app to the home screen.
 * Android/Chrome gets a real install button; iOS Safari (which has no install API) gets the two-tap instructions.
 * Shown from the second visit on, never again once dismissed or installed.
 */
export function InstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [mode, setMode] = useState<"hidden" | "android" | "ios">("hidden");

  useEffect(() => {
    if (isStandalone()) return;
    let dismissed = false;
    let visits = 0;
    try {
      dismissed = localStorage.getItem(DISMISSED) === "1";
      // Count sessions, not page views: the first page of each tab session adds one.
      visits = Number(localStorage.getItem(VISITS) ?? 0);
      if (!sessionStorage.getItem(VISITS)) {
        visits += 1;
        localStorage.setItem(VISITS, String(visits));
        sessionStorage.setItem(VISITS, "1");
      }
    } catch {
      return;
    }
    if (dismissed || visits < 2) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as BeforeInstallPromptEvent);
      setMode("android");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    const ua = navigator.userAgent;
    const isIOS = /iphone|ipad|ipod/i.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
    const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
    const t = isIOS && isSafari ? setTimeout(() => setMode("ios"), 4000) : undefined;

    const onInstalled = () => setMode("hidden");
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      clearTimeout(t);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    setMode("hidden");
    try {
      localStorage.setItem(DISMISSED, "1");
    } catch {}
  };

  if (mode === "hidden") return null;

  return (
    <div
      role="dialog"
      aria-label="Install OffSyllabus"
      className="animate-rise fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-3 rounded-2xl border border-rule bg-paper p-3 pl-4 shadow-[0_10px_30px_-12px_rgb(28_27_25/0.35)] md:hidden"
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">Get the app</p>
        {mode === "android" ? (
          <p className="text-xs leading-snug text-ink-3">Swipe stories full-screen, even offline.</p>
        ) : (
          <p className="text-xs leading-snug text-ink-3">
            Tap <Share className="inline size-3.5 -translate-y-px" aria-label="Share" /> then “Add to Home Screen”.
          </p>
        )}
      </div>
      {mode === "android" && event && (
        <button
          type="button"
          onClick={async () => {
            await event.prompt();
            const { outcome } = await event.userChoice;
            if (outcome === "accepted") {
              if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
                posthog.capture("pwa_install_completed");
              }
              setMode("hidden");
            } else dismiss();
          }}
          className="pressable inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-medium text-paper"
        >
          <Download className="size-4" aria-hidden /> Install
        </button>
      )}
      <button
        type="button"
        onClick={dismiss}
        aria-label="Not now"
        className="pressable inline-flex size-9 items-center justify-center rounded-full text-ink-3"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
