"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Bookmark, Compass, GalleryVerticalEnd, House } from "lucide-react";
import { useBookmarks } from "@/lib/bookmarks";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Home", Icon: House },
  { href: "/feed", label: "Swipe", Icon: GalleryVerticalEnd },
  { href: "/explore", label: "Explore", Icon: Compass },
  { href: "/explore?saved=1", label: "Saved", Icon: Bookmark },
] as const;

function Tabs() {
  const pathname = usePathname();
  const saved = useSearchParams().get("saved") === "1";
  const count = useBookmarks().length;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/explore?saved=1") return pathname === "/explore" && saved;
    if (href === "/explore") return pathname === "/explore" && !saved;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <ul className="mx-auto grid h-16 max-w-md grid-cols-4">
      {TABS.map(({ href, label, Icon }) => {
        const active = isActive(href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "pressable flex h-full flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors",
                active ? "text-ink" : "text-ink-3",
              )}
            >
              <span className="relative">
                <Icon className={cn("size-[22px]", active && href !== "/feed" && "fill-ink/10")} strokeWidth={active ? 2.1 : 1.7} aria-hidden />
                {href === "/explore?saved=1" && count > 0 && (
                  <span className="absolute -right-2 -top-1 min-w-4 rounded-full bg-accent px-1 text-center text-[0.625rem] leading-4 text-paper tabular-nums">
                    {count}
                  </span>
                )}
              </span>
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** App-style bottom navigation on phones. Desktop keeps the header nav. */
export function MobileTabBar() {
  return (
    <>
      {/* Reserves space so the footer isn't hidden behind the bar. */}
      <div aria-hidden className="h-[calc(4rem+env(safe-area-inset-bottom))] md:hidden" />
      <nav
        aria-label="App"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-rule/80 bg-paper/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md supports-[backdrop-filter]:bg-paper/80 md:hidden"
      >
        <Suspense fallback={<div className="h-16" />}>
          <Tabs />
        </Suspense>
      </nav>
    </>
  );
}
