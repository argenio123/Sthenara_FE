import type { Metadata } from "next";
import { PageHero, heroPhoto } from "@/components/ui/PageHero";
import { capitalize } from "@/lib/format";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getLocation, locationPages, site, type Location } from "@/content/site";
import { isKnown, isPending, isSample, shownValue } from "@/content/types";
import { SpecTable } from "@/components/ui/Facts";
import { locationDescription } from "@/lib/pageMeta";
import { Section } from "@/components/ui/Section";
import { Reviews } from "@/components/reviews/Reviews";
import { Pager } from "@/components/ui/Pager";
import { locationNav } from "@/lib/cabinNav";
import { JsonLd } from "@/components/ui/JsonLd";
import { locationJsonLd } from "@/lib/structuredData";
import { MapSlot } from "@/components/ui/Slots";
import { FactText, SampleTag, ToConfirm, showSampleMarks } from "@/components/ui/ToConfirm";
import { BottomBookBar } from "@/components/layout/BottomBookBar";
import { areaMaps } from "@/components/locations/areaMaps";
import { areaBySlug } from "@/content/areas";
import { SiteBar } from "@/components/locations/SiteBar";
import { CabinMoves } from "@/components/cabin/CabinMoves";
import { SiteName } from "@/components/locations/SiteName";
import { AreaMap } from "@/components/locations/AreaMap";
import { ADayHere } from "@/components/locations/ADayHere";
import { SiteNow } from "@/components/locations/SiteNow";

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

  return (
    <div>
      <JsonLd data={locationJsonLd(location)} />
      <SiteBar location={location} planned={planned} />

      {/* Hero (7 Dec 2026): a full-width photo with the headline; the figures strip along its bottom was removed (owner, 7 Dec). */}
      <PageHero
        variant="full"
        eyebrow={<FactText fact={location.area} />}
        title={<SiteName location={location} chipClassName="text-base" />}
        // The same photo as the site's card on /locations and the home page (owner, 7 Dec 2026); the open site has no
        // photo of its own, so it takes its card's photo (areas.ts) too.
        photo={
          location.photo
            ? heroPhoto(location.photo)
            : liveArea
              ? heroPhoto(liveArea.image)
              : { ...heroPhoto("hero"), caption: "a cabin on a mountain ridge" }
        }
      >
        {planned ? (
          <span className="inline-block rounded-full border border-shell/50 px-3 py-1 text-sm font-semibold text-shell/90">
            Planned area, not open yet
          </span>
        ) : (
          <p className="text-shell/80">
            <FactText fact={location.seasonDates} />
          </p>
        )}
      </PageHero>

      {/* The site in one line, and for a planned area what that means (moved out of the hero, owner 7 Dec 2026). */}
      <section className="bg-shell text-basalt">
        <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16" data-reveal>
          <p className="max-w-3xl text-xl">
            <FactText fact={location.sentence} />
          </p>
          {planned && (
            <div className="mt-6 flex max-w-3xl flex-col gap-2 rounded-lg border border-mango/60 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <p>
                You can ask about this area now. You can book dates once the site is ready. The details below are our plan
                and may change.
              </p>
              <Link href="/locations" className="shrink-0 font-semibold text-lagoon underline-offset-4 hover:underline">
                See the open site
              </Link>
            </div>
          )}
        </div>
      </section>

      <div id="map" className="scroll-mt-36">
        {liveArea ? (
          <>
            {/* Large map (3 Dec 2026): nearly edge to edge and most of the screen tall, like the cabin galleries. */}
            <Section
              title="Where it is"
              intro={
                <p>
                  <span className="label-caps mr-2 text-terrace">General area</span>
                  <FactText fact={location.mapArea} />
                </p>
              }
            />
            <div className="-mt-6 px-2 pb-12 sm:-mt-8 sm:px-6 sm:pb-16" data-reveal>
              <figure className="mx-auto m-0 max-w-[1600px]">
                {/* Live weather, sunrise and sunset on the map (owner, 9 Dec 2026): a panel in its lower left corner on
                    large screens, above the scale; below the map on smaller ones, so it never hides the map. */}
                <div className="relative isolate">
                  <div className="h-[28rem] sm:h-[36rem] lg:h-[min(78svh,52rem)]">
                    <AreaMap
                      areas={[liveArea]}
                      mode="site"
                      label={`Map of the general area of ${liveArea.name}. The exact spot is not shown.`}
                    />
                  </div>
                  <SiteNow
                    lat={liveArea.lat}
                    lng={liveArea.lng}
                    place={liveArea.name}
                    className="mt-3 lg:absolute lg:bottom-10 lg:left-3 lg:z-[1000] lg:mt-0 lg:w-[22rem]"
                  />
                </div>
                <figcaption className="mt-3 text-sm text-slate">
                  General area only. <FactText fact={site.policies.exactLocation} />
                  <span className="mt-1 block">
                    To zoom: Ctrl + scroll (⌘ + scroll on a Mac), double-click, or use the + and − buttons. With a
                    keyboard, go to the map and press + or −. The arrow keys move it.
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
            The drive from {planned ? "the nearest big city" : "Manila"}, the last part of the road, getting picked up at
            the drop-off point, and the last turn.
          </p>
        }
      >
        <div className="max-w-3xl">
          <SpecTable
            caption="Getting there"
            rows={[
              { label: "Drive time", fact: location.driveFromManila, format: (v) => capitalize(String(v)) },
              { label: "Last part of the road", fact: location.lastMile },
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

      {/* A day here (owner, 9 Dec 2026): morning, afternoon and evening at the site, after the places nearby. */}
      <ADayHere location={location} />

      <CabinMoves rows={["This cabin", "can move"]} />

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
