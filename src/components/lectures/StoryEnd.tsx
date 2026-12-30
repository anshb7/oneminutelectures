import { ShareButton } from "@/components/ui/ShareButton";

/** The end of the one-minute story: one line and the share button. */
export function StoryEnd({ title, text }: { title: string; text: string }) {
  return (
    <div className="px-5 pb-10 text-center">
      <p className="mb-5 font-serif text-2xl leading-tight text-ink sm:text-[1.75rem]">Now it’s yours to tell at dinner.</p>
      <ShareButton title={title} text={text} />
    </div>
  );
}
