import { site } from "@/content/site";
import { isKnown, type Fact } from "@/content/types";
import { formatNights } from "./format";

export type Enquiry = {
  site: string;
  /** Cabin type slug, when the guest picked one (task 46, 10 Dec 2026). */
  cabin?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  name: string;
  contact: string;
  message?: string;
};
export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;
/** "stay" comes from /book, "group" from /groups. Both post to /api/inquiries. */
export type InquiryType = "stay" | "group";
export type InquiryPayload = Enquiry & { type: InquiryType };
export type Handoff = {
  channel: "messenger" | "viber" | "email";
  label: string;
  href: string | null;
  pendingDecision: number | null;
};

/**
 * Most guests in one cabin on /book: the 2 the rate covers plus up to 2 on floor
 * mattresses. Mirrors the samples in site.cabin.sleeps and site.rates.extraGuest
 * (decision 4); site.ts has no number for it yet.
 */
export const MAX_STAY_GUESTS = 4;
export const STAY_GUESTS_ERROR = `A cabin takes up to ${MAX_STAY_GUESTS} guests. For more, ask about a group stay.`;

/** Longest text the forms and the API accept, per field. */
export const FIELD_LIMITS = { name: 100, contact: 120, message: 1000 } as const;

const DAY = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = Date.parse(checkIn);
  const b = Date.parse(checkOut);
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return 0;
  return Math.round((b - a) / DAY);
}

/** Today's date in the Philippines as "2026-12-02", the day the cabins run on. */
export function todayInManila(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** "2027-01-08" -> "Fri, Jan 8, 2027" (02-voice-rules date format). */
export function formatDay(iso: string): string {
  if (!ISO_DATE.test(iso)) return iso;
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

type ValidateOptions = {
  /** "YYYY-MM-DD"; dates before it are refused. Defaults to today in Manila. */
  today?: string;
  /** Most guests allowed, with the error to show above it. */
  maxGuests?: { n: number; error: string };
};

export const PAST_DATE_ERROR = "Pick a date from today on.";

export function validateEnquiry(e: Partial<Enquiry>, opts: ValidateOptions = {}): EnquiryErrors {
  const today = opts.today ?? todayInManila();
  const err: EnquiryErrors = {};
  if (!e.site) err.site = "Pick a site.";
  if (!e.checkIn) err.checkIn = "Pick a check-in date.";
  else if (!ISO_DATE.test(e.checkIn) || Number.isNaN(Date.parse(e.checkIn))) err.checkIn = "Pick a check-in date.";
  else if (e.checkIn < today) err.checkIn = PAST_DATE_ERROR;
  if (!e.checkOut) err.checkOut = "Pick a check-out date.";
  else if (!ISO_DATE.test(e.checkOut) || Number.isNaN(Date.parse(e.checkOut))) err.checkOut = "Pick a check-out date.";
  else if (e.checkOut < today) err.checkOut = PAST_DATE_ERROR;
  else if (e.checkIn && nightsBetween(e.checkIn, e.checkOut) === 0) err.checkOut = "Pick a check-out date after check-in.";
  if (!e.guests || e.guests < 1 || !Number.isInteger(e.guests)) err.guests = "Add at least 1 guest.";
  else if (opts.maxGuests && e.guests > opts.maxGuests.n) err.guests = opts.maxGuests.error;
  if (!e.name || !e.name.trim()) err.name = "Tell us your name.";
  else if (e.name.trim().length > FIELD_LIMITS.name) err.name = `Keep your name under ${FIELD_LIMITS.name} characters.`;
  if (!e.contact || !e.contact.trim()) err.contact = "Add a mobile number or email so we can reply.";
  else if (e.contact.trim().length > FIELD_LIMITS.contact)
    err.contact = `Keep this under ${FIELD_LIMITS.contact} characters.`;
  if (e.message && e.message.trim().length > FIELD_LIMITS.message)
    err.message = `Keep the message under ${FIELD_LIMITS.message} characters.`;
  return err;
}

export function buildEnquiryMessage(
  e: Enquiry,
  siteName: string,
  opening = "Hi Sthenara, I'd like to ask about a stay.",
  cabinName?: string,
): string {
  const lines = [
    opening,
    `Site: ${siteName}`,
    ...(cabinName ? [`Cabin: ${cabinName}`] : []),
    `Dates: ${formatDay(e.checkIn)} to ${formatDay(e.checkOut)} (${formatNights(nightsBetween(e.checkIn, e.checkOut))})`,
    `Guests: ${e.guests}`,
    `Name: ${e.name.trim()}`,
    `Contact: ${e.contact.trim()}`,
  ];
  if (e.message?.trim()) lines.push(`Message: ${e.message.trim()}`);
  return lines.join("\n");
}

function channel(
  name: Handoff["channel"],
  label: string,
  fact: Fact<string>,
  href: (v: string) => string,
): Handoff {
  return isKnown(fact)
    ? { channel: name, label, href: href(fact.value), pendingDecision: null }
    : { channel: name, label, href: null, pendingDecision: fact.decision };
}

/** Messenger cannot prefill text reliably, so the Book page also offers "Copy message". */
export function handoffs(message: string): Handoff[] {
  const c = site.contact;
  const text = encodeURIComponent(message);
  return [
    channel("messenger", "Send on Messenger", c.messengerPage, (v) => `https://m.me/${encodeURIComponent(v)}`),
    channel("viber", "Send on Viber", c.viberNumber, (v) => `viber://chat?number=${encodeURIComponent(v)}&draft=${text}`),
    channel("email", "Send by email", c.email, (v) => `mailto:${v}?subject=${encodeURIComponent("Stay inquiry")}&body=${text}`),
  ];
}

/* ---------- Sending to /api/inquiries ---------- */

export type SendResult = { ok: true; reference: string } | { ok: false; error: string };

export const SEND_ERRORS = {
  network:
    "We could not reach Sthenara, so your inquiry was not sent. Check your connection and try again, or copy the message and send it yourself.",
  tooMany: "Too many inquiries from this connection. Wait a minute, then try again.",
  invalid: "Some details need a fix before this can be sent. Press Edit and check them.",
  server:
    "Something went wrong on our side, so your inquiry was not sent. Try again in a moment, or copy the message and send it yourself.",
} as const;

/** Turns the API's status and JSON body into a reference or one plain sentence. */
export function readSendResponse(
  status: number,
  body: unknown,
  errors: Record<keyof typeof SEND_ERRORS, string> = SEND_ERRORS,
): SendResult {
  const b = (body && typeof body === "object" ? body : {}) as { ok?: unknown; reference?: unknown; errors?: unknown };
  if (status >= 200 && status < 300 && b.ok === true && typeof b.reference === "string") {
    return { ok: true, reference: b.reference };
  }
  if (status === 429) return { ok: false, error: errors.tooMany };
  if (status === 400 || status === 413) {
    const first =
      b.errors && typeof b.errors === "object"
        ? Object.values(b.errors as Record<string, unknown>).find((v) => typeof v === "string")
        : undefined;
    return { ok: false, error: typeof first === "string" ? `${errors.invalid} ${first}` : errors.invalid };
  }
  return { ok: false, error: errors.server };
}

/** Posts the inquiry. Never throws: a failure comes back as a plain sentence. */
export async function sendInquiry(payload: InquiryPayload, fetchFn: typeof fetch = fetch): Promise<SendResult> {
  let res: Response;
  try {
    res = await fetchFn("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    return { ok: false, error: SEND_ERRORS.network };
  }
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return readSendResponse(res.status, body);
}
