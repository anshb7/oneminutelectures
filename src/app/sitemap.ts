import type { MetadataRoute } from "next";
import { getAllLectures, getAllSeries, getTopics, isIndexable } from "@/lib/content";
import { IS_PREVIEW, SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (IS_PREVIEW) return [];
  const pages = ["", "/explore", "/series", "/topics", "/about"].map((p) => ({ url: `${SITE_URL}${p || "/"}` }));
  const topics = (await getTopics()).map((t) => ({ url: `${SITE_URL}/topics/${t.slug}` }));
  const series = (await getAllSeries()).map((s) => ({ url: `${SITE_URL}/series/${s.slug}` }));
  // Draft lectures are never listed; published ones use their real publication date only.
  const lectures = (await getAllLectures())
    .filter(isIndexable)
    .map((l) => ({
      url: `${SITE_URL}/lectures/${l.slug}`,
      ...(l.published_at ? { lastModified: l.published_at } : {}),
    }));
  return [...pages, ...topics, ...series, ...lectures];
}
