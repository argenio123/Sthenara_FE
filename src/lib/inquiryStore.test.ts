import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PAST_DATE_ERROR } from "./enquiry";
import {
  DEFAULT_INQUIRIES_FILE,
  MAX_BODY_CHARS,
  appendInquiry,
  clientIp,
  createRateLimiter,
  handleInquiry,
  makeReference,
  parseInquiry,
} from "./inquiryStore";

const TODAY = "2026-12-02";
const good = {
  type: "stay",
  site: "first-site",
  checkIn: "2027-01-08",
  checkOut: "2027-01-10",
  guests: 3,
  name: " Ana ",
  contact: "0917 000 0000",
};

let dir: string;
let file: string;

beforeEach(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), "sth-inquiries-"));
  file = path.join(dir, "nested", "inquiries.jsonl");
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe("makeReference", () => {
  it("looks like STH-7K2Q", () => expect(makeReference()).toMatch(/^STH-[2-9A-HJKMNP-Z]{4}$/));
  it("never uses 0, O, 1, I or L", () => {
    for (let i = 0; i < 200; i++) expect(makeReference()).not.toMatch(/STH-.*[01OIL]/);
  });
  it("handles random() at its edges", () => {
    expect(makeReference(() => 0)).toBe("STH-2222");
    expect(makeReference(() => 0.9999999)).toBe("STH-ZZZZ");
  });
});

describe("parseInquiry", () => {
  it("accepts a good stay and trims the text", () => {
    const r = parseInquiry(good, TODAY);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.inquiry).toEqual({ ...good, name: "Ana" });
  });
  it("drops unknown keys", () => {
    const r = parseInquiry({ ...good, admin: true }, TODAY);
    expect(r.ok && "admin" in r.inquiry).toBe(false);
  });
  it("rejects a past check-in", () => {
    const r = parseInquiry({ ...good, checkIn: "2026-12-01" }, TODAY);
    expect(!r.ok && r.errors.checkIn).toBe(PAST_DATE_ERROR);
  });
  it("accepts check-in today", () => expect(parseInquiry({ ...good, checkIn: TODAY }, TODAY).ok).toBe(true));
  it("rejects a missing or unknown type", () => {
    const r = parseInquiry({ ...good, type: "vip" }, TODAY);
    expect(!r.ok && r.errors.type).toBeTruthy();
  });
  it("rejects an unknown site", () => {
    const r = parseInquiry({ ...good, site: "nowhere" }, TODAY);
    expect(!r.ok && r.errors.site).toBe("Pick a site.");
  });
  it("caps a stay at 4 guests", () => {
    const r = parseInquiry({ ...good, guests: 5 }, TODAY);
    expect(!r.ok && r.errors.guests).toMatch(/up to 4 guests/);
  });
  it("lets a group have more guests", () => expect(parseInquiry({ ...good, type: "group", guests: 12 }, TODAY).ok).toBe(true));
  it("rejects fractional guests", () => expect(parseInquiry({ ...good, guests: 2.5 }, TODAY).ok).toBe(false));
  it("rejects over-long fields", () => {
    const r = parseInquiry({ ...good, name: "a".repeat(101), message: "m".repeat(1001) }, TODAY);
    expect(!r.ok && r.errors.name).toBeTruthy();
    expect(!r.ok && r.errors.message).toBeTruthy();
  });
  it("rejects a non-object", () => expect(parseInquiry("hi", TODAY).ok).toBe(false));
  it("rejects a malformed date", () => {
    const r = parseInquiry({ ...good, checkIn: "next friday" }, TODAY);
    expect(!r.ok && r.errors.checkIn).toBe("Pick a check-in date.");
  });
});

describe("appendInquiry", () => {
  it("creates the folder and appends one JSON line per inquiry", async () => {
    const rec = { ...good, type: "stay" as const, reference: "STH-AAAA", receivedAt: "2026-12-02T00:00:00.000Z" };
    await appendInquiry(rec, file);
    await appendInquiry({ ...rec, reference: "STH-BBBB" }, file);
    const lines = (await readFile(file, "utf8")).trim().split("\n");
    expect(lines).toHaveLength(2);
    expect(JSON.parse(lines[1]).reference).toBe("STH-BBBB");
  });
  it("defaults to data/inquiries.jsonl at the repo root", () =>
    expect(DEFAULT_INQUIRIES_FILE.replace(/\\/g, "/")).toMatch(/\/data\/inquiries\.jsonl$/));
});

describe("handleInquiry", () => {
  it("saves a good inquiry and returns its reference", async () => {
    const r = await handleInquiry(JSON.stringify(good), "1.2.3.4", { file, today: TODAY, now: new Date("2026-12-02T03:00:00Z") });
    expect(r.status).toBe(201);
    expect(r.body.ok).toBe(true);
    const saved = JSON.parse((await readFile(file, "utf8")).trim());
    expect(saved).toMatchObject({ reference: r.body.reference, receivedAt: "2026-12-02T03:00:00.000Z", name: "Ana", type: "stay" });
    expect(saved).not.toHaveProperty("ip");
  });
  it("returns field errors and saves nothing for a bad inquiry", async () => {
    const r = await handleInquiry(JSON.stringify({ ...good, checkIn: "2020-01-01" }), "ip", { file, today: TODAY });
    expect(r.status).toBe(400);
    expect(r.body.errors).toMatchObject({ checkIn: PAST_DATE_ERROR });
    await expect(readFile(file, "utf8")).rejects.toThrow();
  });
  it("refuses bad JSON", async () => expect((await handleInquiry("{", "ip", { file, today: TODAY })).status).toBe(400));
  it("refuses an oversized body", async () =>
    expect((await handleInquiry("x".repeat(MAX_BODY_CHARS + 1), "ip", { file, today: TODAY })).status).toBe(413));
  it("answers 429 when the limiter says no", async () =>
    expect((await handleInquiry(JSON.stringify(good), "ip", { file, today: TODAY, allow: () => false })).status).toBe(429));
});

describe("createRateLimiter", () => {
  it("allows N per window per key, then frees up", () => {
    const allow = createRateLimiter({ limit: 2, windowMs: 60_000 });
    expect(allow("a", 0)).toBe(true);
    expect(allow("a", 1)).toBe(true);
    expect(allow("a", 2)).toBe(false);
    expect(allow("b", 2)).toBe(true);
    expect(allow("a", 60_001)).toBe(true);
  });
});

describe("clientIp", () => {
  it("takes the first forwarded address", () =>
    expect(clientIp(new Headers({ "x-forwarded-for": "9.9.9.9, 10.0.0.1" }))).toBe("9.9.9.9"));
  it("falls back to x-real-ip, then unknown", () => {
    expect(clientIp(new Headers({ "x-real-ip": "8.8.8.8" }))).toBe("8.8.8.8");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
