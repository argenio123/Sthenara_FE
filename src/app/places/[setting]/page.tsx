import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { areaImage, areas } from "@/content/areas";
import { cabinTypes } from "@/content/cabins";
import { towableConcepts } from "@/content/images";
import { getSetting, settings } from "@/content/settings";
import { Section } from "@/components/ui/Section";
import { CabinTypeCard } from "@/components/cabin/CabinTypeCard";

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

const lowerFirst = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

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
      {/* Opening: full-width photo with the title on a dark gradient. */}
      <section aria-labelledby="setting-title" className="relative isolate overflow-hidden bg-basalt text-shell">
        {hero && (
          <figure className="slow-zoom absolute inset-0 -z-10 m-0">
            <Image src={areaImage(hero.id)} alt={hero.alt} fill preload sizes="100vw" className="object-cover" />
            <figcaption className="absolute right-3 top-3 rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
              Concept image: {lowerFirst(hero.caption)}
            </figcaption>
          </figure>
        )}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-basalt via-basalt/60 to-basalt/10" />
        <div className="mx-auto flex min-h-[70svh] max-w-6xl flex-col justify-end gap-4 px-4 pb-12 pt-32 sm:px-6">
          <p className="fade-up label-caps text-mango">
            <Link href="/#scenery-title" className="underline-offset-4 hover:underline">
              Places a cabin on wheels can go
            </Link>
          </p>
          <h1 id="setting-title" className="fade-up text-5xl sm:text-6xl" style={{ animationDelay: "80ms" }}>
            {s.title}
          </h1>
          <p className="fade-up max-w-2xl text-lg text-shell/90" style={{ animationDelay: "160ms" }}>
            {s.intro}
          </p>
        </div>
      </section>

      <Section title={s.key === "road" ? "How a cabin travels" : `A ${s.title.toLowerCase()} stay`}>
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
        <Section tone="tide" title="Sthenara sites here" intro={<p>One is open for inquiries; the others are planned areas.</p>}>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-reveal="stagger">
            {sites.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/locations/${a.slug}`}
                  className="lift zoom-img flex h-full flex-col overflow-hidden rounded-xl border border-slate/30 bg-white"
                >
                  <span className="relative block aspect-[3/2] overflow-hidden bg-tide">
                    <Image src={areaImage(a.image)} alt="" fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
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

      <Section title={s.key === "road" ? "Every cabin travels" : "Cabins that suit it"}>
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
        intro={<p>Made to show the idea. The cabin designs vary; these are not photos of a Sthenara cabin or site.</p>}
      >
        <ul className="columns-2 gap-4 md:columns-3" data-reveal="stagger">
          {images.map((c) => (
            <li key={c.id} className="mb-4 break-inside-avoid">
              <figure className="zoom-img relative m-0 overflow-hidden rounded-lg bg-white">
                <Image src={areaImage(c.id)} alt={c.alt} width={c.width} height={c.height} sizes="(min-width: 768px) 33vw, 50vw" className="h-auto w-full" />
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
                <span className="relative block aspect-[4/3] overflow-hidden bg-tide">
                  <Image src={areaImage(o.hero)} alt="" fill sizes="(min-width: 1024px) 270px, 50vw" className="object-cover" />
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
