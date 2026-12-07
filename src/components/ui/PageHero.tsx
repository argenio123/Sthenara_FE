import Image from "next/image";
import type { ReactNode } from "react";
import { cabinImage, cabinImageDetails } from "@/content/cabins";
import { conceptImages, towableConcepts, type ImageKey } from "@/content/images";

/**
 * Page heroes (7 Dec 2026, owner: "follow the design layout of each hero landing page based on BaseCamp and the top
 * 20 combined"). BaseCamp gives every page a hero one screen tall and varies the layout by page, so each part of the
 * site opens differently; the leading cabin sites open on one large photo, put the facts guests compare first (drive
 * time, price, size) right under the headline, and keep the photo honest about what it is. Variants:
 * - "home": the home page's own hero (components/home/Hero.tsx): full-bleed photo, the words on the left over a dark
 *   fade from the left, centred top to bottom on a desktop and at the bottom on a phone (cabin type pages, owner 7 Dec).
 * - "full": full-bleed photo, headline bottom-left (BaseCamp default; the cabin sites' first screen).
 * - "split": headline on Basalt on the left, photo on the right with a Mango rule; photo first on a phone.
 * - "editorial": oversized headline on Basalt, intro on the left and the photo as a framed inset with a caption.
 * - "band": oversized headline on Basalt, intro on the right, and the photo as a wide band along the bottom.
 * - "stat": full-bleed photo with the headline, and a solid strip of key facts along the bottom (camp-page facts).
 * - "compact": a shorter banner (about 60% of the screen) for utility pages, headline and intro side by side.
 * Sthenara's own type and colours: Basalt, Mango for the accent rules and figures, the serif for headlines and
 * Cormorant for figures. Every photo is a concept image and says so. The header is sticky above (57px phone, 65px
 * desktop), so a one-screen hero is the screen minus the header.
 */
export type HeroVariant = "home" | "full" | "split" | "editorial" | "band" | "stat" | "compact";
export type HeroPhoto = { src: string; alt: string; caption: string };

/** A hero photo by id: a cabin photo ("gable-03"), a numbered towable concept ("18") or a concept image key. */
export function heroPhoto(id: string): HeroPhoto {
  if (/^\d{2}$/.test(id)) {
    const c = towableConcepts.find((t) => t.id === id);
    if (c) return { src: c.src, alt: c.alt, caption: c.caption.charAt(0).toLowerCase() + c.caption.slice(1) };
  }
  const detail = cabinImageDetails[id];
  if (detail) return { src: cabinImage(id), alt: detail.alt, caption: `a cabin ${detail.caption}` };
  const key = conceptImages[id as ImageKey];
  if (key) return { src: key.src, alt: key.alt, caption: "a cabin on wheels" };
  throw new Error(`No hero photo "${id}"`);
}

type Props = {
  variant?: HeroVariant;
  id?: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  photo: HeroPhoto;
  /** CSS object-position, so phones crop around the cabin. */
  position?: string;
  /** Buttons or short lines under the intro. */
  children?: ReactNode;
  /** "stat" only: a strip along the bottom (none of the pages uses one since 7 Dec 2026). */
  strip?: ReactNode;
};

const screen = "min-h-[calc(100svh-57px)] md:min-h-[calc(100svh-65px)]";
const shell = "mx-auto w-full max-w-6xl px-4 sm:px-6";
/** Line height is set inline: the base h1 rule in globals.css (unlayered) would override a class. */
const h1Size = "text-5xl sm:text-6xl lg:text-7xl";

function Caption({ text, className = "" }: { text: string; className?: string }) {
  return <span className={`rounded bg-basalt/80 px-2 py-1 text-xs text-shell/90 ${className}`}>Concept image: {text}</span>;
}

function Copy({ id, eyebrow, title, intro, children, wide = false }: Pick<Props, "id" | "eyebrow" | "title" | "intro" | "children"> & { wide?: boolean }) {
  return (
    <>
      {eyebrow && (
        <p className="fade-up label-caps flex items-center gap-3 text-mango">
          <span aria-hidden="true" className="h-0.5 w-7 bg-mango" />
          {eyebrow}
        </p>
      )}
      <h1 id={id} className={`fade-up mt-4 ${wide ? "max-w-5xl" : "max-w-4xl"} ${h1Size}`} style={{ animationDelay: "80ms", lineHeight: 1.05 }}>
        {title}
      </h1>
      {intro && (
        <div className="fade-up mt-6 max-w-2xl text-lg text-shell/85 sm:text-xl" style={{ animationDelay: "160ms" }}>
          {intro}
        </div>
      )}
      {children && (
        <div className="fade-up mt-8" style={{ animationDelay: "240ms" }}>
          {children}
        </div>
      )}
    </>
  );
}

/** The photo filling its box, settling with a slow zoom on load. */
function Fill({ photo, position, sizes }: { photo: HeroPhoto; position?: string; sizes: string }) {
  return (
    <div className="slow-zoom absolute inset-0">
      <Image src={photo.src} alt={photo.alt} fill preload sizes={sizes} className="object-cover" style={position ? { objectPosition: position } : undefined} />
    </div>
  );
}

export function PageHero({ variant = "full", id = "page-title", eyebrow, title, intro, photo, position, children, strip }: Props) {
  const copy = { id, eyebrow, title, intro, children };

  if (variant === "home") {
    return (
      <section aria-labelledby={id} className="relative isolate overflow-hidden bg-basalt text-shell">
        <div className="absolute inset-0 -z-10">
          <Fill photo={photo} position={position} sizes="100vw" />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-t from-basalt via-basalt/70 to-basalt/0 md:bg-linear-to-r md:from-basalt/90 md:via-basalt/65 md:to-basalt/0"
        />
        <Caption text={photo.caption} className="absolute right-3 top-3" />
        <div className={`${shell} flex flex-col justify-end pb-12 pt-40 md:justify-center md:pb-16 ${screen}`}>
          <div className="flex max-w-xl flex-col items-start">
            {eyebrow && <p className="fade-up label-caps text-mango">{eyebrow}</p>}
            <h1 id={id} className="fade-up mt-4 text-4xl sm:text-5xl md:text-6xl" style={{ animationDelay: "80ms" }}>
              {title}
            </h1>
            {intro && (
              <div className="fade-up mt-4 text-lg" style={{ animationDelay: "160ms" }}>
                {intro}
              </div>
            )}
            {children && (
              <div className="fade-up mt-6" style={{ animationDelay: "240ms" }}>
                {children}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (variant === "split") {
    return (
      <section aria-labelledby={id} className={`grid bg-basalt text-shell md:grid-cols-2 ${screen}`}>
        <div className="relative min-h-[46svh] overflow-hidden border-b-4 border-mango md:order-2 md:min-h-0 md:border-b-0">
          <Fill photo={photo} position={position} sizes="(min-width: 768px) 50vw, 100vw" />
          <span aria-hidden="true" className="absolute bottom-0 left-0 top-24 z-10 hidden w-1 bg-mango md:block" />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-basalt/50 to-transparent to-30%" />
          <Caption text={photo.caption} className="absolute bottom-3 right-3 z-10" />
        </div>
        <div className="flex flex-col justify-end px-4 py-12 sm:px-6 md:py-20 md:pr-12 md:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]">
          <Copy {...copy} />
        </div>
      </section>
    );
  }

  if (variant === "editorial" || variant === "band") {
    const band = variant === "band";
    return (
      <section aria-labelledby={id} className={`flex flex-col bg-basalt text-shell ${screen}`}>
        <div className={`${shell} flex flex-1 flex-col justify-end pt-16 ${band ? "pb-10" : "pb-14"}`}>
          {eyebrow && (
            <p className="fade-up label-caps flex items-center gap-3 text-mango">
              <span aria-hidden="true" className="h-0.5 w-7 bg-mango" />
              {eyebrow}
            </p>
          )}
          <h1
            id={id}
            className="fade-up mt-4 max-w-5xl text-6xl sm:text-7xl lg:text-8xl"
            style={{ animationDelay: "80ms", lineHeight: 0.98 }}
          >
            {title}
          </h1>
          <div className={`mt-10 grid items-end gap-10 ${band ? "md:grid-cols-[1.3fr_0.7fr]" : "md:grid-cols-[0.85fr_1.15fr]"}`}>
            <div className={`fade-up min-w-0 ${band ? "md:col-start-2" : ""}`} style={{ animationDelay: "160ms" }}>
              {intro && <div className="text-lg text-shell/85 sm:text-xl">{intro}</div>}
              {children && <div className="mt-8">{children}</div>}
            </div>
            {!band && (
              <figure className="fade-up m-0 min-w-0" style={{ animationDelay: "240ms" }}>
                <div className="relative h-[clamp(14rem,36svh,26rem)] overflow-hidden rounded-xl ring-1 ring-shell/15">
                  <Fill photo={photo} position={position} sizes="(min-width: 1152px) 640px, (min-width: 768px) 56vw, 100vw" />
                </div>
                <figcaption className="label-caps mt-3 flex items-center gap-3 text-shell/70">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-mango" />
                  Concept image: {photo.caption}
                </figcaption>
              </figure>
            )}
          </div>
        </div>
        {band && (
          <figure className="relative m-0 h-[clamp(14rem,36svh,26rem)] overflow-hidden border-t-4 border-mango">
            <Fill photo={photo} position={position} sizes="100vw" />
            <figcaption className="absolute bottom-3 left-3 z-10">
              <Caption text={photo.caption} />
            </figcaption>
          </figure>
        )}
      </section>
    );
  }

  // "full", "stat" and "compact": the photo behind the copy.
  const compact = variant === "compact";
  return (
    <section
      aria-labelledby={id}
      className={`relative isolate flex flex-col overflow-hidden bg-basalt text-shell ${
        compact ? "min-h-[clamp(26rem,62svh,40rem)] border-b-4 border-mango" : screen
      }`}
    >
      <div className="absolute inset-0 -z-10">
        <Fill photo={photo} position={position} sizes="100vw" />
      </div>
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 ${
          compact
            ? "bg-[linear-gradient(180deg,rgba(28,43,48,0.55),rgba(28,43,48,0)_32%),linear-gradient(0deg,rgba(28,43,48,0.9),rgba(28,43,48,0.3)_72%)]"
            : "bg-[linear-gradient(180deg,rgba(28,43,48,0.45),transparent_26%),linear-gradient(0deg,rgba(28,43,48,0.88),rgba(28,43,48,0.12)_70%)]"
        }`}
      />
      <Caption text={photo.caption} className="absolute right-3 top-3" />
      <div className={`${shell} flex flex-1 flex-col justify-end pt-28 ${variant === "stat" ? "pb-10" : "pb-14 sm:pb-16"}`}>
        {compact ? (
          <div className="grid items-end gap-6 md:grid-cols-[1.25fr_0.75fr] md:gap-12">
            <div>
              {eyebrow && (
                <p className="fade-up label-caps flex items-center gap-3 text-mango">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-mango" />
                  {eyebrow}
                </p>
              )}
              <h1 id={id} className="fade-up mt-4 text-5xl sm:text-6xl" style={{ animationDelay: "80ms", lineHeight: 1.05 }}>
                {title}
              </h1>
            </div>
            <div className="fade-up text-lg text-shell/85" style={{ animationDelay: "160ms" }}>
              {intro}
              {children && <div className="mt-6">{children}</div>}
            </div>
          </div>
        ) : (
          <Copy {...copy} wide />
        )}
      </div>
      {variant === "stat" && strip && <div className="fade-up border-t-[3px] border-mango bg-basalt" style={{ animationDelay: "320ms" }}>{strip}</div>}
    </section>
  );
}

/** A light outline button for the dark heroes (the Lagoon "Book" button stays the only filled one). */
export const heroButton =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-shell/60 px-5 py-2 font-semibold text-shell transition-colors hover:bg-shell/10";
