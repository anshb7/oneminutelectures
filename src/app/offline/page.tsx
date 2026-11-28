import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";

export const metadata: Metadata = { title: "Offline", robots: { index: false, follow: false } };

/** Served by the service worker when a page isn't cached and there's no connection. */
export default function OfflinePage() {
  return (
    <section className="mx-auto max-w-xl px-5 py-24 text-center sm:px-8">
      <WifiOff className="mx-auto size-8 text-ink-3" aria-hidden />
      <h1 className="display mt-6 text-4xl">You’re offline.</h1>
      <p className="mt-4 leading-relaxed text-ink-2">
        Stories you’ve already opened are still readable. Everything else will be back when you reconnect.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-paper">
          Home
        </Link>
        <Link href="/explore?saved=1" className="inline-flex h-11 items-center rounded-full border border-rule px-5 text-sm text-ink-2">
          Saved stories
        </Link>
      </div>
    </section>
  );
}
