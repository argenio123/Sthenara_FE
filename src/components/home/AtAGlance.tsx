import Image from "next/image";
import { site } from "@/content/site";
import { isKnown, shownValue } from "@/content/types";
import { formatPeso } from "@/lib/format";
import { areaImage, areas } from "@/content/areas";
import { bookableCabins, cabinTypes } from "@/content/cabins";
import { cormorant } from "@/lib/displayType";

/** Concept image behind the section: one no other home-page card shows (grassland at sunset, 1600×900). */
const BACKDROP = "13";

/**
 * Sthenara at a glance (4 Dec 2026, re-laid out the same day in the format of the BaseCamp site's "Train & recover"
 * section, owner's request): the photo full width at its own shape, fading into Basalt; a small label, a large
 * headline and a short paragraph; then the key figures two to a row, each under a thin rule, with a large figure,
 * a capitals label and one detail line. Sthenara's own type and colours: Cormorant Garamond (the logo's typeface)
 * for the headline and figures, in Mango; Figtree for labels and text. Sits just above "How a stay works".
 * Counts and prices come from the site, area and cabin data (samples for now); the senior and PWD line is the law.
 */
export function AtAGlance() {
  const open = areas.filter((a) => a.status === "open");
  const first = open[0];
  const firstName = shownValue(site.locations[0].name) ?? first?.name;
  // Only cabins at an open site (task 51, 10 Dec 2026): a cheaper cabin at a planned area is not bookable yet.
  const bookable = bookableCabins(open.map((a) => a.slug));
  const fromRate = Math.min(...(bookable.length > 0 ? bookable : cabinTypes).map((c) => c.rate));
  const smallest = [...cabinTypes].sort((a, b) => a.areaSqm - b.areaSqm)[0];
  const largest = [...cabinTypes].sort((a, b) => b.areaSqm - a.areaSqm)[0];

  const stats = [
    {
      figure: String(areas.length),
      label: "Sites across the Philippines",
      detail: `${open.length} open, ${areas.length - open.length} planned, across Luzon, the Visayas and Mindanao`,
    },
    {
      figure: String(cabinTypes.length),
      label: "Cabins on wheels",
      detail: `From the ${smallest.name} (${smallest.areaSqm} m²) to the ${largest.name} (${largest.areaSqm} m²), each brought in by truck`,
    },
    {
      figure: String(open.length),
      label: firstName ? `Open now · ${firstName}` : "Open now",
      detail: first ? `About ${first.drive} from ${first.from}` : "More sites coming",
    },
    {
      figure: formatPeso(fromRate),
      label: "From, per night for 2",
      detail: isKnown(site.policies.seniorPwd)
        ? "Senior citizens and persons with disability get 20% off their share"
        : "Before any discount",
    },
  ];

  return (
    <section aria-labelledby="at-a-glance-title" className="relative isolate overflow-hidden bg-basalt text-shell">
      {/* Full width at the photo's own shape (not cropped), fading into the section below it. */}
      <Image
        src={areaImage(BACKDROP)}
        alt=""
        width={1600}
        height={900}
        sizes="100vw"
        className="absolute left-0 top-0 -z-20 h-auto w-full"
        style={{ maskImage: "linear-gradient(180deg, #000 70%, transparent 100%)", WebkitMaskImage: "linear-gradient(180deg, #000 70%, transparent 100%)" }}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-basalt/80 via-basalt/85 to-basalt/95" />
      <span className="absolute right-3 top-3 rounded bg-basalt/80 px-2 py-0.5 text-xs text-shell/90">Concept image</span>

      <div className="mx-auto grid max-w-6xl gap-14 px-4 py-20 sm:px-6 md:py-28">
        <div className="max-w-3xl" data-reveal>
          <p className="label-caps text-mango">Sthenara at a glance</p>
          <h2
            id="at-a-glance-title"
            className="mt-4 uppercase text-mango"
            style={{ ...cormorant, fontSize: "clamp(2.25rem, 5.4vw, 4.25rem)", lineHeight: 1.05, letterSpacing: "0.04em", textWrap: "balance" }}
          >
            A cabin on wheels, set where the view is.
          </h2>
          <p className="mt-6 max-w-2xl text-lg text-shell/85 sm:text-xl">
            Each Sthenara cabin is a wooden cabin on a road trailer. A truck brings it to a quiet site picked for its
            view. It sits lightly on the land, and when the season changes, it can move somewhere new.
          </p>
        </div>

        <dl className="grid gap-x-16 gap-y-12 sm:grid-cols-2" data-reveal="stagger">
          {stats.map((s) => (
            <div key={s.label} className="flex min-w-0 flex-col gap-2 border-t border-shell/30 pt-6">
              {/* Label first in the markup (valid dt/dd order); shown under the figure with CSS order. */}
              <dt className="label-caps order-2 text-mango">{s.label}</dt>
              <dd className="order-1 m-0 leading-none text-mango" style={{ ...cormorant, fontSize: "clamp(2.75rem, 5vw, 4.75rem)" }}>
                {s.figure}
              </dd>
              <dd className="order-3 m-0 text-shell/75">{s.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
