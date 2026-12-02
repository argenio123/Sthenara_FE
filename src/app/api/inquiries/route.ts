import { MAX_BODY_CHARS, clientIp, createRateLimiter, handleInquiry } from "@/lib/inquiryStore";

// Writes to the local disk, so it must run on Node, never at build time.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** At most 5 inquiries per minute from one IP (in memory; resets on restart). */
const allow = createRateLimiter({ limit: 5, windowMs: 60_000 });

/**
 * POST /api/inquiries: { type: "stay" | "group", site, checkIn, checkOut, guests, name, contact, message? }
 * 201 { ok: true, reference } · 400/413 { ok: false, errors } · 429/500 { ok: false, error }
 * Each inquiry is appended to data/inquiries.jsonl at the repo root.
 */
export async function POST(request: Request) {
  // Refuse an oversized body before reading it (4 bytes per character at most in UTF-8).
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_CHARS * 4) {
    return Response.json({ ok: false, errors: { message: "This inquiry is too long. Shorten the message." } }, { status: 413 });
  }
  try {
    const raw = await request.text();
    const { status, body } = await handleInquiry(raw, clientIp(request.headers), { allow });
    return Response.json(body, { status });
  } catch (err) {
    console.error("inquiry could not be saved", err);
    return Response.json({ ok: false, error: "The inquiry could not be saved." }, { status: 500 });
  }
}
