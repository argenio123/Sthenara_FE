import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { areas } from "@/content/areas";
import { cabinTypes } from "@/content/cabins";
import { exampleReviews, reviews, reviewsFor, reviewsOrExamples, summarize, type Review } from "@/content/reviews";
import { site } from "@/content/site";
import { isKnown } from "@/content/types";
import { REVIEW_SEND_ERRORS, cabinsAt, formatMonth, reviewableSites, sendReview, stayMonths, validateReview } from "./review";
import { handleReview, parseReview } from "./reviewStore";

const TODAY = "2026-12-04";
const good = {
  site: "first-site",
  cabin: "gable",
  stayed: "2026-11",
  rating: 5,
  text: "Quiet ridge, cool morning, and the cabin was spotless.",
  name: " Maria S. ",
  proof: "STH-7K2Q",
  consent: true,
};

describe("review checks", () => {
  it("lists the last 12 months, newest first, across a year end", () => {
    const m = stayMonths("2027-02-15");
    expect(m).toHaveLength(12);
    expect(m.slice(0, 3)).toEqual(["2027-02", "2027-01", "2026-12"]);
    expect(m[11]).toBe("2026-03");
  });

  it("formats a month for people", () => expect(formatMonth("2026-11")).toBe("November 2026"));

  it("only offers open sites, and cabins that stand there", () => {
    expect(reviewableSites().every((a) => a.status === "open")).toBe(true);
    expect(cabinsAt("first-site").map((c) => c.slug).sort()).toEqual(
      cabinTypes.filter((c) => c.sites.includes("first-site")).map((c) => c.slug).sort(),
    );
  });

  it("accepts a complete review", () => expect(validateReview(good, TODAY)).toEqual({}));

  it("names every missing field", () => {
    const e = validateReview({}, TODAY);
    expect(Object.keys(e).sort()).toEqual(["cabin", "consent", "name", "proof", "rating", "site", "stayed", "text"]);
  });

  it("refuses a planned area, a cabin not at the site, a future month and a short review", () => {
    expect(validateReview({ ...good, site: "itogon-pines" }, TODAY).site).toBeDefined();
    expect(validateReview({ ...good, cabin: "barrel" }, TODAY).cabin).toMatch(/not at this site/);
    expect(validateReview({ ...good, stayed: "2027-01" }, TODAY).stayed).toBeDefined();
    expect(validateReview({ ...good, stayed: "2025-11" }, TODAY).stayed).toBeDefined();
    expect(validateReview({ ...good, text: "Nice." }, TODAY).text).toBeDefined();
    expect(validateReview({ ...good, rating: 4.5 }, TODAY).rating).toBeDefined();
    expect(validateReview({ ...good, consent: false }, TODAY).consent).toBeDefined();
  });
});

describe("POST /api/reviews", () => {
  let dir: string;
  let file: string;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), "sthenara-reviews-"));
    file = path.join(dir, "reviews.jsonl");
  });
  afterEach(async () => rm(dir, { recursive: true, force: true }));

  it("saves a good review as pending with a REV reference", async () => {
    const r = await handleReview(JSON.stringify(good), "ip", { file, today: TODAY, now: new Date("2026-12-04T03:00:00Z"), random: () => 0 });
    expect(r.status).toBe(201);
    expect(r.body.reference).toBe("REV-2222");
    const saved = JSON.parse((await readFile(file, "utf8")).trim());
    expect(saved).toMatchObject({ status: "pending", name: "Maria S.", site: "first-site", rating: 5, receivedAt: "2026-12-04T03:00:00.000Z" });
  });

  it("drops unknown keys and refuses bad input without saving", async () => {
    expect(parseReview({ ...good, extra: "x" }, TODAY)).toMatchObject({ ok: true });
    const p = parseReview({ ...good, extra: "x" }, TODAY);
    expect(p.ok && "extra" in p.review).toBe(false);
    expect((await handleReview("{", "ip", { file, today: TODAY })).status).toBe(400);
    expect((await handleReview(JSON.stringify({ ...good, consent: "yes" }), "ip", { file, today: TODAY })).status).toBe(400);
    await expect(readFile(file, "utf8")).rejects.toThrow();
  });

  it("rate-limits", async () => {
    const r = await handleReview(JSON.stringify(good), "ip", { file, today: TODAY, allow: () => false });
    expect(r.status).toBe(429);
  });

  it("turns a failed request into a plain sentence", async () => {
    const r = await sendReview(good, (() => Promise.reject(new Error("offline"))) as unknown as typeof fetch);
    expect(r).toEqual({ ok: false, error: REVIEW_SEND_ERRORS.network });
  });
});

describe("published reviews", () => {
  const fixture: Review[] = [
    { id: "REV-A", site: "first-site", cabin: "gable", stayed: "2026-10", rating: 5, name: "A", text: "x" },
    { id: "REV-B", site: "first-site", cabin: "panorama", stayed: "2026-11", rating: 4, name: "B", text: "x" },
    { id: "REV-C", site: "first-site", cabin: "gable", stayed: "2026-09", rating: 2, name: "C", text: "x" },
  ];

  it("summarises the average and the 5-to-1 breakdown", () => {
    expect(summarize(fixture)).toEqual({ count: 3, average: 3.7, byStars: [1, 1, 0, 1, 0] });
    expect(summarize([])).toEqual({ count: 0, average: 0, byStars: [0, 0, 0, 0, 0] });
  });

  it("filters by site or cabin, newest stay first", () => {
    expect(reviewsFor({ site: "first-site" }, fixture).map((r) => r.id)).toEqual(["REV-B", "REV-A", "REV-C"]);
    expect(reviewsFor({ cabin: "gable" }, fixture).map((r) => r.id)).toEqual(["REV-A", "REV-C"]);
  });

  it("only holds reviews of a real open site and a cabin that stands there", () => {
    for (const r of reviews) {
      expect(reviewableSites().some((a) => a.slug === r.site)).toBe(true);
      expect(cabinsAt(r.site).some((c) => c.slug === r.cabin)).toBe(true);
      expect(r.id).toMatch(/^REV-/);
    }
  });

  it("keeps examples apart from real reviews, valid, and only where a stay is possible", () => {
    expect(exampleReviews.length).toBeGreaterThan(0);
    expect(reviews.some((r) => r.id.startsWith("EXAMPLE-"))).toBe(false);
    for (const r of exampleReviews) {
      expect(r.id).toMatch(/^EXAMPLE-/);
      expect(cabinsAt(r.site).some((c) => c.slug === r.cabin)).toBe(true);
    }
    expect(reviewsOrExamples({ site: "itogon-pines" }).list).toHaveLength(0);
    expect(reviewsOrExamples({ cabin: "barrel" }).list).toHaveLength(0);
  });

  it("shows examples only while there are no real reviews, and says so", () => {
    expect(reviewsOrExamples({ site: "first-site" }, [], fixture).examples).toBe(true);
    expect(reviewsOrExamples({ site: "first-site" }, fixture, exampleReviews)).toEqual({
      list: reviewsFor({ site: "first-site" }, fixture),
      examples: false,
    });
    expect(reviewsOrExamples("all", [], fixture).list.map((r) => r.id)).toEqual(["REV-B", "REV-A", "REV-C"]);
    const ui = readFileSync(path.join(process.cwd(), "src/components/reviews/Reviews.tsx"), "utf8");
    expect(ui).toContain("They are not from real guests");
    expect(ui).toContain("{example && <ExampleChip />}");
  });

  it("states the review policy as a sample until the owner confirms it (decision 7)", () => {
    expect(isKnown(site.policies.reviews)).toBe(false);
  });

  it("is shown on location pages and cabin type pages", () => {
    const src = (p: string) => readFileSync(path.join(process.cwd(), "src", p), "utf8");
    expect(src("app/locations/[site]/page.tsx")).toContain("<Reviews scope={{ site: location.slug }}");
    expect(src("app/the-cabin/[type]/page.tsx")).toContain("<Reviews scope={{ cabin: cabin.slug }}");
    expect(src("app/page.tsx")).toMatch(/<HomeReviews \/>\s*<BeforeYouGoLink \/>/);
  });
});

describe("the 30 example reviews (owner, 4 Dec 2026)", () => {
  it("are 30, each unique, at an open site in a cabin that stands there, and never in the future", () => {
    expect(exampleReviews).toHaveLength(30);
    expect(new Set(exampleReviews.map((r) => r.id)).size).toBe(30);
    expect(new Set(exampleReviews.map((r) => r.text)).size).toBe(30);
    for (const r of exampleReviews) {
      expect(cabinsAt(r.site).some((c) => c.slug === r.cabin)).toBe(true);
      expect(r.stayed <= TODAY.slice(0, 7)).toBe(true);
    }
  });

  it("are a believable mix, with a reply under every low rating", () => {
    const { average, byStars } = summarize(exampleReviews);
    expect(average).toBeGreaterThan(4);
    expect(average).toBeLessThan(4.8);
    expect(byStars[2] + byStars[3] + byStars[4]).toBeGreaterThan(0); // some 3, 2 or 1 stars
    for (const r of exampleReviews.filter((x) => x.rating <= 3)) expect(r.reply).toBeTruthy();
  });

  it("show six at a time on a page, with a button for the rest", () => {
    const ui = readFileSync(path.join(process.cwd(), "src/components/reviews/Reviews.tsx"), "utf8");
    expect(ui).toContain("<ShowMoreList");
  });
});

describe("waiting notes on planned areas (owner, 7 Dec 2026)", () => {
  const planned = areas.filter((a) => a.status === "planned");

  it("are 25 for every planned area, all different, and none for an open site", async () => {
    const { exampleWaitingNotes, waitingNotesFor } = await import("@/content/waiting");
    for (const a of planned) {
      const notes = waitingNotesFor(a.slug);
      expect(notes).toHaveLength(25);
      expect(new Set(notes.map((n) => n.text)).size).toBe(25);
      expect(new Set(notes.map((n) => n.name)).size).toBe(25);
    }
    for (const n of exampleWaitingNotes) {
      expect(planned.some((a) => a.slug === n.site)).toBe(true);
      expect(n.posted <= TODAY.slice(0, 7)).toBe(true);
    }
    expect(new Set(exampleWaitingNotes.map((n) => n.id)).size).toBe(exampleWaitingNotes.length);
    // Each note has its own AI portrait (owner, 7 Dec 2026).
    expect(new Set(exampleWaitingNotes.map((n) => n.photo)).size).toBe(exampleWaitingNotes.length);
    for (const n of exampleWaitingNotes) expect(readFileSync(path.join(process.cwd(), "public", n.photo)).length).toBeGreaterThan(1000);
  });

  it("are always labelled as examples, not real people", () => {
    const ui = readFileSync(path.join(process.cwd(), "src/components/reviews/Reviews.tsx"), "utf8");
    expect(ui).toContain("They are not from real people");
    expect(ui).toMatch(/Waiting to open<\/span>\s*<ExampleChip \/>/);
  });
});

describe("example reviewer photos (owner, 7 Dec 2026)", () => {
  it("give every example review its own AI portrait file, marked as an AI image on the page", () => {
    const photos = exampleReviews.map((r) => r.photo);
    expect(photos.every(Boolean)).toBe(true);
    expect(new Set(photos).size).toBe(exampleReviews.length);
    for (const p of photos) expect(readFileSync(path.join(process.cwd(), "public", p!)).length).toBeGreaterThan(1000);
    const ui = readFileSync(path.join(process.cwd(), "src/components/reviews/Reviews.tsx"), "utf8");
    expect(ui).toContain("their photos are AI images");
    expect(ui).toContain('title="AI-generated image"');
  });
});
