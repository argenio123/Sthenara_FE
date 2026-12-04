/**
 * Meta descriptions and share-card text for the location and cabin type pages (4 Dec 2026): each page gets its own,
 * built from what the page itself shows (the same samples, since the page shows them too; robots.txt keeps search
 * engines out until the samples are replaced). Descriptions stay within 160 characters, the length search results
 * show: optional parts are dropped, last first, until it fits.
 */
import { areaBySlug, type Area } from "@/content/areas";
import type { CabinType } from "@/content/cabins";
import type { Location } from "@/content/site";
import { shownValue } from "@/content/types";
import { formatPeso } from "./format";

export const DESCRIPTION_MAX = 160;

/** The first parts always stay; later parts are dropped from the end until the whole fits. */
export function fitDescription(required: string[], optional: string[], max: number = DESCRIPTION_MAX): string {
  const parts = [...required, ...optional];
  while (parts.length > required.length && parts.join(" ").length > max) parts.pop();
  return parts.join(" ");
}

const sentenceCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The area behind a location page (every location page has one in areas.ts). */
export const areaFor = (location: Location): Area | undefined => areaBySlug(location.slug);

export function locationDescription(location: Location): string {
  const a = areaFor(location);
  if (!a) return "A Sthenara site in the Philippines: the area, how to get there, what is nearby and how to book a stay.";
  const rate = shownValue(location.fromRate);
  if (location.status === "planned") {
    return fitDescription(
      [`${a.name}, ${a.province}: a planned Sthenara area, not open yet.`, a.sentence],
      [`About ${a.drive} from ${a.from}.`, "Ask us about a cabin stay here."],
    );
  }
  return fitDescription(
    [`${a.name}, ${a.province}.`, a.sentence],
    [`About ${a.drive} from ${a.from}.`, ...(rate !== undefined ? [`Cabins on wheels from ${formatPeso(rate)} a night for 2.`] : [])],
  );
}

export function cabinDescription(c: CabinType): string {
  return fitDescription(
    [`The ${c.name}. ${c.tagline}`],
    [`Sleeps ${c.guests}, ${c.areaSqm} m².`, `From ${formatPeso(c.rate)} a night for 2.`, "On wheels, towed to the site by truck."],
  );
}

/** Text for a share image: a small line over the title, the title, and one line of key facts. */
export type ShareCard = { eyebrow: string; title: string; line: string; photo: string; alt: string };

export function locationShareCard(location: Location): ShareCard | undefined {
  const a = areaFor(location);
  if (!a) return undefined;
  const rate = shownValue(location.fromRate);
  const planned = location.status === "planned";
  return {
    eyebrow: `${a.province} · ${a.region}`,
    title: a.name,
    line: planned
      ? `Planned area, not open yet · About ${a.drive} from ${a.from}`
      : `About ${a.drive} from ${a.from}${rate !== undefined ? ` · From ${formatPeso(rate)} a night for 2` : ""}`,
    photo: a.image,
    alt: `${a.name}, ${a.province}: a Sthenara ${planned ? "planned area" : "cabin site"}. Concept image of a cabin on wheels.`,
  };
}

export function cabinShareCard(c: CabinType): ShareCard {
  return {
    eyebrow: "Cabin on wheels",
    title: `The ${c.name}`,
    line: `Sleeps ${c.guests} · ${c.areaSqm} m² · From ${formatPeso(c.rate)} a night for 2`,
    photo: c.images[0],
    alt: `The ${c.name}, a Sthenara cabin on wheels. ${sentenceCase(c.tagline)} Concept image.`,
  };
}
