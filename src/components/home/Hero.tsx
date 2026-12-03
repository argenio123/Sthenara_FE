import type { CSSProperties } from "react";
import Image from "next/image";
import { conceptImages } from "@/content/images";
import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { FactText } from "@/components/ui/ToConfirm";

/** Stagger for the .fade-up entrance (globals.css). */
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** "Couples and small groups…" -> "couples and small groups…", for a fact read mid-sentence. */
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * First screen (benchmark card "First screen", d=0): one full-width photo, a headline that
 * names the stay, one line with the drive time from Manila, who the stay is for and why
 * Sthenara (decisions 1 and 10, samples), and one Book button. Nothing else above the fold:
 * the section fills the screen under the sticky header (56 px on phone, 64 px on desktop).
 *
 * Layout (3 Dec 2026): full-bleed photo with the words on a dark gradient at the bottom
 * left, as the best-scoring benchmark sites open (benchmark "First screen" refs). The photo
 * settles in with a slow zoom and the words fade up, both off under reduced motion.
 * The picture is a concept image, so it is captioned as one (01-brand-kit §5).
 */
export function Hero() {
  const first = site.locations[0];
  const img = conceptImages.hero;
  return (
    <section aria-labelledby="home-title" className="relative isolate overflow-hidden bg-basalt text-shell">
      <figure className="slow-zoom absolute inset-0 -z-10 m-0">
        <Image src={img.src} alt={img.alt} fill sizes="100vw" preload className="object-cover object-[50%_40%]" />
        <figcaption className="absolute right-3 top-3 rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
          Concept image: the cabin on its site, first light
        </figcaption>
      </figure>
      {/* Gradient keeps the words readable on any part of the photo. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-basalt via-basalt/70 to-basalt/0 md:bg-linear-to-r md:from-basalt/90 md:via-basalt/55 md:to-basalt/0"
      />

      <div className="mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-6xl flex-col justify-end px-4 pb-12 pt-40 sm:px-6 md:min-h-[calc(100svh-4rem)] md:justify-center md:pb-16">
        <div className="flex max-w-xl flex-col items-start gap-4">
          <p className="fade-up label-caps text-mango" style={delay(0)}>
            Cabin stays in the Philippines
          </p>
          <h1
            id="home-title"
            className="fade-up text-4xl sm:text-5xl md:text-6xl"
            style={delay(80)}
          >
            A night in the Sthenara cabin
          </h1>
          <p className="fade-up text-lg" style={delay(160)}>
            Set on a chosen site in the Philippines, <FactText fact={first.driveFromManila} />.
          </p>
          <p className="fade-up text-shell/90" style={delay(240)}>
            For <FactText fact={site.guest.main} format={lowerFirst} />.{" "}
            <span className="font-semibold text-shell">Why Sthenara:</span> <FactText fact={site.guest.difference} />.
          </p>
          <div className="fade-up mt-2" style={delay(320)}>
            <Button href="/book" className="min-w-32 shadow-lg shadow-basalt/40">
              Book
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
