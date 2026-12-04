/**
 * Guest reviews (4 Dec 2026): the checks shared by the review form and POST /api/reviews.
 * A review is about one stay: an open site, a cabin type that stands there, and the month of the stay.
 * Nothing sent here is shown straight away; it is saved as pending and published only after it is checked
 * against a booking (src/content/reviews.ts holds the published ones).
 */
import { areas } from "@/content/areas";
import { cabinTypes } from "@/content/cabins";
import { SEND_ERRORS, readSendResponse, todayInManila, type SendResult } from "./enquiry";

export type ReviewPayload = {
  site: string;
  cabin: string;
  /** "YYYY-MM" */
  stayed: string;
  rating: number;
  text: string;
  /** The name shown with the review, e.g. "Maria S." */
  name: string;
  /** Booking reference, or the mobile or email used to book. Used to check the stay; never shown. */
  proof: string;
  consent: boolean;
};

export type ReviewErrors = Partial<Record<keyof ReviewPayload, string>>;

export const REVIEW_LIMITS = { textMin: 20, textMax: 1000, name: 60, proof: 120 } as const;

/** How far back a stay can be reviewed, in months (the current month included). */
export const REVIEW_MONTHS_BACK = 12;

export const RATING_WORDS = ["Poor", "Fair", "Good", "Very good", "Excellent"] as const;

/** Only sites guests can stay at can be reviewed. */
export const reviewableSites = () => areas.filter((a) => a.status === "open");

/** Cabin types that stand at a site. */
export const cabinsAt = (site: string) => cabinTypes.filter((c) => c.sites.includes(site));

/** The months a stay can be reviewed for, newest first: ["2026-12", "2026-11", ...]. */
export function stayMonths(today: string = todayInManila(), count: number = REVIEW_MONTHS_BACK): string[] {
  const [y, m] = today.split("-").map(Number);
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const total = y * 12 + (m - 1) - i;
    out.push(`${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`);
  }
  return out;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-11" → "November 2026" */
export function formatMonth(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return MONTHS[m - 1] ? `${MONTHS[m - 1]} ${y}` : ym;
}

export function validateReview(r: Partial<ReviewPayload>, today: string = todayInManila()): ReviewErrors {
  const e: ReviewErrors = {};
  const site = r.site ?? "";
  if (!reviewableSites().some((a) => a.slug === site)) e.site = "Choose the site you stayed at.";
  const cabin = cabinTypes.find((c) => c.slug === r.cabin);
  if (!cabin) e.cabin = "Choose the cabin you stayed in.";
  else if (!e.site && !cabin.sites.includes(site)) e.cabin = "That cabin is not at this site. Choose the one you stayed in.";
  if (!stayMonths(today).includes(r.stayed ?? "")) e.stayed = "Choose the month you stayed.";
  if (!Number.isInteger(r.rating) || (r.rating as number) < 1 || (r.rating as number) > 5) e.rating = "Choose a rating from 1 to 5 stars.";
  const text = (r.text ?? "").trim();
  if (text.length < REVIEW_LIMITS.textMin) e.text = `Write at least ${REVIEW_LIMITS.textMin} characters about your stay.`;
  else if (text.length > REVIEW_LIMITS.textMax) e.text = "Keep your review under 1,000 characters.";
  const name = (r.name ?? "").trim();
  if (!name) e.name = "Enter the name to show with your review.";
  else if (name.length > REVIEW_LIMITS.name) e.name = `Keep the name under ${REVIEW_LIMITS.name} characters.`;
  const proof = (r.proof ?? "").trim();
  if (!proof) e.proof = "Enter your booking reference, or the mobile or email you booked with.";
  else if (proof.length > REVIEW_LIMITS.proof) e.proof = `Keep this under ${REVIEW_LIMITS.proof} characters.`;
  if (r.consent !== true) e.consent = "Tick the box to confirm you stayed and let us show your review.";
  return e;
}

export const REVIEW_SEND_ERRORS = {
  network: "We could not reach Sthenara, so your review was not sent. Check your connection and try again.",
  tooMany: "Too many reviews from this connection. Wait a few minutes, then try again.",
  invalid: "Some details need a fix before this can be sent.",
  server: "Something went wrong on our side, so your review was not sent. Try again in a moment.",
} as const satisfies Record<keyof typeof SEND_ERRORS, string>;

/** Posts the review. Never throws: a failure comes back as a plain sentence. */
export async function sendReview(payload: ReviewPayload, fetchFn: typeof fetch = fetch): Promise<SendResult> {
  let res: Response;
  try {
    res = await fetchFn("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    return { ok: false, error: REVIEW_SEND_ERRORS.network };
  }
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return readSendResponse(res.status, body, REVIEW_SEND_ERRORS);
}
