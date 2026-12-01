import { getLecture } from "@/lib/content";
import { ogCard, OG_SIZE } from "@/lib/og";
import { coverPalette } from "@/components/ui/LectureCover";

export const alt = "OffSyllabus story";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lecture = await getLecture(slug);
  if (!lecture) return ogCard({ eyebrow: "OffSyllabus", title: "Story not found" });
  const p = coverPalette(lecture.slug, lecture.cover);
  return ogCard({
    eyebrow: `${lecture.category} · ${lecture.company}`,
    title: lecture.title,
    subtitle: lecture.subtitle,
    band: p.bg,
  });
}
