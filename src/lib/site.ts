export const SITE_NAME = "OffSyllabus";
/** Under the icon on a home screen. */
export const SHORT_NAME = "OffSyllabus";
export const TAGLINE = "Understand the world through real stories.";
export const SUPPORTING = "Start with a minute. Go as deep as your curiosity takes you.";
export const DEFAULT_DESCRIPTION =
  "Big ideas, explained through fascinating case studies. Start with a minute. Go deeper when curiosity strikes.";

/**
 * The site's public origin (canonical URLs, share previews, sitemap). NEXT_PUBLIC_SITE_URL if set;
 * otherwise, on Vercel, the project's production domain (VERCEL_PROJECT_PRODUCTION_URL, provided at build);
 * otherwise localhost. A value that isn't a full http(s) URL stops the build with a clear message.
 */
function resolveSiteUrl(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || (vercel ? `https://${vercel}` : "") || "http://localhost:3000";
  let url: URL | null = null;
  try {
    url = new URL(raw);
  } catch {}
  if (!url || (url.protocol !== "https:" && url.protocol !== "http:")) {
    throw new Error(`NEXT_PUBLIC_SITE_URL must be a full URL such as https://example.com — got "${raw}".`);
  }
  return url.origin; // drops any path or trailing slash
}

export const SITE_URL = resolveSiteUrl();

/**
 * "preview" (default): the whole site is noindex (kept out of search engines).
 * "production": indexing is allowed, but only for lectures whose status is "published".
 */
export const SITE_MODE: "preview" | "production" =
  process.env.NEXT_PUBLIC_SITE_MODE === "production" ? "production" : "preview";

export const IS_PREVIEW = SITE_MODE === "preview";


/**
 * Categories that were renamed. Older lectures still store the old name (in both databases), so the site
 * shows them under the new one; next.config.ts redirects the old topic URLs.
 */
export const CATEGORY_RENAMES: Record<string, string> = {
  "Business & Strategy": "Business",
  "Technology & Strategy": "Technology",
};

export const categoryName = (category: string): string => CATEGORY_RENAMES[category] ?? category;

/** Short, non-factual introductions for topic pages, keyed by the category string used in content. */
export const TOPIC_INTROS: Record<string, string> = {
  Business:
    "How companies decide what to sell, how to price it and where to compete—told through the moments when those choices mattered.",
  Technology:
    "Where engineering and competition meet: why platforms, tools and ecosystems can matter as much as the technology itself.",
  "Economics & Markets":
    "How prices, incentives and markets behave in practice—seen through the cases where the textbook met the real world.",
};

export const DEPTH_LABELS = {
  one: "1 Minute",
  five: "5 Minutes",
} as const;
