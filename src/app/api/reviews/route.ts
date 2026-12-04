import { MAX_BODY_CHARS, clientIp, createRateLimiter } from "@/lib/inquiryStore";
import { handleReview } from "@/lib/reviewStore";

// Writes to the local disk, so it must run on Node, never at build time.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** At most 3 reviews per 10 minutes from one IP (in memory; resets on restart). */
const allow = createRateLimiter({ limit: 3, windowMs: 10 * 60_000 });

/**
 * POST /api/reviews: { site, cabin, stayed: "YYYY-MM", rating: 1-5, text, name, proof, consent: true }
 * 201 { ok: true, reference } · 400/413 { ok: false, errors } · 429/500 { ok: false, error }
 * Each review is appended to data/reviews.jsonl as pending; it is shown on the site only after it is checked.
 */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_CHARS * 4) {
    return Response.json({ ok: false, errors: { text: "This review is too long. Shorten it." } }, { status: 413 });
  }
  try {
    const raw = await request.text();
    const { status, body } = await handleReview(raw, clientIp(request.headers), { allow });
    return Response.json(body, { status });
  } catch (err) {
    console.error("review could not be saved", err);
    return Response.json({ ok: false, error: "The review could not be saved." }, { status: 500 });
  }
}
