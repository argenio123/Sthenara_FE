import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { HeroSlides } from "./HeroSlides";

/** Stagger for the .fade-up entrance (globals.css). */
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** "Couples and small groups…" -> "couples and small groups…", for a fact read mid-sentence. */
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * First screen (benchmark card "First screen", d=0): one full-width photo, a headline that
 * names the stay, one line with the drive time from Manila, who the stay is for and why
 * Sthenara (decisions 1 and 10, samples). Book is the header's button: the hero's own Book was removed as
 * redundant (owner, 4 Dec 2026). Nothing else above the fold:
 * the section fills the screen under the sticky header (56 px on phone, 64 px on desktop).
 *
 * Layout (3 Dec 2026): full-bleed photo with the words on a dark gradient at the bottom
 * left, as the best-scoring benchmark sites open (benchmark "First screen" refs). The photo
 * settles in with a slow zoom and the words fade up, both off under reduced motion.
 * The picture is a concept image, so it is captioned as one (01-brand-kit §5).
 *
 * Photo (owner, 4 Dec 2026): the Panorama on a ridge above the clouds at sunset
 * (public/images/concept/cabins/panorama-cloud-ridge.webp, the owner's chosen hero image).
 * The words sit on the left over a dark fade (owner, 4 Dec, after trying them on the right).
 * Since 7 Dec 2026 it is the first of five photos that cross-fade (HeroSlides). Since 9 Dec it stays pinned while
 * the statement slides up over it (HeroCurtain).
 */
export function Hero() {
  const first = site.locations[0];
  return (
    // Pinned under the header (56 px phone, 64 px desktop) so the statement slides up over it (HeroCurtain, 9 Dec 2026).
    <section
      aria-labelledby="home-title"
      data-curtain-hero
      className="sticky top-14 isolate z-0 overflow-hidden bg-basalt text-shell md:top-16"
    >
      {/* Five photos cross-fading, the owner's Panorama first (HeroSlides, 7 Dec 2026). */}
      <HeroSlides />
      {/* Gradient keeps the words readable on any part of the photo. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-basalt via-basalt/70 to-basalt/0 md:bg-linear-to-r md:from-basalt/90 md:via-basalt/65 md:to-basalt/0"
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
          {/* One long sentence (owner, 7 Dec 2026): where, for whom, and why Sthenara, from the site facts. */}
          <p className="fade-up text-lg" style={delay(160)}>
            On a hand-picked site in the Philippines, <FactText fact={first.driveFromManila} />, for{" "}
            <FactText fact={site.guest.main} format={lowerFirst} />: <FactText fact={site.guest.difference} format={lowerFirst} />.
          </p>
        </div>
      </div>
    </section>
  );
}
