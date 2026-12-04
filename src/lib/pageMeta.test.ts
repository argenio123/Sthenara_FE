import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { cabinTypes } from "@/content/cabins";
import { locationPages } from "@/content/site";
import {
  DESCRIPTION_MAX,
  areaFor,
  cabinDescription,
  cabinShareCard,
  fitDescription,
  locationDescription,
  locationShareCard,
} from "./pageMeta";
import { shareImageBytes } from "./shareImage";

const descriptions = [...locationPages.map(locationDescription), ...cabinTypes.map(cabinDescription)];

describe("meta descriptions", () => {
  it("drops optional parts from the end until it fits", () => {
    expect(fitDescription(["A."], ["B.", "C."], 6)).toBe("A. B.");
    expect(fitDescription(["A."], ["B.", "C."], 100)).toBe("A. B. C.");
    expect(fitDescription(["A long required part."], ["B."], 5)).toBe("A long required part.");
  });

  it("gives every location page and cabin type page its own description, within 160 characters", () => {
    expect(new Set(descriptions).size).toBe(descriptions.length);
    for (const d of descriptions) {
      expect(d.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
      expect(d.length).toBeGreaterThan(70);
    }
  });

  it("names the place, and says a planned area is not open yet", () => {
    for (const l of locationPages) {
      const d = locationDescription(l);
      expect(d).toContain(areaFor(l)!.name);
      expect(d.includes("not open yet")).toBe(l.status === "planned");
    }
    for (const c of cabinTypes) expect(cabinDescription(c)).toContain(`The ${c.name}`);
  });

  it("is used by both pages", () => {
    const src = (p: string) => readFileSync(path.join(process.cwd(), "src", p), "utf8");
    expect(src("app/locations/[site]/page.tsx")).toContain("locationDescription(location)");
    expect(src("app/the-cabin/[type]/page.tsx")).toContain("description: cabinDescription(c)");
  });
});

describe("share images", () => {
  const cards = [...locationPages.map((l) => locationShareCard(l)!), ...cabinTypes.map(cabinShareCard)];

  it("has a card, its own alt text and a JPEG photo for every page", () => {
    expect(cards.every(Boolean)).toBe(true);
    expect(new Set(cards.map((c) => c.alt)).size).toBe(cards.length);
    for (const c of cards) {
      expect(existsSync(path.join(process.cwd(), `assets/og/towable-${c.photo}.jpg`))).toBe(true);
      expect(c.alt).toMatch(/Concept image/i);
    }
  });

  it("labels the photo as a concept image on the picture itself", () => {
    expect(readFileSync(path.join(process.cwd(), "src/lib/shareImage.tsx"), "utf8")).toContain("Concept image");
  });

  it("renders a real 1200×630 JPEG, not a blank one, small enough for messaging apps", async () => {
    const sharp = (await import("sharp")).default;
    for (const card of [locationShareCard(locationPages[0])!, cabinShareCard(cabinTypes[0])]) {
      const jpg = await shareImageBytes(card);
      const meta = await sharp(jpg).metadata();
      expect(meta.format).toBe("jpeg");
      expect([meta.width, meta.height]).toEqual([1200, 630]);
      expect(jpg.length).toBeGreaterThan(40_000); // a blank card is a few KB
      expect(jpg.length).toBeLessThan(300_000);
    }
  }, 30_000);
});
