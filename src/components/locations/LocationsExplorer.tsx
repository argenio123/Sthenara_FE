"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";
import {
  areaImage,
  adminRegionsOf,
  areas,
  regions,
  type AdminRegion,
  type Area,
  type Region,
} from "@/content/areas";
import { cormorant } from "@/lib/displayType";
import { StayBar, stayCell, stayValue } from "@/components/book/StayBar";
import { Select } from "@/components/ui/Select";
import { AreaMap } from "./AreaMap";
import { AreasMap3D } from "./AreasMap3D";
import { FullBleed } from "@/components/ui/FullBleed";
import { CROP, photoFocusStyle } from "@/lib/photoStyle";

/** Island group (Luzon, Visayas, Mindanao) and region within it; "Any" for all. */
type Group = "Any" | Region;
type AdminChoice = "Any" | AdminRegion;

const inPlace = (a: Area, g: Group, r: AdminChoice) => (g === "Any" || a.region === g) && (r === "Any" || a.adminRegion === r);
/** The island group a region is in. */
const groupOf = (r: AdminRegion) => regions.find((g) => adminRegionsOf[g].includes(r))!;
/** The regions the second dropdown offers: those of the chosen island group, or all of them. */
const regionsFor = (g: Group) => (g === "Any" ? regions.flatMap((x) => adminRegionsOf[x]) : adminRegionsOf[g]);


/**
 * One part of the filter bar: a small label over a large value. The list opens in the Sthenara look (Select, 9 Dec
 * 2026) instead of the browser's own. The closed box shows how many sites the choice leaves, in brackets; the open list
 * shows the names only (owner, 9 Dec 2026).
 */
function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
  compact = false,
}: {
  compact?: boolean;
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string; count: number }[];
}) {
  const chosen = options.find((o) => o.value === value);
  return (
    <div data-select-anchor className={stayCell(compact)}>
      <label htmlFor={id} className="label-caps block text-terrace">
        {label}
      </label>
      <Select
        id={id}
        value={value}
        onChange={onChange}
        suffix={chosen ? `(${chosen.count})` : undefined}
        options={options.map(({ value, label }) => ({ value, label }))}
        className={stayValue(compact)}
      />
    </div>
  );
}

/**
 * Sites across the Philippines (3 Dec 2026): a filter and large cards, two to a row on wider screens (the number badges were removed, owner, 3 Dec 2026). Each card carries its own map of its approximate area. Every planned area
 * says so in plain view (src/content/areas.ts).
 *
 * One map of every area (9 Dec 2026, owner, "make it 3D"; a flat country map was removed on 3 Dec): on /locations a 3D
 * map (AreasMap3D) fills the screen, edge to edge, above the filter and the cards (first beside the list; the owner
 * asked the same day for it to cover the screen). Clicking a dot circles the camera down to the area and opens that
 * site's card over the map (the same card as the home page list). Areas the filter hides are dimmed. The card list
 * under the map was removed the same day (owner): on /locations the map is the list.
 *
 * The whole card is clickable (owner, 4 Dec): the "See the site" link stretches over the card, including its small map,
 * which is a still preview; one link for keyboards and screen readers, and the card shows the focus outline.
 *
 * Island group and Region (9 Dec 2026, owner: the departure city "is not connected on the map"): two dropdowns. The
 * first offers Anywhere, Luzon, Visayas and Mindanao; the second, All regions and the regions of the chosen group
 * (all regions while the group is Anywhere; only regions with an area). Choosing a region also sets its group;
 * changing the group drops a region outside it. Each choice keeps its areas, and the 3D map flies to frame them. They
 * replaced "Travelling from" (a departure city, 4 Dec), which narrowed the list but meant nothing on the map; a single
 * combined Where list came first the same day, and the owner asked for two. "How far" (under 3 hours, half a day, a
 * flight away) was taken out of the filter the same day (owner), with the trip line it put on the cards. Each closed
 * box shows, in brackets, how many sites the choice leaves.
 */
/** `max`: show at most this many cards (the home page shows 5 and links to /locations for the rest). */
/** `headingLevel`: 2 where the cards sit straight under the page's h1 (/locations), else 3. */
/** `featureFirst`: the first card runs the full width (home page). */
/** `filters`: show the filter bar and its status line (/locations); the home page shows the cards only (owner, 9 Dec 2026). */
export function LocationsExplorer({
  max,
  headingLevel = 3,
  featureFirst = false,
  filters = true,
}: { max?: number; headingLevel?: 2 | 3; featureFirst?: boolean; filters?: boolean } = {}) {
  const CardHeading = headingLevel === 2 ? "h2" : "h3";
  const [group, setGroup] = useState<Group>("Any");
  const [region, setRegion] = useState<AdminChoice>("Any");
  const uid = useId();

  const matching = areas.filter((a) => inPlace(a, group, region));
  const shown = max ? matching.slice(0, max) : matching;
  const hidden = matching.length - shown.length;
  // Each option counts what choosing it would show (a group choice drops a region outside that group).
  const keepRegion = (g: Group) => (region !== "Any" && (g === "Any" || groupOf(region) === g) ? region : "Any");
  const countGroup = (g: Group) => areas.filter((a) => inPlace(a, g, keepRegion(g))).length;
  const countRegion = (r: AdminChoice) => areas.filter((a) => inPlace(a, r === "Any" ? group : groupOf(r), r)).length;

  const where =
    region !== "Any" ? ` in ${region}` : group === "Visayas" ? " in the Visayas" : group !== "Any" ? ` in ${group}` : " across the Philippines";
  const status =
    shown.length === 0
      ? `No sites${where} yet. Choose another place.`
      : (hidden > 0 ? `Showing ${shown.length} of ${matching.length} sites` : `Showing ${shown.length} ${shown.length === 1 ? "site" : "sites"}`) +
        where +
        ".";

  return (
    <div className="flex flex-col gap-6">
      {/* One simple filter (owner, 9 Dec 2026), under "How far do you want to go?": island group, region, the
          dates (with the nights), and "Ask about a stay", which opens /book with the dates filled in (StayBar). The two
          dropdowns filter the cards as they change; each option counts the sites it would show; with no city chosen, a
          site counts when any listed city is that far from it. Earlier the same day it had six fields in two rows
          (region and guests too); the owner asked for it to be very simple, so region and guests went (the city
          narrows the places, and /book asks for guests). On /locations only (off the home page, owner, 9 Dec). */}
      {/* The map fills the screen, with the "How far do you want to go?" filter inside it, top left, stacked, in the
          smaller size, with its result line under it (owner, 9 Dec 2026; it sat above the cards before). The filter
          drives the map: the camera frames the areas it keeps and dims the rest (AreasMap3D). */}
      {filters && (
        // Runs down to the footer: the negative bottom margin takes up the section's own bottom padding (py-12 sm:py-16).
        <FullBleed className="-mt-2 -mb-12 sm:-mb-16">
          <AreasMap3D
            areas={areas}
            shown={matching.map((a) => a.id)}
            label="3D map of all the areas. Each dot and circle is approximate, never the exact spot. Choose a dot to see the site."
            renderCard={(a) => <SiteCard area={a} index={0} CardHeading={CardHeading} />}
            className="h-[calc(100svh-65px)] min-h-[34rem]"
            overlay={
              // Frosted glass (owner, 9 Dec 2026: "more transparent than white"): the map shows through, blurred; the
              // fields keep a lighter, mostly white layer so their text stays easy to read.
              <div className="rounded-2xl bg-basalt/40 p-2.5 shadow-2xl ring-1 ring-white/30 backdrop-blur-md sm:p-3">
                <p
                  id={`${uid}-title`}
                  className="px-1.5 pb-2 text-xl text-white [text-shadow:0_1px_10px_rgba(28,43,48,0.55)] sm:text-2xl"
                  style={{ ...cormorant, lineHeight: 1.1 }}
                >
                  How far do you want to go?
                </p>
                <StayBar
                  compact
                  labelledBy={`${uid}-title`}
                  className="overflow-hidden rounded-xl border border-white/50 bg-white/80 backdrop-blur-md"
                >
                  <FilterSelect
                    compact
                    id={`${uid}-group`}
                    label="Island group"
                    value={group}
                    onChange={(v) => {
                      const g = v as Group;
                      setGroup(g);
                      setRegion(keepRegion(g));
                    }}
                    options={[
                      { value: "Any", label: "Anywhere", count: countGroup("Any") },
                      ...regions.map((g) => ({ value: g, label: g, count: countGroup(g) })),
                    ]}
                  />
                  <FilterSelect
                    compact
                    id={`${uid}-region`}
                    label="Region"
                    value={region}
                    onChange={(v) => {
                      const r = v as AdminChoice;
                      setRegion(r);
                      if (r !== "Any") setGroup(groupOf(r));
                    }}
                    options={[
                      { value: "Any", label: "All regions", count: countRegion("Any") },
                      ...regionsFor(group).map((r) => ({ value: r, label: r, count: countRegion(r) })),
                    ]}
                  />
                </StayBar>
                <p aria-live="polite" className="px-1.5 pt-2.5 text-[13px] leading-snug text-white [text-shadow:0_1px_6px_rgba(28,43,48,0.6)] sm:text-sm">
                  {status}
                  {(group !== "Any" || region !== "Any") && (
                    <>
                      {" "}
                      <button
                        type="button"
                        onClick={() => {
                          setGroup("Any");
                          setRegion("Any");
                        }}
                        className="font-semibold text-mango underline underline-offset-4"
                      >
                        Show all sites
                      </button>
                    </>
                  )}
                </p>
              </div>
            }
          />
        </FullBleed>
      )}

      {/* Cards (re-laid out 7 Dec 2026): status on the photo, a larger map inset, chips and a sliding arrow; the photo
          wipes open as the card appears. With `featureFirst` (home page) the first card runs the full width with the
          photo across 7 of 12 columns, so the open site shows large. Home page only: on /locations the list under the
          map was removed (owner, 9 Dec 2026); each site's card opens from its dot on the map. */}
      {!filters && (
      <ul className="grid gap-8 md:grid-cols-2" data-reveal="stagger">
        {shown.map((a, i) => {
          const featured = featureFirst && i === 0;
          return (
            <li key={a.id} className={`grid ${featured ? "md:col-span-2" : ""}`}>
              <SiteCard area={a} index={i} featured={featured} CardHeading={CardHeading} />
            </li>
          );
        })}
      </ul>
      )}
      {!filters && hidden > 0 && (
        <div>
          <Link
            href="/locations"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-basalt px-5 font-semibold text-basalt transition-colors hover:bg-white"
          >
            See all the locations <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      )}
    </div>
  );
}

/**
 * One site's card: photo with its status and a small map of the approximate area, the place, a line, and "See the
 * site", whose link stretches over the whole card. Used in the list and, the same, over the 3D map when a dot is
 * chosen (owner, 9 Dec 2026).
 */
function SiteCard({
  area: a,
  index,
  featured = false,
  CardHeading,
}: {
  area: Area;
  index: number;
  featured?: boolean;
  CardHeading: "h2" | "h3";
}) {
  const open = a.status === "open";
  return (
    <article className="group relative cursor-pointer has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-lagoon lift zoom-img overflow-hidden rounded-2xl border border-slate/25 bg-white">
      <div className={`flex h-full flex-col ${featured ? "md:flex-row" : ""}`}>
        <figure
          className={`img-wipe relative m-0 ${CROP.card} shrink-0 overflow-hidden bg-tide ${featured ? "md:w-7/12" : ""}`}
          style={{ "--i": index } as CSSProperties}
        >
          <span className="img-wipe-inner absolute inset-0">
            <Image
              src={areaImage(a.image)}
              alt=""
              fill
              sizes={
                featured
                  ? "(min-width: 1920px) 1100px, (min-width: 768px) 58vw, 100vw"
                  : "(min-width: 1920px) 940px, (min-width: 768px) 50vw, 100vw"
              }
              className="object-cover"
              style={photoFocusStyle(areaImage(a.image), "card")}
            />
          </span>
          <span
            className={`absolute left-3 top-3 z-[2] rounded-full px-3 py-1 text-xs font-semibold ${
              open ? "bg-lagoon text-white" : "bg-white/95 text-basalt"
            }`}
          >
            {open ? "Open for inquiries" : "Planned area, not open yet"}
          </span>
          <figcaption className="absolute bottom-3 left-3 z-[2] rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
            Concept image
          </figcaption>
          {/* The site's own map as an inset on the photo (owner, 4 Dec: a map block under the text made the
            card too tall): its approximate area, built when the card scrolls into view. */}
          <div
            className={`absolute bottom-3 right-3 z-[2] overflow-hidden rounded-xl shadow-lg ring-2 ring-white ${
              featured ? "h-28 w-40 sm:h-32 sm:w-44" : "h-28 w-40"
            }`}
          >
            <AreaMap
              areas={[a]}
              mode="mini"
              className="min-h-0!"
              label={`Map of the general area of ${a.name}, ${a.province}. The exact spot is not shown.`}
            />
            <span className="pointer-events-none absolute left-1 top-1 z-[500] rounded bg-basalt/80 px-1.5 py-0.5 text-[10px] font-semibold text-shell">
              Approx. area
            </span>
          </div>
        </figure>
        <div className={`flex flex-1 flex-col gap-3 p-6 ${featured ? "md:justify-center md:p-10" : ""}`}>
          <p className="label-caps text-terrace">
            {a.province} &middot; {a.region}
          </p>
          <CardHeading className={featured ? "text-4xl sm:text-5xl" : "text-3xl"}>{a.name}</CardHeading>
          {/* The drive from the nearest city on every card (task 42, 10 Dec 2026), from areas.ts. */}
          <p className="font-semibold text-basalt">
            About {a.drive} from {a.from}
          </p>
          <p className={`text-basalt ${featured ? "text-lg" : ""}`}>{a.sentence}</p>
{/* Footer (7 Dec 2026, owner: a different design, same function): one full-width outline button that fills with
              Lagoon when the card is hovered or focused; its link still stretches over the whole card. */}
          <div className="mt-auto pt-2">
            <Link
              href={`/locations/${a.slug}`}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-lagoon px-5 font-semibold text-lagoon transition-colors duration-300 group-hover:bg-lagoon group-hover:text-white group-focus-within:bg-lagoon group-focus-within:text-white text-lg after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none"
            >
              See the site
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
