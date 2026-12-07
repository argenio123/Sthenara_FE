import Image from "next/image";
import Link from "next/link";
import { cabinImage, cabinImageDetails } from "@/content/cabins";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { cormorant } from "@/lib/displayType";

/**
 * "The cabin can move" band (7 Dec 2026), shared by /the-cabin and every location page (owner: "for those webpages
 * that have this, fix this and follow this design layout"): BaseCamp's founding-members layout over a photo of a cabin
 * being towed, with what a cabin on wheels means for a stay on the right. `rows` is the two-line headline.
 */
const MOVE_PHOTO = "loft-02";

/** What a cabin on wheels means for a stay (owner, 7 Dec: describe it, not a process). */
const moveMeans = [
  { label: "Follows the season", text: "A cabin can go where the weather is best at that time of year." },
  { label: "Opens new places", text: "A cabin can open a new site, so there are more places to stay." },
  { label: "Light on the land", text: "It stands on its own wheels and levelling jacks." },
];

export function CabinMoves({ rows = ["The cabin", "can move"] }: { rows?: [string, string] }) {
  return (
    <section aria-labelledby="cabin-moves-title" className="relative isolate overflow-hidden bg-basalt text-shell">
      <figure className="absolute inset-0 -z-10 m-0">
        <Image src={cabinImage(MOVE_PHOTO)} alt={cabinImageDetails[MOVE_PHOTO].alt} fill sizes="100vw" className="object-cover object-[45%_55%]" />
        <figcaption className="absolute bottom-3 right-3 z-10 rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
          Concept image: the Loft {cabinImageDetails[MOVE_PHOTO].caption}
        </figcaption>
      </figure>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-basalt/92 via-basalt/82 to-basalt/82" />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-[1.15fr_0.85fr] md:gap-16 md:py-28">
        <div data-reveal>
          <p className="label-caps text-mango" style={{ letterSpacing: "0.2em" }}>
            Built on wheels
          </p>
          <h2
            id="cabin-moves-title"
            className="mt-5 uppercase text-mango"
            style={{ ...cormorant, fontWeight: 700, fontSize: "clamp(3rem, 8vw, 6.5rem)", lineHeight: 0.92, letterSpacing: "0.02em" }}
          >
            <span className="block">{rows[0]}</span>
            <span className="block">{rows[1]}</span>
          </h2>
          <p className="mt-7 max-w-xl text-lg text-mango/90 sm:text-xl">
            <FactText fact={site.cabin.towable} />
          </p>
        </div>

        <div data-reveal data-reveal-delay="short">
          <p className="text-lg text-shell/90">
            Each cabin rests lightly on the land, on its own trailer. When the season changes, it can move to a new
            site.
          </p>
          <dl className="mt-6 divide-y divide-shell/15 border-y border-shell/15">
            {moveMeans.map((m) => (
              <div key={m.label} className="py-4">
                <dt className="font-bold uppercase tracking-[0.12em] text-mango">{m.label}</dt>
                <dd className="m-0 mt-1 text-shell/90">{m.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-sm text-shell/75">
            <FactText fact={site.policies.moves} />
          </p>
          <Link
            href="/locations"
            className="mt-8 inline-flex min-h-14 items-center rounded-full bg-mango px-9 text-sm font-bold uppercase tracking-[0.14em] text-basalt transition-transform duration-300 hover:-translate-y-0.5"
          >
            See locations
          </Link>
        </div>
      </div>
    </section>
  );
}
