/**
 * Server side of POST /api/reviews (4 Dec 2026): checks a review, gives it a short reference and appends it as one
 * JSON line to data/reviews.jsonl with status "pending". Nothing here publishes a review: the team checks it against
 * a booking first, then adds it to src/content/reviews.ts. The file path is a parameter so tests never touch real data.
 */
import path from "node:path";
import { todayInManila } from "./enquiry";
import { MAX_BODY_CHARS, appendJsonLine, makeReference } from "./inquiryStore";
import { REVIEW_LIMITS, validateReview, type ReviewErrors, type ReviewPayload } from "./review";

export const DEFAULT_REVIEWS_FILE = path.join(process.cwd(), "data", "reviews.jsonl");

export type ReviewRecord = ReviewPayload & { reference: string; receivedAt: string; status: "pending" };

type Parsed = { ok: true; review: ReviewPayload } | { ok: false; errors: ReviewErrors & { type?: string } };

const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Checks an untrusted request body. Unknown keys are dropped; text is trimmed. */
export function parseReview(body: unknown, today: string = todayInManila()): Parsed {
  if (!body || typeof body !== "object") return { ok: false, errors: { type: "Send the review as JSON." } };
  const b = body as Record<string, unknown>;
  const rating = typeof b.rating === "number" ? b.rating : typeof b.rating === "string" ? Number(b.rating) : NaN;
  const review: ReviewPayload = {
    site: str(b.site).trim(),
    cabin: str(b.cabin).trim(),
    stayed: str(b.stayed).trim(),
    rating,
    text: str(b.text).trim(),
    name: str(b.name).trim(),
    proof: str(b.proof).trim(),
    consent: b.consent === true,
  };
  const errors = validateReview(review, today);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, review: { ...review, text: review.text.slice(0, REVIEW_LIMITS.textMax) } };
}

type HandleDeps = { file?: string; today?: string; now?: Date; allow?: (key: string) => boolean; random?: () => number };

/** The whole POST, minus the HTTP plumbing, so it can be tested with a temp file. */
export async function handleReview(
  rawBody: string,
  ip: string,
  deps: HandleDeps = {},
): Promise<{ status: number; body: Record<string, unknown> }> {
  if (deps.allow && !deps.allow(ip)) {
    return { status: 429, body: { ok: false, error: "Too many reviews. Wait a few minutes, then try again." } };
  }
  if (rawBody.length > MAX_BODY_CHARS) {
    return { status: 413, body: { ok: false, errors: { text: "This review is too long. Shorten it." } } };
  }
  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return { status: 400, body: { ok: false, errors: { type: "Send the review as JSON." } } };
  }
  const parsed = parseReview(json, deps.today);
  if (!parsed.ok) return { status: 400, body: { ok: false, errors: parsed.errors } };
  const reference = makeReference(deps.random, "REV");
  const record: ReviewRecord = {
    reference,
    receivedAt: (deps.now ?? new Date()).toISOString(),
    status: "pending",
    ...parsed.review,
  };
  await appendJsonLine(record, deps.file ?? DEFAULT_REVIEWS_FILE);
  return { status: 201, body: { ok: true, reference } };
}
