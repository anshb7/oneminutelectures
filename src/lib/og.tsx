import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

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
            <div style={{ width: 22, height: 22, borderRadius: 11, border: "3px solid #1c1b19", marginRight: 14, display: "flex" }} />
            OneMinuteLectures
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
