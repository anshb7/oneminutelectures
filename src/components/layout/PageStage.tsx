import type { ReactNode } from "react";
import { panelStyle, type Palette } from "@/lib/covers";
import { SiteHeader } from "./SiteHeader";

/** The colored panel every section page opens with: the site header, a big title and one line about it. */
export function PageStage({ palette, title, intro, above, children }: {
  palette: Palette;
  title: string;
  intro?: string;
  /** Small line over the title, e.g. a link back to the section. */
  above?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="relative" style={panelStyle(palette)}>
      <SiteHeader stage />
      <header className="mx-auto max-w-6xl animate-rise px-5 pb-14 pt-32 sm:px-8 md:pb-20 md:pt-40">
        {above && <div className="mb-4 font-medium opacity-80">{above}</div>}
        <h1 className="display max-w-4xl text-[clamp(2.75rem,6.5vw,5.5rem)]">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed opacity-90 md:text-xl">{intro}</p>}
        {children}
      </header>
    </div>
  );
}
