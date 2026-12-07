import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { cabinImage, type CabinType } from "@/content/cabins";
import { formatPeso } from "@/lib/format";

/**
 * One cabin type as a card: picture, name, the facts guests compare first (sleeps, floor area, bed), one line, the
 * from-price and one action. Values are samples (src/content/cabins.ts).
 * The whole card is clickable (owner, 4 Dec): the "See the cabin" link stretches over the card, so there is still
 * one link for keyboards and screen readers, and the card shows the focus outline.
 * 7 Dec 2026 (owner: "the image is too small"): the photo is shown at its own 16:10 shape, so no part of the cabin
 * is cut, and larger (`featured` lays the card out sideways with the photo across 7 of 12 columns); the facts sit
 * as chips, the price beside the name, and the photo wipes open as the card appears, with a light sweep and a
 * sliding arrow on hover (globals.css: img-wipe, shine, arrow-pill).
 */
/** `headingLevel`: 2 where the cards sit straight under the page's h1 (/the-cabin), else 3. `index`: entrance order. */
export function CabinTypeCard({
  cabin,
  headingLevel = 3,
  featured = false,
  index = 0,
}: {
  cabin: CabinType;
  headingLevel?: 2 | 3;
  featured?: boolean;
  index?: number;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group relative cursor-pointer has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-lagoon lift zoom-img h-full overflow-hidden rounded-2xl border border-slate/25 bg-white">
      <div className={`flex h-full flex-col ${featured ? "md:flex-row" : ""}`}>
        <figure
          className={`img-wipe shine relative m-0 aspect-[16/10] shrink-0 overflow-hidden bg-tide ${featured ? "md:w-7/12" : ""}`}
          style={{ "--i": index } as CSSProperties}
        >
          <span className="img-wipe-inner absolute inset-0">
            <Image
              src={cabinImage(cabin.images[0])}
              alt=""
              fill
              sizes={
                featured
                  ? "(min-width: 1152px) 640px, (min-width: 768px) 58vw, 100vw"
                  : "(min-width: 1152px) 540px, (min-width: 768px) 50vw, 100vw"
              }
              className="object-cover"
            />
          </span>
          <span className="absolute left-3 top-3 z-[2] rounded-full bg-basalt/85 px-3 py-1 text-xs font-semibold text-shell">
            On wheels &middot; {cabin.axles} axles
          </span>
          <figcaption className="absolute bottom-3 left-3 z-[2] rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
            Concept image
          </figcaption>
        </figure>

        <div className={`flex flex-1 flex-col gap-4 p-6 ${featured ? "md:justify-center md:p-10" : ""}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <Heading className={featured ? "text-4xl sm:text-5xl" : "text-3xl"}>{cabin.name}</Heading>
            <p className="text-sm text-slate">
              From <span className="text-lg font-semibold text-basalt">{formatPeso(cabin.rate)}</span> / night for 2
            </p>
          </div>
          <ul className="flex flex-wrap gap-2 text-sm font-semibold" aria-label="At a glance">
            <li className="rounded-full bg-tide px-3 py-1">Sleeps {cabin.guests}</li>
            <li className="rounded-full bg-tide px-3 py-1">{cabin.areaSqm} m²</li>
            <li className="rounded-full bg-tide px-3 py-1">{cabin.beds}</li>
          </ul>
          <p className={`text-basalt ${featured ? "text-lg" : ""}`}>{cabin.tagline}</p>
{/* Footer (7 Dec 2026, owner: a different design, same function): one full-width outline button that fills with
              Lagoon when the card is hovered or focused; its link still stretches over the whole card. */}
          <div className="mt-auto pt-2">
            <Link
              href={`/the-cabin/${cabin.slug}`}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-lagoon px-5 font-semibold text-lagoon transition-colors duration-300 group-hover:bg-lagoon group-hover:text-white group-focus-within:bg-lagoon group-focus-within:text-white after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none"
            >
              See the cabin
              <span aria-hidden="true" className="arrow-pill inline-block">
                &rarr;
              </span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
