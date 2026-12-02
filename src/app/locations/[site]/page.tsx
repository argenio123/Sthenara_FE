import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocation, site } from "@/content/site";
import { isKnown } from "@/content/types";
import { Button } from "@/components/ui/Button";
import { FactStrip, SpecTable } from "@/components/ui/Facts";
import { Section } from "@/components/ui/Section";
import { MapSlot, PhotoSlot } from "@/components/ui/Slots";
import { FactText } from "@/components/ui/ToConfirm";
import { BottomBookBar } from "@/components/layout/BottomBookBar";
import { SiteBar } from "@/components/locations/SiteBar";
import { SiteName } from "@/components/locations/SiteName";

type Props = { params: Promise<{ site: string }> };

/** cacheComponents is on: this must return at least one slug (site.locations always holds one). */
/** Only sites in src/content/site.ts exist; any other slug is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return site.locations.map((l) => ({ site: l.slug }));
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
    title: "Location",
    description: "A Sthenara site in the Philippines: the area, how to get there and how to book a stay.",
  };
}

export default async function LocationPage({ params }: Props) {
  const { site: slug } = await params;
  const location = getLocation(slug);
  if (!location) notFound();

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
        <div className="mt-6">
          <FactStrip
            items={[
              { label: "Area", fact: location.area },
              { label: "Cabins", fact: location.cabins },
              { label: "From Manila", fact: location.driveFromManila },
              { label: "Weather", fact: location.weather },
            ]}
          />
        </div>
        <div className="mt-8">
          <PhotoSlot label="the cabin on this site" />
        </div>
        <p className="mt-6 max-w-2xl text-lg">
          <FactText fact={location.sentence} />
        </p>
      </header>

      <div id="map" className="scroll-mt-36">
        <Section title="Where it is">
          <div className="max-w-3xl">
            <MapSlot area={location.mapArea} id="map-area" />
          </div>
        </Section>
      </div>

      <Section
        tone="tide"
        title="Getting there"
        intro={<p>The drive from Manila, the last stretch of road, and other ways to arrive.</p>}
      >
        <div className="max-w-3xl">
          <SpecTable
            caption="Getting there"
            rows={[
              { label: "By car from Manila", fact: location.driveFromManila },
              { label: "Last stretch of road", fact: location.lastMile },
              { label: "Walk from parking", fact: location.parking },
              { label: "Public transport", fact: location.publicTransport },
            ]}
          />
        </div>
      </Section>

      <Section title="This cabin can move">
        <div className="max-w-2xl space-y-3 text-lg">
          <p>
            <FactText fact={site.cabin.towable} />
          </p>
          <p>
            How often cabins move, and how you hear about it: <FactText fact={site.policies.moves} />
          </p>
        </div>
      </Section>

      <Section tone="tide" title="The cabin">
        <p className="max-w-2xl text-lg">What is inside, how many it sleeps, and what it does not have.</p>
        <div className="mt-6">
          <Button href="/the-cabin" variant="secondary">
            See the cabin
          </Button>
        </div>
      </Section>

      <BottomBookBar siteName={<SiteName location={location} />} slug={location.slug} />
    </div>
  );
}
