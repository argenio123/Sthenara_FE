/**
 * Server side of POST /api/inquiries: checks an inquiry, gives it a short reference,
 * and appends it as one JSON line to data/inquiries.jsonl at the repo root.
 * The file path is a parameter so tests never write into the real data folder.
 */
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { site } from "@/content/site";
import { getCabinType } from "@/content/cabins";
import {
  FIELD_LIMITS,
  MAX_STAY_GUESTS,
  STAY_GUESTS_ERROR,
  todayInManila,
  validateEnquiry,
  type EnquiryErrors,
  type InquiryPayload,
  type InquiryType,
} from "./enquiry";

/**
 * Where inquiries are saved: data/inquiries.jsonl, or the file named by INQUIRIES_FILE (the end-to-end tests point it
 * at a throwaway file, so test inquiries never land among real ones).
 */
export const DEFAULT_INQUIRIES_FILE = process.env.INQUIRIES_FILE
  ? path.resolve(process.env.INQUIRIES_FILE)
  : path.join(process.cwd(), "data", "inquiries.jsonl");

/** Largest request body the API reads, in characters. */
export const MAX_BODY_CHARS = 8_000;

/** /groups: a sanity cap only, not a fact. The real group limit is site.groups.maxGuests. */
export const MAX_GROUP_GUESTS = 60;

export type InquiryRecord = InquiryPayload & { reference: string; receivedAt: string };

/** No 0/O, 1/I/L, so a guest can read the code out over the phone. */
const REF_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/** "STH-7K2Q" (reviews use the prefix "REV") */
export function makeReference(random: () => number = Math.random, prefix: string = "STH"): string {
  let s = "";
  for (let i = 0; i < 4; i++) s += REF_ALPHABET[Math.floor(random() * REF_ALPHABET.length) % REF_ALPHABET.length];
  return `${prefix}-${s}`;
}

type Parsed = { ok: true; inquiry: InquiryPayload } | { ok: false; errors: EnquiryErrors & { type?: string } };

const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Checks an untrusted request body. Unknown keys are dropped; text is trimmed and capped. */
export function parseInquiry(body: unknown, today: string = todayInManila()): Parsed {
  if (!body || typeof body !== "object") return { ok: false, errors: { type: "Send the inquiry as JSON." } };
  const b = body as Record<string, unknown>;
  const type: InquiryType | null = b.type === "stay" || b.type === "group" ? b.type : null;
  const guests = typeof b.guests === "number" ? b.guests : typeof b.guests === "string" ? Number(b.guests) : NaN;
  const message = str(b.message).trim();
  const cabinSlug = str(b.cabin).trim();
  const cabin = cabinSlug ? getCabinType(cabinSlug) : undefined;
  const candidate = {
    site: str(b.site).trim(),
    ...(cabin ? { cabin: cabin.slug } : {}),
    checkIn: str(b.checkIn).trim(),
    checkOut: str(b.checkOut).trim(),
    guests: Number.isFinite(guests) ? guests : 0,
    name: str(b.name),
    contact: str(b.contact),
    ...(message ? { message } : {}),
  };
  const errors: EnquiryErrors & { type?: string } = validateEnquiry(candidate, {
    today,
    maxGuests:
      type === "group"
        ? { n: MAX_GROUP_GUESTS, error: `For more than ${MAX_GROUP_GUESTS} guests, message us directly.` }
        : cabin
          ? { n: Math.min(cabin.maxGuests, MAX_STAY_GUESTS), error: `The ${cabin.name} takes up to ${Math.min(cabin.maxGuests, MAX_STAY_GUESTS)} guests.` }
          : { n: MAX_STAY_GUESTS, error: STAY_GUESTS_ERROR },
  });
  if (cabinSlug && (!cabin || !cabin.sites.includes(candidate.site))) errors.cabin = "Pick a cabin at this site.";
  if (!type) errors.type = "Say whether this is a stay or a group inquiry.";
  if (candidate.site && !site.locations.some((l) => l.slug === candidate.site)) errors.site = "Pick a site.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    inquiry: {
      type: type as InquiryType,
      ...candidate,
      name: candidate.name.trim().slice(0, FIELD_LIMITS.name),
      contact: candidate.contact.trim().slice(0, FIELD_LIMITS.contact),
    },
  };
}

/** Appends one record as one JSON line, creating the folder if needed. */
export async function appendJsonLine(record: object, file: string): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await appendFile(file, JSON.stringify(record) + "\n", "utf8");
}

/** Appends one inquiry as one JSON line, creating the folder if needed. */
export async function appendInquiry(record: InquiryRecord, file: string = DEFAULT_INQUIRIES_FILE): Promise<void> {
  await appendJsonLine(record, file);
}

/** Naive in-memory limiter: at most `limit` hits per key in any `windowMs`. Resets when the server restarts. */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>();
  return function allow(key: string, now: number = Date.now()): boolean {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    // Keep the map small: drop keys with no recent hits.
    if (hits.size > 5_000) {
      for (const [k, ts] of hits) if (ts.every((t) => now - t >= windowMs)) hits.delete(k);
    }
    return true;
  };
}

/** The caller's IP from the proxy headers, or "unknown". */
export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim() || "unknown";
  return headers.get("x-real-ip")?.trim() || "unknown";
}

type HandleDeps = {
  file?: string;
  today?: string;
  now?: Date;
  allow?: (key: string) => boolean;
  random?: () => number;
};

export type HandleResult = { status: number; body: Record<string, unknown> };

/** The whole POST, minus the HTTP plumbing, so it can be tested with a temp file. */
export async function handleInquiry(rawBody: string, ip: string, deps: HandleDeps = {}): Promise<HandleResult> {
  if (deps.allow && !deps.allow(ip)) {
    return { status: 429, body: { ok: false, error: "Too many inquiries. Wait a minute, then try again." } };
  }
  if (rawBody.length > MAX_BODY_CHARS) {
    return { status: 413, body: { ok: false, errors: { message: "This inquiry is too long. Shorten the message." } } };
  }
  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return { status: 400, body: { ok: false, errors: { type: "Send the inquiry as JSON." } } };
  }
  const parsed = parseInquiry(json, deps.today);
  if (!parsed.ok) return { status: 400, body: { ok: false, errors: parsed.errors } };
  const reference = makeReference(deps.random);
  const record: InquiryRecord = {
    reference,
    receivedAt: (deps.now ?? new Date()).toISOString(),
    ...parsed.inquiry,
  };
  await appendInquiry(record, deps.file);
  return { status: 201, body: { ok: true, reference } };
}
