import type { Location } from "@/content/site";
import { isKnown, isSample } from "@/content/types";
import { showSampleMarks } from "@/components/ui/ToConfirm";
import { MAX_STAY_GUESTS, STAY_GUESTS_ERROR, nightsBetween, type Enquiry, type EnquiryErrors } from "@/lib/enquiry";
import { formatNights } from "@/lib/format";

export { formatDay } from "@/lib/enquiry";

/** Most guests in one cabin (see MAX_STAY_GUESTS). */
export const MAX_GUESTS = MAX_STAY_GUESTS;
export const MAX_GUESTS_ERROR = STAY_GUESTS_ERROR;

/** What the Book form holds while the guest types (every input is a string). */
export type FormValues = {
  site: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  name: string;
  contact: string;
  message: string;
};

export type FieldKey = keyof FormValues;


/** Field order on the page; the first invalid one in this order gets focus. */
export const FIELD_ORDER: FieldKey[] = ["site", "checkIn", "checkOut", "guests", "name", "contact", "message"];

/** DOM id of each field's control. */
export const fieldId = (key: FieldKey) => `book-${key}`;

export function emptyValues(site: string): FormValues {
  return { site, checkIn: "", checkOut: "", guests: "2", name: "", contact: "", message: "" };
}

export function toEnquiry(v: FormValues): Enquiry {
  const guests = Number.parseInt(v.guests, 10);
  const message = v.message.trim();
  return {
    site: v.site,
    checkIn: v.checkIn,
    checkOut: v.checkOut,
    guests: Number.isNaN(guests) ? 0 : guests,
    name: v.name,
    contact: v.contact,
    ...(message ? { message } : {}),
  };
}

export function firstInvalid(errors: EnquiryErrors): FieldKey | undefined {
  return FIELD_ORDER.find((k) => Boolean(errors[k]));
}

/** "Dates", or "Dates (2 nights)" once both dates are valid. Shown in small caps. */
export function datesLabel(checkIn: string, checkOut: string): string {
  const n = nightsBetween(checkIn, checkOut);
  return n > 0 ? `Dates (${formatNights(n)})` : "Dates";
}

/** "first-site" -> "First site" */
function humanize(slug: string): string {
  const words = slug.replace(/-+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** The site's name, a sample name marked as a sample, or a plain stand-in while the name is pending. */
export function siteLabel(loc: Location): string {
  if (isKnown(loc.name)) return loc.name.value;
  if (isSample(loc.name)) return showSampleMarks ? `${loc.name.sample} (sample name)` : loc.name.sample;
  return `${humanize(loc.slug)} (name to confirm)`;
}

/** Pre-select ?site= when it names a real site; with only one site, choose it. */
export function pickSite(param: string | null, slugs: string[]): string {
  if (param && slugs.includes(param)) return param;
  return slugs.length === 1 ? slugs[0] : "";
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** "2027-01-08" -> "2027-01-09" (UTC, so time zones never shift the day). */
export function addDays(iso: string, n: number): string {
  if (!ISO_DATE.test(iso)) return "";
  const t = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(t)) return "";
  return new Date(t + n * 86_400_000).toISOString().slice(0, 10);
}

/** Earliest check-out: the day after check-in, and never before tomorrow. "" until known. */
export function checkOutMin(checkIn: string, today: string): string {
  const options = [addDays(checkIn, 1), addDays(today, 1)].filter(Boolean).sort();
  return options[options.length - 1] ?? "";
}

/** The stay part of the form, which a link to /book can fill in. */
export type StayValues = Pick<FormValues, "site" | "checkIn" | "checkOut" | "guests">;

/**
 * Reads a link to /book (the stay bar on /locations, 9 Dec 2026): ?site=&checkIn=&checkOut=&guests=. Anything malformed
 * is dropped: a date that is not a real YYYY-MM-DD day, a check-out not after check-in, guests outside 1 to
 * MAX_GUESTS. Dates in the past are kept and caught by the form's own checks, so the guest sees why.
 */
export function stayFromQuery(get: (key: string) => string | null, slugs: string[]): StayValues {
  const date = (key: string) => {
    const v = get(key) ?? "";
    return v && addDays(v, 0) === v ? v : "";
  };
  const checkIn = date("checkIn");
  const out = date("checkOut");
  const checkOut = out && (!checkIn || out > checkIn) ? out : "";
  const g = Number.parseInt(get("guests") ?? "", 10);
  return {
    site: pickSite(get("site"), slugs),
    checkIn,
    checkOut,
    guests: g >= 1 && g <= MAX_GUESTS ? String(g) : "2",
  };
}
