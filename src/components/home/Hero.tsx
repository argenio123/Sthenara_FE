import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { PhotoSlot } from "@/components/ui/Slots";
import { FactText } from "@/components/ui/ToConfirm";

/** "Couples and small groups…" -> "couples and small groups…", for a fact read mid-sentence. */
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * First screen (benchmark card "First screen", d=0): one photo, a headline that
 * names the stay, one line with the drive time from Manila, who the stay is for and
 * why Sthenara (decisions 1 and 10, samples), and one Book button.
 * Nothing else above the fold: the section fills the screen under the sticky header
 * (56 px on phone, 64 px on desktop).
 */
export function Hero() {
  const first = site.locations[0];
  return (
    <section
      aria-labelledby="home-title"
      className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-10 pt-4 sm:px-6 md:grid md:min-h-[calc(100svh-4rem)] md:grid-cols-2 md:items-center md:gap-10 md:py-12"
    >
      {/* Place first: the photo leads on phone (4:3, so photo, headline and Book fit one
          screen), and sits right on desktop. */}
      <div className="md:order-last">
        <PhotoSlot
          label="the cabin on its site, first light"
          ratio="4/3"
          image="hero"
          sizes="(min-width: 1152px) 552px, (min-width: 768px) 50vw, 100vw"
          preload
        />
      </div>
      <div className="flex flex-col items-start gap-4">
        <h1 id="home-title" className="text-4xl sm:text-5xl md:text-6xl">
          A night in the Sthenara cabin
        </h1>
        <p className="max-w-md text-lg">
          Set on a chosen site in the Philippines, <FactText fact={first.driveFromManila} />.
        </p>
        <p className="max-w-md">
          For <FactText fact={site.guest.main} format={lowerFirst} />.{" "}
          <span className="font-semibold">Why Sthenara:</span> <FactText fact={site.guest.difference} />.
        </p>
        <Button href="/book">Book</Button>
      </div>
    </section>
  );
}
