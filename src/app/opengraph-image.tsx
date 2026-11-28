import { ogCard, OG_SIZE } from "@/lib/og";
import { DEFAULT_DESCRIPTION, SITE_NAME, TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME} — ${TAGLINE}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ eyebrow: "Case studies, one minute at a time", title: TAGLINE, subtitle: DEFAULT_DESCRIPTION });
}
