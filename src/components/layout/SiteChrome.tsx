"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Routes that take over the whole screen (the swipe feed) render without the site header, footer and tab bar. */
export const IMMERSIVE_PREFIXES = ["/feed"];

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  if (IMMERSIVE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;
  return <>{children}</>;
}
