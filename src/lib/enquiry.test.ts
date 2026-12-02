import { describe, expect, it } from "vitest";
import { site } from "@/content/site";
import { isSample } from "@/content/types";
import {
  PAST_DATE_ERROR,
  SEND_ERRORS,
  buildEnquiryMessage,
  formatDay,
  handoffs,
  nightsBetween,
  readSendResponse,
  sendInquiry,
  todayInManila,
  validateEnquiry,
} from "./enquiry";

const TODAY = { today: "2026-12-02" };

const ok = {
  site: "first-site",
  checkIn: "2027-01-08",
  checkOut: "2027-01-10",
  guests: 2,
  name: "Ana",
  contact: "0917 000 0000",
};

describe("nightsBetween", () => {
  it("counts nights", () => expect(nightsBetween("2027-01-08", "2027-01-10")).toBe(2));
  it("is 0 when check-out is not after check-in", () => expect(nightsBetween("2027-01-10", "2027-01-10")).toBe(0));
  it("is 0 for an invalid date", () => expect(nightsBetween("", "2027-01-10")).toBe(0));
});

describe("validateEnquiry", () => {
  it("accepts a complete enquiry", () => expect(validateEnquiry(ok, TODAY)).toEqual({}));
  it("asks for check-out after check-in", () =>
    expect(validateEnquiry({ ...ok, checkOut: "2027-01-07" }, TODAY).checkOut).toBe(
      "Pick a check-out date after check-in.",
    ));
  it("asks for a name", () => expect(validateEnquiry({ ...ok, name: " " }, TODAY).name).toBe("Tell us your name."));
  it("asks for at least one guest", () =>
    expect(validateEnquiry({ ...ok, guests: 0 }, TODAY).guests).toBe("Add at least 1 guest."));
  it("asks for a way to reply", () =>
    expect(validateEnquiry({ ...ok, contact: "" }, TODAY).contact).toBe("Add a mobile number or email so we can reply."));
  it("rejects a past check-in", () =>
    expect(validateEnquiry({ ...ok, checkIn: "2020-01-01" }, TODAY).checkIn).toBe(PAST_DATE_ERROR));
  it("rejects a past check-out", () =>
    expect(validateEnquiry({ ...ok, checkIn: "", checkOut: "2026-12-01" }, TODAY).checkOut).toBe(PAST_DATE_ERROR));
  it("accepts check-in today", () =>
    expect(validateEnquiry({ ...ok, checkIn: "2026-12-02", checkOut: "2026-12-03" }, TODAY)).toEqual({}));
  it("applies a guest limit when given", () =>
    expect(validateEnquiry({ ...ok, guests: 5 }, { ...TODAY, maxGuests: { n: 4, error: "Too many." } }).guests).toBe(
      "Too many.",
    ));
  it("caps the message length", () =>
    expect(validateEnquiry({ ...ok, message: "x".repeat(1001) }, TODAY).message).toMatch(/under 1000/));
});

describe("buildEnquiryMessage", () => {
  it("lists the stay in plain lines", () => {
    const m = buildEnquiryMessage(ok, "First site");
    expect(m).toContain("Site: First site");
    expect(m).toContain("Dates: Fri, Jan 8, 2027 to Sun, Jan 10, 2027 (2 nights)");
    expect(m).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(m).toContain("Guests: 2");
    expect(m).toContain("Name: Ana");
    expect(m).not.toContain("Message:");
  });
  it("adds the optional message", () =>
    expect(buildEnquiryMessage({ ...ok, message: "Arriving late" }, "First site")).toContain("Message: Arriving late"));
  it("uses a custom opening line", () =>
    expect(buildEnquiryMessage(ok, "First site", "Group enquiry").split("\n")[0]).toBe("Group enquiry"));
});

describe("handoffs", () => {
  it("returns three channels, disabled while contact details are only samples", () => {
    const h = handoffs("hello");
    expect(h.map((x) => x.channel)).toEqual(["messenger", "viber", "email"]);
    expect(h.every((x) => x.href === null && x.pendingDecision === 6)).toBe(true);
  });
  it("never builds a link from a sample Messenger page", () => {
    expect(isSample(site.contact.messengerPage)).toBe(true);
    expect(handoffs("hello").find((x) => x.channel === "messenger")?.href).toBeNull();
  });
});

describe("todayInManila", () => {
  it("uses Manila time, not UTC", () => expect(todayInManila(new Date("2026-12-01T17:00:00Z"))).toBe("2026-12-02"));
  it("pads month and day", () => expect(todayInManila(new Date("2027-03-04T02:00:00Z"))).toBe("2027-03-04"));
});

describe("formatDay", () => {
  it("formats a day", () => expect(formatDay("2027-01-08")).toBe("Fri, Jan 8, 2027"));
  it("leaves a bad date alone", () => expect(formatDay("soon")).toBe("soon"));
});

describe("readSendResponse", () => {
  it("returns the reference on success", () =>
    expect(readSendResponse(201, { ok: true, reference: "STH-7K2Q" })).toEqual({ ok: true, reference: "STH-7K2Q" }));
  it("explains a rate limit", () => expect(readSendResponse(429, {})).toEqual({ ok: false, error: SEND_ERRORS.tooMany }));
  it("passes on the first field error", () => {
    const r = readSendResponse(400, { ok: false, errors: { checkIn: PAST_DATE_ERROR } });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe(`${SEND_ERRORS.invalid} ${PAST_DATE_ERROR}`);
  });
  it("treats an odd body as a server problem", () =>
    expect(readSendResponse(200, "nope")).toEqual({ ok: false, error: SEND_ERRORS.server }));
  it("treats a 500 as a server problem", () =>
    expect(readSendResponse(500, null)).toEqual({ ok: false, error: SEND_ERRORS.server }));
});

describe("sendInquiry", () => {
  const payload = { ...ok, type: "stay" as const };
  it("posts JSON to /api/inquiries", async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    const fake = (async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ ok: true, reference: "STH-AAAA" }), { status: 201 });
    }) as unknown as typeof fetch;
    expect(await sendInquiry(payload, fake)).toEqual({ ok: true, reference: "STH-AAAA" });
    expect(calls[0].url).toBe("/api/inquiries");
    expect(JSON.parse(String(calls[0].init?.body))).toMatchObject({ type: "stay", guests: 2 });
  });
  it("says so in plain words when the network fails", async () => {
    const fail = (async () => {
      throw new TypeError("Failed to fetch");
    }) as unknown as typeof fetch;
    expect(await sendInquiry(payload, fail)).toEqual({ ok: false, error: SEND_ERRORS.network });
  });
  it("copes with a non-JSON error page", async () => {
    const html = (async () => new Response("<html>", { status: 502 })) as unknown as typeof fetch;
    expect(await sendInquiry(payload, html)).toEqual({ ok: false, error: SEND_ERRORS.server });
  });
});
