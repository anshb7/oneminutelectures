"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bookmark, GalleryVerticalEnd, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Wordmark } from "./Wordmark";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const NAV = [
  { href: "/explore", label: "Explore" },
  { href: "/topics", label: "Topics" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu on navigation and on Escape.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-rule/80 bg-paper/90 pt-[env(safe-area-inset-top)] backdrop-blur-sm supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="rounded-sm" aria-label="OffSyllabus home">
          <Wordmark />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[0.9375rem] transition-colors",
                isActive(item.href) ? "text-ink" : "text-ink-2 hover:text-ink",
              )}
            >
              <span className={cn(isActive(item.href) && "border-b border-ink pb-0.5")}>{item.label}</span>
            </Link>
          ))}
          <Link
            href="/feed"
            className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-sm text-paper transition-colors hover:bg-ink-2"
          >
            <GalleryVerticalEnd className="size-3.5" aria-hidden />
            Swipe
          </Link>
          <Link
            href="/explore?saved=1"
            className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-rule px-3.5 py-1.5 text-sm text-ink-2 transition-colors hover:border-ink-3 hover:text-ink"
          >
            <Bookmark className="size-3.5" aria-hidden />
            Saved
          </Link>
          <ThemeToggle className="ml-1" />
        </nav>

        <div className="-mr-2 flex items-center gap-1 md:hidden">
          <ThemeToggle className="size-10" />
          <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-full text-ink"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Primary" className="animate-fade border-t border-rule bg-paper md:hidden">
          <ul className="mx-auto max-w-6xl px-5 py-3">
            {[{ href: "/feed", label: "Swipe stories" }, ...NAV].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="block border-b border-rule/60 py-3.5 font-serif text-2xl text-ink last:border-0"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
