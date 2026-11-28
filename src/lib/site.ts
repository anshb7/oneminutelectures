export const SITE_NAME = "OneMinuteLectures";
export const TAGLINE = "Understand the world through real stories.";
export const SUPPORTING = "Start with a minute. Go as deep as your curiosity takes you.";
export const DEFAULT_DESCRIPTION =
  "Big ideas, explained through fascinating case studies. Start with a minute. Go deeper when curiosity strikes.";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/**
 * "preview" (default): the whole site is noindex (kept out of search engines).
 * "production": indexing is allowed, but only for lectures whose status is "published".
 */
export const SITE_MODE: "preview" | "production" =
  process.env.NEXT_PUBLIC_SITE_MODE === "production" ? "production" : "preview";

export const IS_PREVIEW = SITE_MODE === "preview";

/** Editorial choice for the homepage feature slot. Falls back to the first lecture if missing. */
export const FEATURED_SLUG = "costco-hot-dog-pricing";

/** Short, non-factual introductions for topic pages, keyed by the category string used in content. */
export const TOPIC_INTROS: Record<string, string> = {
  "Business & Strategy":
    "How companies decide what to sell, how to price it and where to compete—told through the moments when those choices mattered.",
  "Technology & Strategy":
    "Where engineering and competition meet: why platforms, tools and ecosystems can matter as much as the technology itself.",
  "Economics & Markets":
    "How prices, incentives and markets behave in practice—seen through the cases where the textbook met the real world.",
};

export const DEPTH_LABELS = {
  one: "1 Minute",
  five: "5 Minutes",
  deep: "Deep Dive",
} as const;
