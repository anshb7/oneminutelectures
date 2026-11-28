import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeading({
  id,
  eyebrow,
  title,
  action,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
      <div>
        <p className="eyebrow text-ink-3">{eyebrow}</p>
        <h2 id={id} className="display mt-3 text-4xl sm:text-[2.75rem]">
          {title}
        </h2>
      </div>
      {action && (
        <Link href={action.href} className="group inline-flex items-center gap-1.5 text-[0.9375rem] text-ink-2 hover:text-ink">
          {action.label}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}
