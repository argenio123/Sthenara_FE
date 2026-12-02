import type { Metadata } from "next";
import { capitalize, formatPeso } from "@/lib/format";
import { notFound } from "next/navigation";
import { getLocation, site, type Location } from "@/content/site";
import { isKnown, isPending, isSample, shownValue } from "@/content/types";
import { Button } from "@/components/ui/Button";
import { FactStrip, SpecTable } from "@/components/ui/Facts";
import { Section } from "@/components/ui/Section";
import { MapSlot, PhotoSlot } from "@/components/ui/Slots";
import { FactText, SampleTag, ToConfirm, showSampleMarks } from "@/components/ui/ToConfirm";
import { BottomBookBar } from "@/components/layout/BottomBookBar";
import { areaMaps } from "@/components/locations/areaMaps";
import { SiteBar } from "@/components/locations/SiteBar";
import { SiteName } from "@/components/locations/SiteName";

type Props = { params: Promise<{ site: string }> };

/** cacheComponents is on: this must return at least one slug (site.locations always holds one). */
/** Only sites in src/content/site.ts exist; any other slug is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return site.locations.map((l) => ({ site: l.slug }));
}

/**
 * A confirmed name titles the page. Until then the title names the area: "Location: Rizal",
 * with "(sample)" while the area itself is a sample, because a title cannot carry the tag.
 */
function pageTitle(location: Location): string {
  if (isKnown(location.area)) return `Location: ${location.area.value}`;
  if (isSample(location.area)) return showSampleMarks ? `Location: ${location.area.sample} (sample)` : `Location: ${location.area.sample}`;
  return "Location";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site: slug } = await params;
  const location = getLocation(slug);
  if (location && isKnown(location.name)) {
    return {
      title: location.name.value,
      description: `${location.name.value}: the area, how to get there and how to book a Sthenara stay.`,
    };
  }
  return {
    title: location ? pageTitle(location) : "Location",
    description: "A Sthenara site in the Philippines: the area, how to get there, what is nearby and how to book a stay.",
  };
}

export default async function LocationPage({ params }: Props) {
  const { site: slug } = await params;
  const location = getLocation(slug);
  if (!location) notFound();

  const nearby = shownValue(location.nearby);

  return (
    <div>
      <SiteBar location={location} />

      <header className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12">
        <p className="label-caps text-terrace">
          <FactText fact={location.area} />
        </p>
        <h1 className="mt-2 text-4xl sm:text-5xl">
          <SiteName location={location} chipClassName="text-base" />
        </h1>
        <p className="mt-3 text-slate">
          <FactText fact={location.seasonDates} />
        </p>
        <div className="mt-6">
          <FactStrip
            items={[
              { label: "Drive time", fact: location.driveFromManila, format: (v) => capitalize(String(v)) },
              { label: "Price", fact: location.fromRate, format: (v) => `From ${formatPeso(Number(v))} per night for 2` },
              { label: "Cabins", fact: location.cabins },
              { label: "Weather", fact: location.weather },
            ]}
          />
        </div>
        <div className="mt-8">
          <PhotoSlot label="a cabin on a highland ridge" image="hero" sizes="(min-width: 1152px) 1104px, 100vw" />
        </div>
        <p className="mt-6 max-w-2xl text-lg">
          <FactText fact={location.sentence} />
        </p>
      </header>

      <div id="map" className="scroll-mt-36">
        <Section title="Where it is">
          <div className="max-w-3xl">
            <MapSlot area={location.mapArea} id="map-area" map={areaMaps[location.slug]} />
          </div>
        </Section>
      </div>

      <Section
        tone="tide"
        title="Getting there"
        intro={<p>The drive from Manila, the last stretch of road, the pick-up from the drop-off, and the last turn.</p>}
      >
        <div className="max-w-3xl">
          <SpecTable
            caption="Getting there"
            rows={[
              { label: "Drive time", fact: location.driveFromManila, format: (v) => capitalize(String(v)) },
              { label: "Last stretch of road", fact: location.lastMile },
              { label: "Walk from parking", fact: location.parking },
              { label: "Public transport", fact: location.publicTransport },
              { label: "Pick-up", fact: location.pickup },
              { label: "Directions", fact: location.directions },
            ]}
          />
        </div>
      </Section>

      <Section
        title="Nearby"
        intro={
          <p>
            Things to do within 30 minutes of the site, with the drive or walk time.
            {isSample(location.nearby) && <SampleTag decision={location.nearby.decision} />}
          </p>
        }
      >
        <div className="max-w-3xl">
          {nearby ? (
            <ul className="divide-y divide-slate/25 border-y border-slate/25">
              {nearby.map((n) => (
                <li key={n.name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                  <span className="font-semibold">{n.name}</span>
                  <span className="text-slate">{n.time}</span>
                </li>
              ))}
            </ul>
          ) : (
            isPending(location.nearby) && <ToConfirm item={location.nearby} />
          )}
          <h3 className="mt-8 text-2xl">Food</h3>
          <p className="mt-2 text-lg">
            <FactText fact={location.food} />
          </p>
        </div>
      </Section>

      <Section tone="tide" title="This cabin can move">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div className="min-w-0 space-y-3 text-lg">
            <p>
              <FactText fact={site.cabin.towable} />
            </p>
            <p>
              How often cabins move, and how we tell you: <FactText fact={site.policies.moves} />
            </p>
          </div>
          <PhotoSlot
            label="a cabin on its trailer, hitched for the move"
            ratio="3/2"
            image="towable"
            className="min-w-0"
            sizes="(min-width: 1152px) 536px, (min-width: 768px) 50vw, 100vw"
          />
        </div>
      </Section>

      <Section title="The cabin">
        <p className="max-w-2xl text-lg">What is inside, how many it sleeps, and what it does not have.</p>
        <div className="mt-6">
          <Button href="/the-cabin" variant="secondary">
            See the cabin
          </Button>
        </div>
      </Section>

      <BottomBookBar siteName={<SiteName location={location} />} slug={location.slug} fromRate={location.fromRate} />
    </div>
  );
}
