"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** While runs are queued or running, reload the page data every few seconds. */
export function AutoRefresh({ active }: { active: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(id);
  }, [active, router]);
  return null;
}
