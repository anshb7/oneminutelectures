import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // `next dev` also serves on this machine's network address (e.g. http://127.0.2.2:3000).
  // Next 16 blocks dev resources for non-localhost origins, which stops the page from hydrating
  // (depth tabs, Decision Room, bookmarks all go dead). Dev-only; no effect on production builds.
  allowedDevOrigins: ["127.0.2.2", "127.0.0.1", "*.local", "192.168.*.*", "10.*.*.*", "*.ngrok-free.app", "*.ngrok-free.dev"],
  async redirects() {
    // Topics renamed in December 2026 ("Business & Strategy" -> "Business", "Technology & Strategy" -> "Technology").
    return [
      { source: "/topics/business-strategy", destination: "/topics/business", permanent: true },
      { source: "/topics/technology-strategy", destination: "/topics/technology", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Browsers must always fetch the latest worker, or readers get stuck on an old version.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default nextConfig;
