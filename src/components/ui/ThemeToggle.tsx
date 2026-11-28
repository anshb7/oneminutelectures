"use client";

import { Moon, Sun } from "lucide-react";
import { setTheme, useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Switches between light and dark. Icons swap with CSS, so the server render already shows the right one. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={theme ? `Switch to ${next} mode` : "Toggle dark mode"}
      title={theme ? `Switch to ${next} mode` : "Toggle dark mode"}
      className={cn(
        "pressable inline-flex size-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink",
        className,
      )}
    >
      <Moon className="size-[18px] dark:hidden" aria-hidden />
      <Sun className="hidden size-[18px] dark:block" aria-hidden />
    </button>
  );
}
