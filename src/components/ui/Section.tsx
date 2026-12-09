import type { ReactNode } from "react";

type Props = {
  id?: string;
  eyebrow?: string;
  title?: string;
  intro?: ReactNode;
  tone?: "shell" | "tide" | "basalt";
  as?: "h1" | "h2";
  /**
   * Full width (owner, 9 Dec 2026: "cover the spaces"): the section runs across the screen with a small margin, up to
   * 1920 px, instead of the page's centre column. For the sections of large photo cards (cabins and sites).
   */
  wide?: boolean;
  children?: ReactNode;
};

const tones = {
  shell: "bg-shell text-basalt",
  tide: "bg-tide text-basalt",
  basalt: "bg-basalt text-shell",
};

export function Section({ id, eyebrow, title, intro, tone = "shell", as = "h2", wide = false, children }: Props) {
  const H = as;
  const opener = as === "h1";
  /** Scroll-reveal attributes; the opening section animates on load instead. */
  const reveal = (delay?: "short" | "medium") =>
    opener ? {} : { "data-reveal": "", ...(delay ? { "data-reveal-delay": delay } : {}) };
  return (
    <section id={id} className={tones[tone]}>
      {/* A page's opening section (h1) fades up on load. In every other section the eyebrow and
          title, the intro and the content each reveal as they scroll into view, from below when
          scrolling down and from above when scrolling back up (SiteReveal, as on the BaseCamp
          site). Card grids inside mark themselves data-reveal="stagger". Without motion, all show. */}
      <div className={`${opener ? "fade-up " : ""}mx-auto ${wide ? "max-w-[120rem] lg:px-10" : "max-w-6xl"} px-4 py-12 sm:px-6 sm:py-16`}>
        {(eyebrow || title) && (
          <div {...reveal()}>
            {eyebrow && <p className={`label-caps mb-2 ${tone === "basalt" ? "text-mango" : "text-terrace"}`}>{eyebrow}</p>}
            {title && <H className={opener ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"}>{title}</H>}
          </div>
        )}
        {intro && (
          <div className="mt-4 max-w-2xl text-lg" {...reveal("short")}>
            {intro}
          </div>
        )}
        {children && (
          <div className={title || intro ? "mt-8" : ""} {...reveal("medium")}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
