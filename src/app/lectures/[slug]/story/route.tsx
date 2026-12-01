import { getLecture } from "@/lib/content";
import { caseCard } from "@/lib/og";

/** Compact 1080x1350 share card for a case — Spotify-style, with the real cover motif. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lecture = await getLecture(slug);
  if (!lecture) {
    return caseCard({ eyebrow: "OffSyllabus", title: "Story not found", slug: "not-found" });
  }
  return caseCard({
    eyebrow: `${lecture.category} · Case study`,
    title: lecture.title,
    hook: lecture.one_minute.hook,
    slug: lecture.slug,
    cover: lecture.cover,
  });
}
