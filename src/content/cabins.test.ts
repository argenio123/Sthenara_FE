import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cabinImage, cabinTypes, towImages } from "./cabins";
import { getLocation } from "./site";
import { areas } from "./areas";

const publicFile = (url: string) => join(process.cwd(), "public", url);

describe("cabin types", () => {
  it("has unique slugs", () => expect(new Set(cabinTypes.map((c) => c.slug)).size).toBe(cabinTypes.length));

  it("points every picture at a real file", () => {
    for (const id of [...cabinTypes.flatMap((c) => c.images), ...towImages]) expect(existsSync(publicFile(cabinImage(id)))).toBe(true);
  });

  it("lists only real location pages, and every site has at least one type", () => {
    for (const c of cabinTypes) for (const slug of c.sites) expect(getLocation(slug)).toBeDefined();
    for (const a of areas) expect(cabinTypes.some((c) => c.sites.includes(a.slug))).toBe(true);
  });

  it("is always a cabin on wheels, and a cabin over 3.5 tonnes is not towed by a pickup", () => {
    for (const c of cabinTypes) {
      expect(c.axles).toBeGreaterThanOrEqual(2);
      if (c.weightT > 3.5) expect(c.towedBy.toLowerCase()).toContain("light truck");
      else expect(c.towedBy.toLowerCase()).toContain("pickup");
    }
  });

  it("draws every floor plan inside its own cabin: rooms cover the length with no gaps, door, windows and axles fit", () => {
    for (const c of cabinTypes) {
      const { zones, door, deck, windows, axles, loft } = c.plan;
      expect(zones[0].from).toBe(0);
      expect(zones[zones.length - 1].to).toBeCloseTo(c.lengthM, 5);
      zones.slice(1).forEach((z, i) => expect(z.from).toBeCloseTo(zones[i].to, 5));
      expect(door.at - deck / 2).toBeGreaterThanOrEqual(0);
      expect(door.at + deck / 2).toBeLessThanOrEqual(c.lengthM);
      for (const w of windows) expect(w.to).toBeLessThanOrEqual(c.lengthM);
      expect(axles).toHaveLength(c.axles);
      for (const a of axles) expect(a).toBeLessThan(c.lengthM);
      if (loft) expect(loft.to).toBeLessThanOrEqual(c.lengthM);
    }
  });

  it("gives each cabin a floor plan of its own", () => {
    const shapes = cabinTypes.map((c) => JSON.stringify(c.plan));
    expect(new Set(shapes).size).toBe(cabinTypes.length);
  });
});
