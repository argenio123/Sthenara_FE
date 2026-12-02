import type { Metadata } from "next";
import { site } from "@/content/site";
import { pending, type Fact } from "@/content/types";
import { Section } from "@/components/ui/Section";
import { LocationCard } from "@/components/ui/LocationCard";
import { MapSlot } from "@/components/ui/Slots";
import { CityFilter } from "@/components/locations/CityFilter";
import { areaMaps } from "@/components/locations/areaMaps";

export const metadata: Metadata = {
  title: "Locations",
  description:
    "Sthenara sites in the Philippines, each with its drive time from Manila, the approximate area and how to get there.",
};

/** With one site, the overview map is that site's area; with more, the combined view waits on decision 8. */
const overviewArea: Fact<string> =
  site.locations.length === 1 ? site.locations[0].mapArea : pending("approximate areas of all sites on one map", 8);
/** With one site, its approximate-area drawing; a combined map is drawn when a second site opens. */
const overviewMap = site.locations.length === 1 ? areaMaps[site.locations[0].slug] : undefined;

export default function LocationsPage() {
  return (
    <>
      <Section
        as="h1"
        eyebrow="Locations"
        title="Where you can stay"
        intro={
          <p>
            Each stay is a night in a Sthenara cabin, set on a chosen site in the Philippines. Every site lists its
            drive time from Manila first, so you can plan the trip.
          </p>
        }
      >
        <CityFilter />
        <h2 className="mt-10 text-2xl sm:text-3xl">Sites from Manila</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {site.locations.map((l) => (
            <li key={l.slug} className="grid">
              <LocationCard location={l} />
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="tide" title="On the map">
        <div className="max-w-3xl">
          <MapSlot area={overviewArea} map={overviewMap} />
        </div>
      </Section>
    </>
  );
}
