import Image from "next/image";
import type { Metadata } from "next";
import { capitalize, formatPeso } from "@/lib/format";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getLocation, locationPages, site, type Location } from "@/content/site";
import { towableConcepts } from "@/content/images";
import { isKnown, isPending, isSample, shownValue } from "@/content/types";
import { FactStrip, SpecTable } from "@/components/ui/Facts";
import { locationDescription } from "@/lib/pageMeta";
import { Section } from "@/components/ui/Section";
import { Reviews } from "@/components/reviews/Reviews";
import { Pager } from "@/components/ui/Pager";
import { locationNav } from "@/lib/cabinNav";
import { JsonLd } from "@/components/ui/JsonLd";
import { locationJsonLd } from "@/lib/structuredData";
import { MapSlot, PhotoSlot } from "@/components/ui/Slots";
import { FactText, SampleTag, ToConfirm, showSampleMarks } from "@/components/ui/ToConfirm";
import { BottomBookBar } from "@/components/layout/BottomBookBar";
import { areaMaps } from "@/components/locations/areaMaps";
import { areaBySlug, areaImage } from "@/content/areas";
import { SiteBar } from "@/components/locations/SiteBar";
import { SiteName } from "@/components/locations/SiteName";
import { AreaMap } from "@/components/locations/AreaMap";

type Props = { params: Promise<{ site: string }> };

/** cacheComponents is on: this must return at least one slug (site.locations always holds one). */
/** Only sites and planned areas in src/content/site.ts exist; any other slug is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return locationPages.map((l) => ({ site: l.slug }));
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
  if (!location) return { title: "Location" };
  // Its own description (lib/pageMeta.ts); the share image is opengraph-image.tsx beside this page.
  const description = locationDescription(location);
  if (isKnown(location.name)) return { title: location.name.value, description };
  return { title: pageTitle(location), description };
}

export default async function LocationPage({ params }: Props) {
  const { site: slug } = await params;
  const location = getLocation(slug);
  if (!location) notFound();

  const nearby = shownValue(location.nearby);
  const planned = location.status === "planned";
  const liveArea = areaBySlug(location.slug);
  const concept = location.photo ? towableConcepts.find((c) => c.id === location.photo) : undefined;

  return (
    <div>
      <JsonLd data={locationJsonLd(location)} />
      <SiteBar location={location} planned={planned} />

      {/* Header elements fade up in turn on load; the photo settles with a slow zoom (globals.css, 3 Dec 2026). */}
      <header className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12">
        <p className="fade-up label-caps text-terrace">
          <FactText fact={location.area} />
        </p>
        <h1 className="fade-up mt-2 text-4xl sm:text-5xl" style={{ animationDelay: "80ms" }}>
          <SiteName location={location} chipClassName="text-base" />
        </h1>
        {planned ? (
          <div className="fade-up mt-4 flex max-w-3xl flex-col gap-2 rounded-lg border border-mango/60 bg-white p-4 sm:flex-row sm:items-center sm:justify-between" style={{ animationDelay: "120ms" }}>
            <p>
              <span className="mr-2 inline-block rounded-full border border-slate/50 px-2.5 py-0.5 text-xs font-semibold text-slate">
                Planned area, not open yet
              </span>
              You can ask about this area now. Dates open once the site is ready; the details below are our plan for it
              and may change.
            </p>
            <Link href="/locations" className="shrink-0 font-semibold text-lagoon underline-offset-4 hover:underline">
              See the open site
            </Link>
          </div>
        ) : (
          <p className="mt-3 text-slate">
            <FactText fact={location.seasonDates} />
          </p>
        )}
        <div className="fade-up mt-6" style={{ animationDelay: "160ms" }}>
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
          {location.photo ? (
            <figure className="zoom-img slow-zoom relative m-0 aspect-video max-h-[85svh] w-full overflow-hidden rounded-lg bg-tide">
              <Image
                src={areaImage(location.photo)}
                alt={concept?.alt ?? ""}
                fill
                preload
                sizes="(min-width: 1152px) 1104px, 100vw"
                className="object-cover"
              />
              <figcaption className="absolute bottom-2 left-2 right-2 w-fit rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
                Concept image: {concept ? concept.caption.charAt(0).toLowerCase() + concept.caption.slice(1) : "a cabin on a trailer"}
              </figcaption>
            </figure>
          ) : (
            <PhotoSlot
              label="a cabin on a highland ridge"
              image="hero"
              className="slow-zoom"
              sizes="(min-width: 1152px) 1104px, 100vw"
            />
          )}
        </div>
        <p className="mt-6 max-w-2xl text-lg">
          <FactText fact={location.sentence} />
        </p>
      </header>

      <div id="map" className="scroll-mt-36">
        {liveArea ? (
          <>
            {/* Large map (3 Dec 2026): nearly edge to edge and most of the screen tall, like the cabin galleries. */}
            <Section
              title="Where it is"
              intro={
                <p>
                  <span className="label-caps mr-2 text-terrace">Approximate area</span>
                  <FactText fact={location.mapArea} />
                </p>
              }
            />
            <div className="-mt-6 px-2 pb-12 sm:-mt-8 sm:px-6 sm:pb-16" data-reveal>
              <figure className="mx-auto m-0 max-w-[1600px]">
                <div className="h-[28rem] sm:h-[36rem] lg:h-[min(78svh,52rem)]">
                  <AreaMap
                    areas={[liveArea]}
                    mode="site"
                    label={`Map of the approximate area of ${liveArea.name}. The exact spot is not shown.`}
                  />
                </div>
                <figcaption className="mt-3 text-sm text-slate">
                  Approximate area. <FactText fact={site.policies.exactLocation} />
                  <span className="mt-1 block">
                    To zoom: Ctrl + scroll (⌘ + scroll on a Mac), double-click, or the + and − buttons. With the
                    keyboard, select the map and press + or −; the arrow keys move it.
                  </span>
                </figcaption>
              </figure>
            </div>
          </>
        ) : (
          <Section title="Where it is">
            <div className="max-w-4xl">
              <MapSlot area={location.mapArea} id="map-area" map={areaMaps[location.slug]} />
            </div>
          </Section>
        )}
      </div>

      <Section
        tone="tide"
        title="Getting there"
        intro={
          <p>
            The drive from {planned ? "the nearest main city" : "Manila"}, the last stretch of road, the pick-up from the
            drop-off, and the last turn.
          </p>
        }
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


      <Reviews scope={{ site: location.slug }} />

      {/* Previous and next location, in the order of /locations (owner, 4 Dec 2026: in place of "The cabin"). */}
      <div className="bg-tide">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16" data-reveal>
          <Pager {...locationNav(location.slug)} label="Previous and next locations" />
        </div>
      </div>

      <BottomBookBar siteName={<SiteName location={location} />} slug={location.slug} fromRate={location.fromRate} planned={planned} />
    </div>
  );
}
