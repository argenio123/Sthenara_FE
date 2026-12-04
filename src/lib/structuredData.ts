/**
 * Accommodation structured data (schema.org, 4 Dec 2026) for the location pages and the cabin type pages.
 *
 * Search engines copy and cache this data, so it carries CONFIRMED FACTS ONLY by default, like the Organization block
 * in app/layout.tsx: a sample (a placeholder phone number, a draft rate, a planned cabin's size) is left out, and each
 * property fills in by itself once the owner confirms the fact (known(...) in content/site.ts, cabinTypesConfirmed in
 * content/cabins.ts). `samples: true` (NEXT_PUBLIC_STRUCTURED_DATA_SAMPLES=1) includes samples, for checking the
 * shape in a validator; never set it on the live site.
 *
 * - Open site → LodgingBusiness. A planned area is not open, so it gets none.
 * - Cabin type → Accommodation, inside the LodgingBusiness of each open site where it stands.
 * - aggregateRating comes from published reviews only, never from the example reviews.
 * - No images: the photos are concept images, captioned as concepts on the page, which a bare image URL cannot say.
 * - No geo: the site shows an approximate area only; the exact spot is sent before the stay (decision 8).
 */
import { cabinTypes, cabinTypesConfirmed, type CabinType } from "@/content/cabins";
import { reviews as publishedReviews, reviewsFor, summarize, type Review } from "@/content/reviews";
import { getLocation, site, type Location } from "@/content/site";
import { isKnown, isSample, type Fact } from "@/content/types";
import { formatPeso } from "./format";
import { SITE_URL } from "./siteUrl";

export type JsonLdNode = Record<string, unknown>;

export type StructuredOptions = {
  /** Include sample values (validator checks only). Default: the NEXT_PUBLIC_STRUCTURED_DATA_SAMPLES switch. */
  samples?: boolean;
  /** Published reviews to rate from (tests pass their own). */
  reviews?: Review[];
};

const samplesSwitch = () => process.env.NEXT_PUBLIC_STRUCTURED_DATA_SAMPLES === "1";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const lodgingId = (slug: string) => `${SITE_URL}/locations/${slug}#lodging`;
export const accommodationId = (slug: string) => `${SITE_URL}/the-cabin/${slug}#accommodation`;

/** A fact's value if it may be published: confirmed, or a sample when samples are switched on. */
function pick<T>(f: Fact<T>, samples: boolean): T | undefined {
  if (isKnown(f)) return f.value;
  if (samples && isSample(f)) return f.sample;
  return undefined;
}

/** "2 PM" → "14:00", "11:30 AM" → "11:30", "14:00" → "14:00"; anything else → undefined. */
export function toIsoTime(s: string | undefined): string | undefined {
  if (!s) return undefined;
  const m = s.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!m) return undefined;
  let h = Number(m[1]);
  const min = m[2] ?? "00";
  const ampm = m[3]?.toUpperCase();
  if (ampm) {
    if (h < 1 || h > 12) return undefined;
    h = (h % 12) + (ampm === "PM" ? 12 : 0);
  }
  if (h > 23 || Number(min) > 59) return undefined;
  return `${String(h).padStart(2, "0")}:${min}`;
}

/** Drops undefined values and empty objects or arrays, so the output only holds what is said. */
function compact(node: JsonLdNode): JsonLdNode {
  const out: JsonLdNode = {};
  for (const [k, v] of Object.entries(node)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) {
      if (v.length > 0) out[k] = v;
      continue;
    }
    if (v && typeof v === "object") {
      const inner = compact(v as JsonLdNode);
      if (Object.keys(inner).some((key) => !key.startsWith("@"))) out[k] = inner;
      continue;
    }
    out[k] = v;
  }
  return out;
}

function rating(list: Review[]): JsonLdNode | undefined {
  const { count, average } = summarize(list);
  if (count === 0) return undefined;
  return { "@type": "AggregateRating", ratingValue: average, reviewCount: count, bestRating: 5, worstRating: 1 };
}

const cabinsAllowed = (samples: boolean) => cabinTypesConfirmed || samples;

/** The cabin as a schema.org Accommodation, or null while its details are samples. */
export function accommodation(cabin: CabinType, opts: StructuredOptions = {}): JsonLdNode | null {
  const samples = opts.samples ?? samplesSwitch();
  if (!cabinsAllowed(samples)) return null;
  const guests = Number.parseInt(cabin.guests, 10);
  return compact({
    "@type": "Accommodation",
    "@id": accommodationId(cabin.slug),
    url: `${SITE_URL}/the-cabin/${cabin.slug}`,
    name: `The ${cabin.name}`,
    description: cabin.tagline,
    occupancy: Number.isFinite(guests) ? { "@type": "QuantitativeValue", value: guests } : undefined,
    floorSize: { "@type": "QuantitativeValue", value: cabin.areaSqm, unitCode: "MTK" },
    bed: cabin.beds,
    amenityFeature: [
      { "@type": "LocationFeatureSpecification", name: "Bathroom", value: cabin.bathroom },
      { "@type": "LocationFeatureSpecification", name: "Kitchen", value: cabin.kitchen },
      { "@type": "LocationFeatureSpecification", name: "Cooling", value: cabin.cooling },
    ],
  });
}

/** An open site as a schema.org LodgingBusiness, or null for a planned area. */
export function lodgingBusiness(location: Location, opts: StructuredOptions = {}): JsonLdNode | null {
  if (location.status === "planned") return null;
  const samples = opts.samples ?? samplesSwitch();
  const p = site.policies;
  const name = pick(location.name, samples);
  const rate = pick(location.fromRate, samples);
  const cabins = cabinsAllowed(samples) ? cabinTypes.filter((c) => c.sites.includes(location.slug)) : [];
  return compact({
    "@type": "LodgingBusiness",
    "@id": lodgingId(location.slug),
    url: `${SITE_URL}/locations/${location.slug}`,
    // Until the site's name is confirmed, the brand is the one name that is.
    name: name ? `${site.brand.name} ${name}` : site.brand.name,
    description: pick(location.sentence, samples),
    parentOrganization: { "@id": ORGANIZATION_ID, "@type": "Organization", name: site.brand.name },
    address: { "@type": "PostalAddress", addressRegion: pick(location.area, samples), addressCountry: "PH" },
    telephone: pick(site.contact.phone, samples),
    email: pick(site.contact.email, samples),
    priceRange: rate !== undefined ? `From ${formatPeso(rate)} per night for 2` : undefined,
    currenciesAccepted: "PHP",
    paymentAccepted: pick(p.payment, samples),
    checkinTime: toIsoTime(pick(p.checkIn, samples)),
    checkoutTime: toIsoTime(pick(p.checkOut, samples)),
    petsAllowed: pick(p.pets, samples),
    numberOfRooms: pick(location.cabins, samples),
    containsPlace: cabins.map((c) => ({ "@type": "Accommodation", "@id": accommodationId(c.slug), name: `The ${c.name}` })),
    aggregateRating: rating(reviewsFor({ site: location.slug }, opts.reviews ?? publishedReviews)),
  });
}

/** The location page's block, or null for a planned area. */
export function locationJsonLd(location: Location, opts: StructuredOptions = {}): JsonLdNode | null {
  const node = lodgingBusiness(location, opts);
  return node ? { "@context": "https://schema.org", ...node } : null;
}

/**
 * The cabin type page's block: the cabin (when its details may be published) and the LodgingBusiness of each open
 * site where it stands, linked both ways. Null when there is nothing to say: no open site and details still samples.
 */
export function cabinJsonLd(cabin: CabinType, opts: StructuredOptions = {}): JsonLdNode | null {
  const lodgings = cabin.sites
    .map((slug) => getLocation(slug))
    .filter((l): l is Location => l !== undefined)
    .map((l) => lodgingBusiness(l, opts))
    .filter((n): n is JsonLdNode => n !== null);
  const unit = accommodation(cabin, opts);
  const graph: JsonLdNode[] = [];
  if (unit) {
    const rated = rating(reviewsFor({ cabin: cabin.slug }, opts.reviews ?? publishedReviews));
    graph.push(
      compact({
        ...unit,
        containedInPlace: lodgings.map((l) => ({ "@id": l["@id"] })),
        aggregateRating: rated,
      }),
    );
  }
  graph.push(...lodgings);
  return graph.length > 0 ? { "@context": "https://schema.org", "@graph": graph } : null;
}
