"use client";

import { useSyncExternalStore } from "react";

const EMPTY: string[] = [];

/**
 * A list of strings kept in this browser's localStorage (no accounts). Every component using it updates
 * together, and so do other open tabs. Reads [] during SSR and the first client render.
 */
export function createLocalList(key: string) {
  let cache: string[] | null = null;
  const listeners = new Set<() => void>();

  function read(): string[] {
    if (cache) return cache;
    try {
      const parsed = JSON.parse(localStorage.getItem(key) ?? "[]");
      cache = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
    } catch {
      cache = [];
    }
    return cache;
  }

  function write(next: string[]) {
    cache = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* storage may be unavailable (private mode); keep in-memory state */
    }
    listeners.forEach((l) => l());
  }

  function subscribe(cb: () => void) {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = null;
        cb();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  }

  function useList(): string[] {
    return useSyncExternalStore(subscribe, read, () => EMPTY);
  }

  return { read, write, useList };
}
