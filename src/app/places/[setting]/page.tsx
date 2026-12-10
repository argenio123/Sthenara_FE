import type { Metadata } from "next";
import { PageHero, heroPhoto } from "@/components/ui/PageHero";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { areaImage, areas } from "@/content/areas";
import { cabinTypes } from "@/content/cabins";
import { towableConcepts } from "@/content/images";
import { getSetting, settings } from "@/content/settings";
import { Section } from "@/components/ui/Section";
import { CabinTypeCard } from "@/components/cabin/CabinTypeCard";
import { CROP, photoFocusStyle } from "@/lib/photoStyle";

type Props = { params: Promise<{ setting: string }> };

/** Only the settings in src/content/settings.ts exist; any other slug is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return settings.map((s) => ({ setting: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { setting } = await params;
  const s = getSetting(setting);
  if (!s) return { title: "Places" };
  return { title: `${s.title}: places a cabin on wheels can go`, description: `${s.short} ${s.intro}` };
}


/**
 * One setting a cabin on wheels can go (4 Dec 2026), opened from the home page's concept strip: a full-width
 * opening photo, what a stay there is like, the Sthenara sites in it, the cabin types that suit it, its concept
 * images and the other settings. Pictures are concept images and say so; sites are samples (areas.ts).
 */
export default async function SettingPage({ params }: Props) {
  const { setting } = await params;
  const s = getSetting(setting);
  if (!s) notFound();

  const hero = towableConcepts.find((c) => c.id === s.hero);
  const images = towableConcepts.filter((c) => c.setting === s.key);
  const sites = s.sites.map((slug) => areas.find((a) => a.slug === slug)).filter((a) => a !== undefined);
  const cabins = s.cabins.map((slug) => cabinTypes.find((c) => c.slug === slug)).filter((c) => c !== undefined);
  const others = settings.filter((o) => o.slug !== s.slug);

  return (
    <>
      {/* Hero (7 Dec 2026): "full", the full-width photo with the headline bottom-left. */}
      <PageHero
        variant="full"
        id="setting-title"
        eyebrow={
          <Link href="/#scenery-title" className="underline-offset-4 hover:underline">
            Places a cabin on wheels can go
          </Link>
        }
        title={s.title}
        photo={hero ? heroPhoto(hero.id) : heroPhoto("hero")}
      />

      <Section title={s.key === "road" ? "How a cabin travels" : `A ${s.title.toLowerCase()} stay`} intro={<p>{s.intro}</p>}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-reveal="stagger">
          {s.points.map((p) => (
            <li key={p} className="lift flex items-start gap-3 rounded-lg border border-slate/30 bg-white p-5">
              <span aria-hidden="true" className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lagoon text-sm text-white">
                &#10003;
              </span>
              <span className="text-lg">{p}</span>
            </li>
          ))}
        </ul>
      </Section>

      {sites.length > 0 && (
        <Section tone="tide" wide title="Sthenara sites here" intro={<p>{openLine(sites.filter((a) => a.status === "open").length, sites.length)}</p>}>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-reveal="stagger">
            {sites.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/locations/${a.slug}`}
                  className="lift zoom-img flex h-full flex-col overflow-hidden rounded-xl border border-slate/30 bg-white"
                >
                  <span className={`relative block ${CROP.card} overflow-hidden bg-tide`}>
                    <Image
                      src={areaImage(a.image)}
                      alt=""
                      fill
                      sizes="(min-width: 1920px) 620px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                      style={photoFocusStyle(areaImage(a.image), "card")}
                    />
                    <span className="absolute bottom-2 left-2 rounded bg-basalt/80 px-2 py-0.5 text-xs text-shell">Concept image</span>
                  </span>
                  <span className="flex flex-1 flex-col gap-1 p-5">
                    <span className="label-caps text-terrace">
                      {a.province} &middot; {a.region}
                    </span>
                    <span className="font-serif text-2xl">{a.name}</span>
                    <span>
                      About {a.drive} from {a.from}
                    </span>
                    <span className="mt-2 text-sm font-semibold text-lagoon">
                      {a.status === "open" ? "Open for inquiries" : "Planned area, not open yet"} &rarr;
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section wide title={s.key === "road" ? "Every cabin travels" : "Cabins that fit this place"}>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-reveal="stagger">
          {cabins.map((c) => (
            <li key={c.slug}>
              <CabinTypeCard cabin={c} />
            </li>
          ))}
        </ul>
      </Section>

      <Section
        tone="tide"
        title="Concept images"
        intro={<p>Made to show the idea. The cabin designs vary. These are not photos of a Sthenara cabin or site.</p>}
      >
        {/* Every image is the site-wide upright tile, 4:5 (src/lib/photoStyle.ts), in an even grid (9 Dec 2026). */}
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3" data-reveal="stagger">
          {images.map((c) => (
            <li key={c.id}>
              <figure className={`zoom-img relative m-0 ${CROP.tile} overflow-hidden rounded-lg bg-tide`}>
                <Image
                  src={areaImage(c.id)}
                  alt={c.alt}
                  fill
                  sizes="(min-width: 1152px) 360px, (min-width: 768px) 33vw, 50vw"
                  className="object-cover"
                  style={photoFocusStyle(areaImage(c.id), "tile")}
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-basalt/85 to-basalt/0 p-3 pt-8 text-sm text-shell">
                  {c.caption}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Other places a cabin can go">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-reveal="stagger">
          {others.map((o) => (
            <li key={o.slug}>
              <Link
                href={`/places/${o.slug}`}
                className="lift zoom-img flex h-full flex-col overflow-hidden rounded-xl border border-slate/30 bg-white"
              >
                <span className={`relative block ${CROP.card} overflow-hidden bg-tide`}>
                  <Image
                    src={areaImage(o.hero)}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 270px, 50vw"
                    className="object-cover"
                    style={photoFocusStyle(areaImage(o.hero), "card")}
                  />
                  <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-basalt/80 to-basalt/0" />
                  <span className="absolute inset-x-3 bottom-3 font-serif text-2xl text-shell">{o.title}</span>
                </span>
                <span className="p-4 text-sm">{o.short}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

/** "One is open for inquiries; the others are planned areas.", counted from the area data (task 48, 10 Dec 2026). */
function openLine(open: number, all: number): string {
  if (open === 0) return all === 1 ? "It is a planned area, not open yet." : "All are planned areas, not open yet.";
  if (open === all) return all === 1 ? "It is open for inquiries." : "All are open for inquiries.";
  const n = (k: number) => (k === 1 ? "One is" : `${k} are`);
  return `${n(open)} open for inquiries; ${all - open === 1 ? "the other is a planned area" : "the others are planned areas"}.`;
}
