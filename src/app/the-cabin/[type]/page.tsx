import Image from "next/image";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { CabinStatement } from "@/components/cabin/CabinStatement";
import Link from "next/link";
import { cabinNav } from "@/lib/cabinNav";
import { Pager } from "@/components/ui/Pager";
import { notFound } from "next/navigation";
import { areas } from "@/content/areas";
import { cabinImage, cabinImageDetails, cabinTypes, getCabinType, towImages } from "@/content/cabins";
import { towableConcepts } from "@/content/images";
import { capitalize, formatPeso } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { cabinDescription } from "@/lib/pageMeta";
import { Section } from "@/components/ui/Section";
import { Reviews } from "@/components/reviews/Reviews";
import { JsonLd } from "@/components/ui/JsonLd";
import { cabinJsonLd } from "@/lib/structuredData";
import { PhotoGallery } from "@/components/cabin/PhotoGallery";
import { CabinTypeCard } from "@/components/cabin/CabinTypeCard";
import { CabinInside } from "@/components/cabin/CabinInside";
import { WhatsIncluded } from "@/components/cabin/WhatsIncluded";
import { CROP, photoFocusStyle } from "@/lib/photoStyle";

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
  const bookable = sites.some((a) => a.status === "open");
  const towId = cabin.slug === "loft" ? towImages[1] : towImages[0];


  const wheels = [
    { label: "Trailer", value: `${cabin.lengthM.toFixed(1)} m long, ${cabin.widthM.toFixed(2).replace(/0$/, "")} m wide` },
    { label: "Axles", value: `${cabin.axles} axles, with brakes on every wheel` },
    { label: "Weight when empty", value: `About ${cabin.weightT.toFixed(1)} tonnes` },
    { label: "Towed by", value: cabin.towedBy },
    { label: "Moved by", value: "A licensed towing team, never the guest" },
    { label: "Set-up on site", value: "Set level on four jacks and hooked up to water and power, in about 2 hours" },
    { label: "On the road", value: "Trailer registered with the LTO" },
  ];

  return (
    <>
      <JsonLd data={cabinJsonLd(cabin)} />
      {/* Hero (7 Dec 2026, owner: "like the homepage hero"): the cabin's first photo full width, the words on the left
          over a dark fade, as on the home page; the name, its one line, the facts guests compare first, and Book.
          The full gallery follows. */}
      <PageHero
        variant="home"
        eyebrow={
          <>
            <Link href="/the-cabin#types" className="underline-offset-4 hover:underline">
              Our cabins
            </Link>{" "}
            &middot; On wheels
          </>
        }
        title={`The ${cabin.name}`}
        photo={{ src: cabinImage(cabin.images[0]), alt: altFor(cabin.images[0]), caption: captionFor(cabin.images[0]) }}
        intro={<p>{cabin.tagline}</p>}
      >
        <p className="text-shell/90">
          Sleeps {cabin.guests} &middot; {cabin.areaSqm} m² &middot; {cabin.beds}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {/* Book carries the cabin into the form and its total (task 46, 10 Dec 2026). A cabin that stands only at
              planned areas has nothing to book yet, so it asks about its first area instead (task 47). */}
          {bookable ? (
            <Button href={`/book?cabin=${cabin.slug}`}>Book</Button>
          ) : (
            <Button href={`/book?area=${cabin.sites[0]}`}>Ask about this cabin</Button>
          )}
          <p className="text-lg">
            From <span className="font-semibold text-mango">{formatPeso(cabin.rate)}</span> per night for 2
            {!bookable && <span className="block text-sm text-shell/90">Only at planned areas, not open yet</span>}
          </p>
        </div>
      </PageHero>

      <CabinStatement cabin={cabin} />

      {/* The gallery across the whole screen (owner, 7 Dec 2026): full width and one screen tall under the header, no
          frame or margin; on a phone, the photo's own 16:10 shape. When you scroll close to it, the page settles so it fills
          the screen exactly under the header (.gallery-snap, globals.css). */}
      <div className="gallery-snap bg-basalt" data-reveal>
        <div>
          <PhotoGallery
            label={`${cabin.name} cabin photos`}
            slides={cabin.images.map((id) => ({
              label: captionFor(id),
              node: (
                <figure className={`relative m-0 ${CROP.card} w-full overflow-hidden bg-basalt md:aspect-auto md:h-[calc(100svh-65px)]`}>
                  {/* Grey loading shimmer under the photo (owner, 7 Dec 2026): seen only until the photo arrives and covers it. */}
                  <span aria-hidden="true" className="photo-shimmer absolute inset-0" />
                  <Image src={cabinImage(id)} alt={altFor(id)} fill sizes="100vw" className="object-cover object-[50%_55%]" />
                  {/* Each photo's short description over its foot (owner, 7 Dec 2026), on a fade so it reads on any picture. */}
                  <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-basalt/85 via-basalt/45 to-transparent px-4 pb-4 pt-16 text-shell sm:px-8 sm:pb-8 sm:pt-28">
                    <span className="label-caps block text-mango">Concept image</span>
                    <span className="mt-1 block font-serif text-xl sm:text-3xl">{capitalize(captionFor(id))}</span>
                    {cabinImageDetails[id]?.description && (
                      <span className="mt-1 block max-w-2xl text-sm text-shell/90 sm:text-lg">{cabinImageDetails[id].description}</span>
                    )}
                  </figcaption>
                </figure>
              ),
            }))}
          />
        </div>
      </div>

      {/* Inside and the estimated floor plan in one section (owner, 7 Dec 2026). */}
      <CabinInside cabin={cabin} />

      {/* On wheels and What's included in one section (owner, 9 Dec 2026: "combine this into a single design layout"),
          and on a desktop it fits one screen under the header, with no scrolling (owner, 9 Dec): the heading, intro and
          trailer facts on the left half, the tow photo stretched to the same height on the right half (so no empty space
          under the facts), and the four things that come with the stay along the foot. On a phone it stacks. */}
      <section
        id="on-wheels"
        aria-labelledby="wheels-title"
        className="scroll-mt-16 bg-basalt text-shell lg:flex lg:min-h-[calc(100svh-65px)] lg:items-center"
      >
        <div className="mx-auto w-full max-w-[120rem] px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-8 short:py-5">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="min-w-0" data-reveal>
              <p className="label-caps mb-2 text-mango">On wheels</p>
              <h2 id="wheels-title" className="text-3xl sm:text-4xl short:text-3xl">
                Built on a trailer, towed by truck
              </h2>
              <p className="mt-4 max-w-2xl text-lg short:mt-3 short:text-base">
                Every Sthenara cabin sits on its own road trailer. A licensed towing team brings it to the site, sets it
                level and hooks it up. When a site closes for the season, the cabin moves on.
              </p>
              <dl className="mt-6 divide-y divide-shell/20 border-y border-shell/20 short:mt-4">
                {wheels.map((r) => (
                  <div key={r.label} className="grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4 lg:py-2.5 short:py-1.5 short:text-[0.9375rem]">
                    <dt className="font-semibold text-mango">{r.label}</dt>
                    <dd>{r.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure
              className={`zoom-img relative m-0 ${CROP.card} overflow-hidden rounded-lg lg:aspect-auto lg:h-full lg:min-h-[22rem]`}
              data-reveal
              data-reveal-delay="short"
            >
              <Image
                src={cabinImage(towId)}
                alt={altFor(towId)}
                fill
                sizes="(min-width: 1920px) 920px, (min-width: 1024px) 50vw, 100vw"
                className="object-cover"
                style={photoFocusStyle(cabinImage(towId), "card")}
              />
              <figcaption className="absolute bottom-2 left-2 right-2 w-fit rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
                Concept image: {captionFor(towId)}
              </figcaption>
            </figure>
          </div>
          <WhatsIncluded />
        </div>
      </section>

      {/* Full width (owner, 9 Dec 2026: "expand this"); the cards share the row, so 3 or 4 sites fill it with no card left
          alone on a second row. */}
      <Section
        tone="tide"
        wide
        title="Where you'll find it"
        intro={<p>Sites where a {cabin.name} stands now, or will stand later.</p>}
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]" data-reveal="stagger">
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

      <Section tone="tide" wide title="Other cabins">
        <ul className="grid gap-6 sm:grid-cols-2" data-reveal="stagger">
          {others.map((c) => (
            <li key={c.slug}>
              <CabinTypeCard cabin={c} />
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-slate">
          These cabins are still planned designs. Sizes, weights, beds and prices may change once the maker&rsquo;s
          final details are ready.
        </p>
        <Pager {...cabinNav(cabin.slug)} label="Previous and next cabin types" className="mt-10 border-t border-slate/30 pt-8" />
      </Section>
    </>
  );
}
