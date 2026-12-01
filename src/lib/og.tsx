import { ImageResponse } from "next/og";
import { MotifArt } from "@/components/ui/CoverMotifs";
import { coverPalette, coverSpec, hashString, type CoverSpec } from "@/lib/covers";
import { SITE_URL } from "@/lib/site";

/** Bare host for the card footer, e.g. "offsyllabus.com". */
const SITE_HOST = (() => {
  try {
    return new URL(SITE_URL).host.replace(/^www\./, "");
  } catch {
    return "offsyllabus.com";
  }
})();

export const OG_SIZE = { width: 1200, height: 630 };

/** Compact share card (Instagram feed/story, 4:5), the Spotify-style format. */
export const CARD_SIZE = { width: 1080, height: 1350 };

/** Typographic social card. No company imagery. */
export function ogCard({
  eyebrow,
  title,
  subtitle,
  bg = "#f6f1e7",
  band = "#1c1b19",
  accent = "#a8361b",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  bg?: string;
  band?: string;
  accent?: string;
}) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: bg, color: "#1c1b19" }}>
        <div style={{ width: 28, height: "100%", background: band, display: "flex" }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "64px 72px" }}>
          <div style={{ display: "flex", fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: accent }}>
            {eyebrow}
          </div>
          <div style={{ display: "flex", marginTop: 32, fontSize: title.length > 60 ? 64 : 76, lineHeight: 1.08, letterSpacing: -1.5, fontFamily: "serif" }}>
            {title}
          </div>
          {subtitle && (
            <div style={{ display: "flex", marginTop: 28, fontSize: 30, lineHeight: 1.35, color: "#45423c" }}>{subtitle}</div>
          )}
          <div style={{ marginTop: "auto", display: "flex", alignItems: "center", fontSize: 28 }}>
            OffSyllabus
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}

const INK = "#1c1b19";
const PAPER = "#f6f1e7";
const PAPER_MUTED = "#c2bbae";

/**
 * Spotify-style case card (1080×1350): the real cover motif up top, a dark panel below with the
 * serif title, the one-minute hook, and the wordmark.
 */
export function caseCard({
  eyebrow,
  title,
  hook,
  slug,
  cover,
}: {
  eyebrow: string;
  title: string;
  hook?: string;
  slug: string;
  cover?: CoverSpec | null;
}) {
  const p = coverPalette(slug, cover);
  const spec = coverSpec(slug, cover);
  const seed = hashString(slug);

  const quote = hook && hook.length > 150 ? `${hook.slice(0, 147).trimEnd()}…` : hook;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: INK }}>
        {/* Cover art block — the motif's native 4:3, so it never stretches. */}
        <div style={{ display: "flex", width: "100%", height: 810, background: p.bg }}>
          <svg width="1080" height="810" viewBox="0 0 400 300">
            {MotifArt({ spec, p, seed })}
          </svg>
        </div>

        {/* Dark panel. */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "56px 64px 52px", color: PAPER }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 5, textTransform: "uppercase", color: p.accent }}>
            {eyebrow}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 24,
              fontFamily: "serif",
              fontSize: title.length > 52 ? 60 : 72,
              lineHeight: 1.05,
              letterSpacing: -1.5,
            }}
          >
            {title}
          </div>
          {quote && (
            <div
              style={{
                display: "flex",
                marginTop: 22,
                fontFamily: "serif",
                fontSize: 30,
                lineHeight: 1.38,
                color: PAPER_MUTED,
              }}
            >
              {quote}
            </div>
          )}
          <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", fontFamily: "serif", fontSize: 36, color: PAPER }}>OffSyllabus</div>
            <div style={{ display: "flex", fontSize: 24, letterSpacing: 2, color: PAPER_MUTED }}>{SITE_HOST}</div>
          </div>
        </div>
      </div>
    ),
    CARD_SIZE,
  );
}
