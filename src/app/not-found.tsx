import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-28 text-center sm:px-8">
      <p className="eyebrow text-accent">404</p>
      <h1 className="display mt-4 text-5xl">This one isn’t on any syllabus.</h1>
      <p className="mt-5 text-lg text-ink-2">The page you were after doesn’t exist, or has moved.</p>
      <Link href="/explore" className="mt-8 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[0.9375rem] font-medium text-paper hover:bg-ink-2">
        Browse all stories
      </Link>
    </div>
  );
}
