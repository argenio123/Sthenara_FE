import Image from "next/image";
import Link from "next/link";
import { cabinImage, type CabinType } from "@/content/cabins";
import { formatPeso } from "@/lib/format";

/**
 * One cabin type as a card (3 Dec 2026): picture, name, the three facts guests compare first (sleeps, floor
 * area, wheels), one line, the from-price and one action. Values are samples (src/content/cabins.ts).
 */
export function CabinTypeCard({ cabin }: { cabin: CabinType }) {
  return (
    <article className="lift zoom-img flex h-full flex-col overflow-hidden rounded-xl border border-slate/30 bg-white">
      <figure className="relative m-0 aspect-[3/2] overflow-hidden bg-tide">
        <Image
          src={cabinImage(cabin.images[0])}
          alt=""
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
        <span className="absolute right-3 top-3 rounded-full bg-basalt/85 px-3 py-1 text-xs font-semibold text-shell">
          On wheels &middot; {cabin.axles} axles
        </span>
        <figcaption className="absolute bottom-3 left-3 rounded bg-basalt/80 px-2 py-1 text-xs text-shell">Concept image</figcaption>
      </figure>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="text-3xl">{cabin.name}</h3>
        <p className="flex flex-wrap gap-x-2 text-sm font-semibold">
          <span>Sleeps {cabin.guests}</span>
          <span aria-hidden="true" className="text-slate">
            &middot;
          </span>
          <span>{cabin.areaSqm} m²</span>
          <span aria-hidden="true" className="text-slate">
            &middot;
          </span>
          <span>{cabin.beds}</span>
        </p>
        <p className="text-basalt">{cabin.tagline}</p>
        <p className="font-semibold">From {formatPeso(cabin.rate)} per night for 2</p>
        <div className="mt-auto pt-2">
          <Link
            href={`/the-cabin/${cabin.slug}`}
            className="inline-flex min-h-11 items-center rounded-md border border-lagoon px-5 font-semibold text-lagoon transition-colors hover:bg-tide"
          >
            See the cabin
          </Link>
        </div>
      </div>
    </article>
  );
}
