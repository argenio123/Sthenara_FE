import { areas } from "@/content/areas";
import { cabinTypes } from "@/content/cabins";
import { pager } from "./pager";

/** Where "View all cabin types" goes: the list of types on /the-cabin. */
export const ALL_CABINS_HREF = "/the-cabin#types";
/** Where "View all locations" goes. */
export const ALL_LOCATIONS_HREF = "/locations";

/** Previous and next cabin type, in the order of cabinTypes (owner, 4 Dec 2026). */
export const cabinNav = (slug: string) =>
  pager(slug, {
    items: cabinTypes,
    key: (c) => c.slug,
    link: (c) => ({ title: `The ${c.name}`, href: `/the-cabin/${c.slug}` }),
    noun: "cabin",
    all: { href: ALL_CABINS_HREF, label: "All cabins", title: "View all cabin types" },
  });

/** Previous and next location page, in the order of /locations (areas.ts; owner, 4 Dec 2026). */
export const locationNav = (slug: string) =>
  pager(slug, {
    items: areas,
    key: (a) => a.slug,
    link: (a) => ({ title: a.name, href: `/locations/${a.slug}` }),
    noun: "location",
    all: { href: ALL_LOCATIONS_HREF, label: "All locations", title: "View all locations" },
  });
