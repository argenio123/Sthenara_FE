"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { areaImage, areas, regions, type Region } from "@/content/areas";
import { AreaMap } from "./AreaMap";

type Filter = "All" | Region;

const chip = (on: boolean) =>
  `inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
    on ? "border-basalt bg-basalt text-shell" : "border-slate/40 bg-white text-basalt hover:bg-tide"
  }`;

/**
 * Sites across the Philippines (3 Dec 2026): a region filter (benchmark "Place cards": browse by region, as
 * the top sites do) and large cards, two to a row on wider screens (the number badges were removed, owner, 3 Dec 2026). The country-wide map was removed
 * at the owner's request; each card carries its own map of its approximate area instead. Every planned area
 * says so in plain view (src/content/areas.ts).
 */
/** `max`: show at most this many cards (the home page shows 4 and links to /locations for the rest). */
export function LocationsExplorer({ max }: { max?: number } = {}) {
  const [filter, setFilter] = useState<Filter>("All");

  const matching = filter === "All" ? areas : areas.filter((a) => a.region === filter);
  const shown = max ? matching.slice(0, max) : matching;
  const hidden = matching.length - shown.length;
  const count = (r: Filter) => (r === "All" ? areas.length : areas.filter((a) => a.region === r).length);

  return (
    <div className="flex flex-col gap-6">
      <div role="group" aria-label="Filter by region" className="flex flex-wrap gap-2">
        {(["All", ...regions] as Filter[]).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={chip(filter === f)}>
            {f === "All" ? "All of the Philippines" : f} <span className="tabular-nums text-xs opacity-75">{count(f)}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-sm text-slate">
        {hidden > 0 ? `Showing ${shown.length} of ${matching.length} sites` : `Showing ${shown.length} ${shown.length === 1 ? "site" : "sites"}`}
        {filter === "All" ? " across the Philippines" : ` in ${filter}`}. Drive times are estimates from the nearest main
        city.
      </p>

      <ul className="grid gap-8 md:grid-cols-2" data-reveal="stagger">
        {shown.map((a) => (
          <li key={a.id} className="grid">
            <article className="lift zoom-img flex flex-col overflow-hidden rounded-xl border border-slate/30 bg-white">
              <figure className="relative m-0 aspect-[3/2] overflow-hidden bg-tide">
                <Image
                  src={areaImage(a.image)}
                  alt=""
                  fill
                  sizes="(min-width: 1152px) 552px, (min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
                <figcaption className="absolute bottom-3 left-3 rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
                  Concept image
                </figcaption>
              </figure>
              <div className="flex flex-1 flex-col gap-3 p-6">
                <p className="label-caps text-terrace">
                  {a.province} &middot; {a.region}
                </p>
                <h3 className="text-3xl">{a.name}</h3>
                <p className="text-lg font-semibold">
                  About {a.drive} from {a.from}
                </p>
                <p>
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${
                      a.status === "open" ? "bg-lagoon text-white" : "border border-slate/50 bg-white text-slate"
                    }`}
                  >
                    {a.status === "open" ? "Open for inquiries" : "Planned area, not open yet"}
                  </span>
                </p>
                <p className="text-lg text-basalt">{a.sentence}</p>
                {/* Each cabin's own map: its approximate area, built when the card scrolls into view. */}
                <figure className="m-0 mt-1">
                  <div className="h-56 sm:h-64">
                    <AreaMap
                      areas={[a]}
                      mode="mini"
                      label={`Map of the approximate area of ${a.name}, ${a.province}. The exact spot is not shown.`}
                    />
                  </div>
                  <figcaption className="mt-2 text-sm text-slate">
                    Approximate area in {a.province}. Exact spot sent before your stay.
                  </figcaption>
                </figure>
                <div className="mt-auto pt-3">
                  <Link
                    href={`/locations/${a.slug}`}
                    className="inline-flex min-h-12 items-center rounded-md border border-lagoon px-5 text-lg font-semibold text-lagoon transition-colors hover:bg-tide"
                  >
                    See the site
                  </Link>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <div>
          <Link
            href="/locations"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-basalt px-5 font-semibold text-basalt transition-colors hover:bg-white"
          >
            See all {matching.length} sites{filter === "All" ? "" : ` in ${filter}`} <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      )}
    </div>
  );
}
