export const SITE_NAME = "OffSyllabus";
/** Under the icon on a home screen. */
export const SHORT_NAME = "OffSyllabus";
export const TAGLINE = "Learn something odd today";
export const SUPPORTING = "Odd true stories, about a minute each.";
export const DEFAULT_DESCRIPTION =
  "True stories about the odd reasons things work the way they do. Each one takes about a minute to read.";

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
    "Why shops, airlines and brands do the strange things they do, and how it makes them money.",
  Technology:
    "Phones, chips, cameras and apps: how they took off, and how some of the biggest names lost.",
  "Economics & Markets":
    "Burgers that measure money, a $1,000 app that did nothing, and a country that ran without banks.",
  "Science & Culture":
    "Music, bodies, habits and the things people do without knowing why.",
};

export const DEPTH_LABELS = {
  one: "1 Minute",
  five: "5 Minutes",
} as const;
