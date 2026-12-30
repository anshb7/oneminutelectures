import { coverPalette, type CoverSpec } from "@/lib/covers";
import { cn } from "@/lib/utils";
import { StoryObject } from "./StoryObject";

/** A story's object on a square of its color, for lists where the title stands beside it. */
export function StoryTile({ slug, cover, className }: { slug: string; cover?: CoverSpec | null; className?: string }) {
  return (
    <span className={cn("grid size-20 shrink-0 place-items-center rounded-lg", className)} style={{ background: coverPalette(slug, cover).bg }}>
      <StoryObject slug={slug} small className="w-[70%]" />
    </span>
  );
}
