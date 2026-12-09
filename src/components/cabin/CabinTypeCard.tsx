import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { cabinImage, type CabinType } from "@/content/cabins";
import { formatPeso } from "@/lib/format";
import { CROP, photoFocusStyle } from "@/lib/photoStyle";

/**
 * One cabin type as a card: picture, name, one line, the from-price and one action. The fact chips (sleeps, floor
 * area, bed) were removed (owner, 9 Dec 2026); each cabin's own page lists them. Values are samples (src/content/cabins.ts).
 * The whole card is clickable (owner, 4 Dec): the "See the cabin" link stretches over the card, so there is still
 * one link for keyboards and screen readers, and the card shows the focus outline.
 * 7 Dec 2026 (owner: "the image is too small"): the photo is shown larger (`featured` lays the card out sideways with the photo across 7 of 12 columns); the facts sit
 * as chips, the price beside the name, and the photo wipes open as the card appears, with a sliding arrow on hover
 * (globals.css: img-wipe, arrow-pill). The light sweep over the photo on hover was removed (owner, 9 Dec 2026).
 * 9 Dec 2026: the photo is the site-wide card crop, 3:2 (src/lib/photoStyle.ts), like every other card.
 * 9 Dec 2026 (owner: "so much space"): from xl the wide card's photo has a set height instead of 3:2, so the card is no
 * taller than its words need and the photo keeps its width.
 */
/**
 * `headingLevel`: 2 where the cards sit straight under the page's h1 (/the-cabin), else 3. `index`: entrance order.
 * `showPrice`: false on the home page, which shows no price per cabin (owner, 9 Dec 2026); the cabin pages still do.
 */
export function CabinTypeCard({
  cabin,
  headingLevel = 3,
  featured = false,
  index = 0,
  showPrice = true,
}: {
  cabin: CabinType;
  headingLevel?: 2 | 3;
  featured?: boolean;
  index?: number;
  showPrice?: boolean;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group relative cursor-pointer has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-lagoon lift zoom-img h-full overflow-hidden rounded-2xl border border-slate/25 bg-white">
      <div className={`flex h-full flex-col ${featured ? "md:flex-row" : ""}`}>
        <figure
          className={`img-wipe relative m-0 ${CROP.card} shrink-0 overflow-hidden bg-tide ${featured ? "md:w-7/12 xl:aspect-auto xl:h-[30rem]" : ""}`}
          style={{ "--i": index } as CSSProperties}
        >
          <span className="img-wipe-inner absolute inset-0">
            <Image
              src={cabinImage(cabin.images[0])}
              alt=""
              fill
              sizes={
                featured
                  ? "(min-width: 1920px) 1100px, (min-width: 768px) 58vw, 100vw"
                  : "(min-width: 1920px) 940px, (min-width: 768px) 50vw, 100vw"
              }
              className="object-cover"
              style={photoFocusStyle(cabinImage(cabin.images[0]), "card")}
            />
          </span>
          <span className="absolute left-3 top-3 z-[2] rounded-full bg-basalt/85 px-3 py-1 text-xs font-semibold text-shell">
            On wheels &middot; {cabin.axles} axles
          </span>
          <figcaption className="absolute bottom-3 left-3 z-[2] rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
            Concept image
          </figcaption>
        </figure>

        <div className={`flex flex-1 flex-col gap-4 p-6 ${featured ? "md:justify-center md:p-10 xl:p-16" : ""}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <Heading className={featured ? "text-4xl sm:text-5xl xl:text-6xl" : "text-3xl"}>{cabin.name}</Heading>
            {showPrice && (
              <p className={`text-slate ${featured ? "text-sm xl:text-base" : "text-sm"}`}>
                From <span className={`font-semibold text-basalt ${featured ? "text-lg xl:text-2xl" : "text-lg"}`}>{formatPeso(cabin.rate)}</span> / night for 2
              </p>
            )}
          </div>
          <p className={`text-basalt ${featured ? "text-lg xl:text-xl" : ""}`}>{cabin.tagline}</p>
          {/* Footer (7 Dec 2026, owner: a different design, same function): one full-width outline button that fills with
              Lagoon when the card is hovered or focused; its link still stretches over the whole card. In the wide card
              it follows the line straight after, so the words and button sit together in the middle (owner, 9 Dec 2026:
              "so much space"). */}
          <div className={featured ? "mt-auto pt-2 md:mt-4" : "mt-auto pt-2"}>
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
