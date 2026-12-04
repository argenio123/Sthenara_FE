import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { cabinNav } from "@/lib/cabinNav";
import { Pager } from "@/components/ui/Pager";
import { notFound } from "next/navigation";
import { areas } from "@/content/areas";
import { cabinImage, cabinImageDetails, cabinTypes, getCabinType, towImages } from "@/content/cabins";
import { towableConcepts } from "@/content/images";
import { formatPeso } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { cabinDescription } from "@/lib/pageMeta";
import { Section } from "@/components/ui/Section";
import { Reviews } from "@/components/reviews/Reviews";
import { JsonLd } from "@/components/ui/JsonLd";
import { cabinJsonLd } from "@/lib/structuredData";
import { PhotoGallery } from "@/components/cabin/PhotoGallery";
import { CabinTypeCard } from "@/components/cabin/CabinTypeCard";
import { FloorPlan } from "@/components/cabin/FloorPlan";

type Props = { params: Promise<{ type: string }> };

/** Only the types in src/content/cabins.ts exist; any other slug is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return cabinTypes.map((c) => ({ type: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  const c = getCabinType(type);
  if (!c) return { title: "Cabin" };
  return {
    title: `${c.name} cabin`,
    // Its own description (lib/pageMeta.ts); the share image is opengraph-image.tsx beside this page.
    description: cabinDescription(c),
  };
}

const captionFor = (id: string) => {
  if (cabinImageDetails[id]) return cabinImageDetails[id].caption;
  const c = towableConcepts.find((t) => t.id === id);
  return c ? c.caption.charAt(0).toLowerCase() + c.caption.slice(1) : "a cabin on a trailer";
};
const altFor = (id: string) => cabinImageDetails[id]?.alt ?? towableConcepts.find((t) => t.id === id)?.alt ?? "";

/**
 * One cabin type (3 Dec 2026), as the top benchmark sites give each unit type its own page: name and the facts
 * guests compare (sleeps, size, beds, price), a large gallery, what is inside, how it travels on its wheels,
 * where it stands, and the other types. Every value is a sample (src/content/cabins.ts, decision 4).
 */
export default async function CabinTypePage({ params }: Props) {
  const { type } = await params;
  const cabin = getCabinType(type);
  if (!cabin) notFound();

  const others = cabinTypes.filter((c) => c.slug !== cabin.slug);
  const sites = cabin.sites.map((slug) => areas.find((a) => a.slug === slug)).filter((a) => a !== undefined);
  const towId = cabin.slug === "loft" ? towImages[1] : towImages[0];

  const inside = [
    { label: "Sleeps", value: cabin.sleeps },
    { label: "Beds", value: cabin.beds },
    { label: "Floor area", value: `${cabin.areaSqm} m²` },
    { label: "Bathroom", value: cabin.bathroom },
    { label: "Kitchen", value: cabin.kitchen },
    { label: "Cooling", value: cabin.cooling },
  ];

  const wheels = [
    { label: "Trailer", value: `${cabin.lengthM.toFixed(1)} m long, ${cabin.widthM.toFixed(2).replace(/0$/, "")} m wide` },
    { label: "Axles", value: `${cabin.axles} axles, with brakes on every wheel` },
    { label: "Weight when empty", value: `About ${cabin.weightT.toFixed(1)} tonnes` },
    { label: "Towed by", value: cabin.towedBy },
    { label: "Moved by", value: "A licensed hauler, never the guest" },
    { label: "Set-up on site", value: "Levelled on four jacks and connected to water and power, in about 2 hours" },
    { label: "On the road", value: "Trailer registered with the LTO" },
  ];

  return (
    <>
      <JsonLd data={cabinJsonLd(cabin)} />
      {/* Opening: name and the facts guests compare first, then Book. */}
      <section className="bg-shell">
        <div className="fade-up mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16">
          <p className="label-caps text-terrace">
            <Link href="/the-cabin#types" className="underline-offset-4 hover:underline">
              Our cabins
            </Link>{" "}
            &middot; On wheels
          </p>
          <h1 className="mt-2 text-4xl sm:text-6xl">The {cabin.name}</h1>
          <p className="mt-4 max-w-2xl text-lg">{cabin.tagline}</p>
          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-lg font-semibold">
            <span>Sleeps {cabin.guests}</span>
            <span aria-hidden="true" className="text-slate">
              &middot;
            </span>
            <span>{cabin.areaSqm} m²</span>
            <span aria-hidden="true" className="text-slate">
              &middot;
            </span>
            <span>{cabin.beds}</span>
            <span aria-hidden="true" className="text-slate">
              &middot;
            </span>
            <span>
              {cabin.axles} axles, towed by {cabin.towedBy.startsWith("A light truck") ? "light truck" : "pickup truck"}
            </span>
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button href="/book">Book</Button>
            <p className="text-lg">
              From <span className="font-semibold">{formatPeso(cabin.rate)}</span> per night for 2
            </p>
          </div>
        </div>
      </section>

      {/* Large gallery, nearly edge to edge. */}
      <div className="bg-tide px-2 py-10 sm:px-6 sm:py-14" data-reveal>
        <div className="mx-auto max-w-[1600px]">
          <PhotoGallery
            label={`${cabin.name} cabin photos`}
            slides={cabin.images.map((id) => ({
              label: captionFor(id),
              node: (
                <figure className="zoom-img relative m-0 aspect-[16/10] max-h-[85svh] w-full overflow-hidden rounded-lg bg-tide">
                  <Image src={cabinImage(id)} alt={altFor(id)} fill sizes="(min-width: 1648px) 1600px, 100vw" className="object-cover" />
                  <figcaption className="absolute bottom-2 left-2 right-2 w-fit rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
                    Concept image: {captionFor(id)}
                  </figcaption>
                </figure>
              ),
            }))}
          />
        </div>
      </div>

      <Section title="Inside">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-reveal="stagger">
          {inside.map((r) => (
            <div key={r.label} className="lift rounded-lg border border-slate/30 bg-white p-5">
              <dt className="label-caps text-terrace">{r.label}</dt>
              <dd className="mt-2 text-lg">{r.value}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2" data-reveal="stagger">
          {cabin.highlights.map((h) => (
            <li key={h} className="flex items-start gap-3 text-lg">
              <span aria-hidden="true" className="mt-2 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-lagoon" />
              {h}
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="floor-plan"
        tone="tide"
        title="Floor plan"
        intro={
          <p>
            The {cabin.name} from above, drawn to scale: {cabin.lengthM.toFixed(1)} m by {Number(cabin.widthM.toFixed(2))} m,
            with the wheels under the floor and the tow bar at the end.
          </p>
        }
      >
        <figure className="m-0 rounded-xl border border-slate/30 bg-white p-4 sm:p-6">
          <FloorPlan cabin={cabin} />
          <figcaption className="mt-3 text-sm text-slate">
            Planned layout for the {cabin.name}. The final layout comes from the maker&rsquo;s drawings.
          </figcaption>
        </figure>
      </Section>

      <Section
        tone="basalt"
        eyebrow="On wheels"
        title="Built on a trailer, towed by truck"
        intro={
          <p>
            Every Sthenara cabin sits on its own road trailer. A licensed hauler tows it to the site, levels it and
            connects it; when a site closes for the season, the cabin moves on.
          </p>
        }
      >
        <div className="grid items-start gap-8 md:grid-cols-2">
          <dl className="divide-y divide-shell/20 border-y border-shell/20" data-reveal="stagger">
            {wheels.map((r) => (
              <div key={r.label} className="grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
                <dt className="font-semibold text-mango">{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
          <figure className="zoom-img relative m-0 aspect-[16/10] overflow-hidden rounded-lg">
            <Image src={cabinImage(towId)} alt={altFor(towId)} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            <figcaption className="absolute bottom-2 left-2 right-2 w-fit rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
              Concept image: {captionFor(towId)}
            </figcaption>
          </figure>
        </div>
      </Section>

      <Section tone="tide" title="Where you'll find it" intro={<p>The sites where a {cabin.name} stands, or is planned to.</p>}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-reveal="stagger">
          {sites.map((a) => (
            <li key={a.slug}>
              <Link
                href={`/locations/${a.slug}`}
                className="lift flex h-full flex-col gap-1 rounded-lg border border-slate/30 bg-white p-5 hover:border-lagoon"
              >
                <span className="label-caps text-terrace">
                  {a.province} &middot; {a.region}
                </span>
                <span className="font-serif text-2xl">{a.name}</span>
                <span className="text-sm">
                  About {a.drive} from {a.from}
                </span>
                <span className="mt-2 text-sm font-semibold text-lagoon">
                  {a.status === "open" ? "Open for inquiries" : "Planned area, not open yet"} &rarr;
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Reviews scope={{ cabin: cabin.slug }} />

      <Section tone="tide" title="Other cabins">
        <ul className="grid gap-6 sm:grid-cols-2" data-reveal="stagger">
          {others.map((c) => (
            <li key={c.slug}>
              <CabinTypeCard cabin={c} />
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-slate">
          Cabin types are planned designs. Sizes, weights, beds and rates are our plan for now and may change once the
          maker&rsquo;s specifications are final.
        </p>
        <Pager {...cabinNav(cabin.slug)} label="Previous and next cabin types" className="mt-10 border-t border-slate/30 pt-8" />
      </Section>
    </>
  );
}
