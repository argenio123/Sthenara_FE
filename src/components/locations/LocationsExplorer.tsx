"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { areaImage, areas, departureCities, describeRoute, regions, routeFrom, type Area, type DepartureCity, type Region } from "@/content/areas";
import { AreaMap } from "./AreaMap";

type Filter = "All" | Region;
type City = "Any" | DepartureCity;

const inRegion = (a: Area, f: Filter) => f === "All" || a.region === f;
const reachable = (a: Area, c: City) => c === "Any" || routeFrom(a, c) !== undefined;

/** One half of the filter bar: a small label over a large native select, with a chevron. */
function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative px-5 py-3 transition-colors focus-within:bg-tide focus-within:outline focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lagoon hover:bg-tide/60">
      <label htmlFor={id} className="label-caps block text-terrace">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full cursor-pointer appearance-none bg-transparent pr-8 text-lg font-semibold text-basalt focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="pointer-events-none absolute bottom-4 right-5 h-5 w-5 text-basalt"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/**
 * Sites across the Philippines (3 Dec 2026): a region filter (benchmark "Place cards": browse by region, as
 * the top sites do) and large cards, two to a row on wider screens (the number badges were removed, owner, 3 Dec 2026). The country-wide map was removed
 * at the owner's request; each card carries its own map of its approximate area instead. Every planned area
 * says so in plain view (src/content/areas.ts).
 *
 * The whole card is clickable (owner, 4 Dec): the "See the site" link stretches over the card, including its small map,
 * which is a still preview; one link for keyboards and screen readers, and the card shows the focus outline.
 *
 * Departure city (4 Dec 2026): "From Manila", "From Cebu", "From Davao", "From Cagayan de Oro", "From Baguio" keeps
 * the sites with a sensible trip from that city (by road, or one flight or ferry and a drive), nearest first, and
 * shows each card's trip from there. One filter bar (owner, 4 Dec) holds both choices as dropdowns; each option counts what it would show.
 */
/** `max`: show at most this many cards (the home page shows 4 and links to /locations for the rest). */
/** `headingLevel`: 2 where the cards sit straight under the page's h1 (/locations), else 3. */
export function LocationsExplorer({ max, headingLevel = 3 }: { max?: number; headingLevel?: 2 | 3 } = {}) {
  const CardHeading = headingLevel === 2 ? "h2" : "h3";
  const [filter, setFilter] = useState<Filter>("All");
  const [city, setCity] = useState<City>("Any");
  const uid = useId();

  const matching = areas.filter((a) => inRegion(a, filter) && reachable(a, city));
  if (city !== "Any") matching.sort((a, b) => (routeFrom(a, city)?.minutes ?? 0) - (routeFrom(b, city)?.minutes ?? 0));
  const shown = max ? matching.slice(0, max) : matching;
  const hidden = matching.length - shown.length;
  const countRegion = (r: Filter) => areas.filter((a) => inRegion(a, r) && reachable(a, city)).length;
  const countCity = (c: City) => areas.filter((a) => inRegion(a, filter) && reachable(a, c)).length;

  const where = filter === "All" ? " across the Philippines" : ` in ${filter}`;
  const status =
    shown.length === 0
      ? `No sites${where} can be reached from ${city} yet. Choose another city, or All of the Philippines.`
      : (hidden > 0 ? `Showing ${shown.length} of ${matching.length} sites` : `Showing ${shown.length} ${shown.length === 1 ? "site" : "sites"}`) +
        where +
        (city === "Any"
          ? "."
          : ` you can reach from ${city}, nearest first. Times are estimates; flights are flight time only.`);

  return (
    <div className="flex flex-col gap-6">
      <div
        role="search"
        aria-label="Filter sites"
        className="grid max-w-3xl divide-y divide-slate/25 overflow-hidden rounded-2xl border border-slate/30 bg-white shadow-sm sm:grid-cols-2 sm:divide-x sm:divide-y-0"
      >
        <FilterSelect
          id={`${uid}-region`}
          label="Region"
          value={filter}
          onChange={(v) => setFilter(v as Filter)}
          options={(["All", ...regions] as Filter[]).map((f) => ({
            value: f,
            label: `${f === "All" ? "All of the Philippines" : f} (${countRegion(f)})`,
          }))}
        />
        <FilterSelect
          id={`${uid}-from`}
          label="Travelling from"
          value={city}
          onChange={(v) => setCity(v as City)}
          options={(["Any", ...departureCities] as City[]).map((c) => ({
            value: c,
            label: `${c === "Any" ? "Anywhere" : c} (${countCity(c)})`,
          }))}
        />
      </div>
      <p aria-live="polite" className="text-sm text-slate">
        {status}
        {(filter !== "All" || city !== "Any") && (
          <>
            {" "}
            <button
              type="button"
              onClick={() => {
                setFilter("All");
                setCity("Any");
              }}
              className="font-semibold text-lagoon underline underline-offset-4"
            >
              Show all sites
            </button>
          </>
        )}
      </p>

      <ul className="grid gap-8 md:grid-cols-2" data-reveal="stagger">
        {shown.map((a) => (
          <li key={a.id} className="grid">
            <article className="group relative cursor-pointer has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-lagoon lift zoom-img flex flex-col overflow-hidden rounded-xl border border-slate/30 bg-white">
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
                {/* The site's own map as an inset on the photo (owner, 4 Dec: a map block under the text made the
                    card too tall): its approximate area, built when the card scrolls into view. */}
                <div className="absolute bottom-3 right-3 h-28 w-40 overflow-hidden rounded-lg shadow-lg ring-2 ring-white">
                  <AreaMap
                    areas={[a]}
                    mode="mini"
                    className="min-h-0!"
                    label={`Map of the approximate area of ${a.name}, ${a.province}. The exact spot is not shown.`}
                  />
                  <span className="pointer-events-none absolute left-1 top-1 z-[500] rounded bg-basalt/80 px-1.5 py-0.5 text-[10px] font-semibold text-shell">
                    Approx. area
                  </span>
                </div>
              </figure>
              <div className="flex flex-1 flex-col gap-3 p-6">
                <p className="label-caps text-terrace">
                  {a.province} &middot; {a.region}
                </p>
                <CardHeading className="text-3xl">{a.name}</CardHeading>
                <TripLine area={a} city={city} />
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
                <div className="mt-auto pt-3">
                  <Link
                    href={`/locations/${a.slug}`}
                    className="after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none group-hover:bg-tide inline-flex min-h-12 items-center rounded-md border border-lagoon px-5 text-lg font-semibold text-lagoon transition-colors hover:bg-tide"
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
            See all {areas.length} sites <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      )}
    </div>
  );
}

/** The card's travel line, only once a departure city is chosen (the default drive line was removed, owner, 4 Dec). */
function TripLine({ area, city }: { area: Area; city: City }) {
  const route = city === "Any" ? undefined : routeFrom(area, city);
  if (!route) return null;
  return (
    <p>
      <span className="label-caps block text-terrace">From {city}</span>
      <span className="text-lg font-semibold">{describeRoute(route)}</span>
    </p>
  );
}
