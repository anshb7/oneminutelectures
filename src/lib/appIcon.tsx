import { ImageResponse } from "next/og";

/**
 * The clock-tick mark from the wordmark, drawn as a PNG for home screens.
 * `inset` shrinks the glyph so maskable icons keep it inside the safe zone.
 */
export function appIconResponse(size: number, inset = 0.16) {
  const glyph = Math.round(size * (1 - inset * 2));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#f6f1e7" }}>
        <svg width={glyph} height={glyph} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10.25" fill="none" stroke="#1c1b19" strokeWidth="1.5" />
          <path d="M12 12 V3.5 A8.5 8.5 0 0 1 19.36 7.75 Z" fill="#a8361b" />
          <circle cx="12" cy="12" r="1.4" fill="#1c1b19" />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
