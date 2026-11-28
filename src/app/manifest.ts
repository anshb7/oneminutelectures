import type { MetadataRoute } from "next";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/site";

/** Installable app: opens straight into the swipe feed, in its own window, with the paper theme. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: SITE_NAME,
    short_name: "OneMinute",
    description: DEFAULT_DESCRIPTION,
    start_url: "/feed?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f6f1e7",
    theme_color: "#f6f1e7",
    categories: ["education", "books", "business"],
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Swipe stories", url: "/feed", icons: [{ src: "/icons/192.png", sizes: "192x192" }] },
      { name: "Explore", url: "/explore", icons: [{ src: "/icons/192.png", sizes: "192x192" }] },
      { name: "Saved stories", url: "/explore?saved=1", icons: [{ src: "/icons/192.png", sizes: "192x192" }] },
    ],
  };
}
