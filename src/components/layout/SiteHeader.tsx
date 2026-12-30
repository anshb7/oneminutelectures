"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Wordmark } from "./Wordmark";

const NAV = [
  { href: "/explore", label: "Explore" },
  { href: "/series", label: "Series" },
  { href: "/topics", label: "Topics" },
  { href: "/about", label: "About" },
];

/**
 * The one site header. With `stage` it lies on a page's colored panel and takes its text color; `data-stage`
 * then hides the plain one from the layout (globals.css), which only pages without a panel show.
 */
export function SiteHeader({ stage = false }: { stage?: boolean }) {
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
    <header
      data-stage={stage || undefined}
      className={cn("inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)]", stage ? "absolute" : "site-header relative border-b border-rule/80")}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="rounded-sm" aria-label="OffSyllabus home">
          <Wordmark />
        </Link>

        <nav aria-label="Primary" className="hidden gap-7 text-[0.9375rem] font-medium md:flex">
          {[...NAV, { href: "/feed", label: "Swipe" }, { href: "/explore?saved=1", label: "Saved" }].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "border-b-2 py-1 transition-opacity",
                isActive(item.href) ? "border-current" : "border-transparent opacity-80 hover:opacity-100",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="-mr-2 flex items-center gap-1 md:hidden">
          <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-full"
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
        <nav id="mobile-nav" aria-label="Primary" className="animate-fade absolute inset-x-0 top-full border-y border-rule bg-paper md:hidden">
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
