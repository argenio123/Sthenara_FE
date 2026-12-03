import { describe, expect, it } from "vitest";
import { areas, areaBySlug } from "./areas";
import { getLocation, site } from "./site";

describe("areas across the Philippines", () => {
  it("numbers the areas 1..n in order, with unique ids", () => {
    expect(areas.map((a) => a.n)).toEqual(areas.map((_, i) => i + 1));
    expect(new Set(areas.map((a) => a.id)).size).toBe(areas.length);
  });

  it("keeps every approximate centre inside the Philippines", () => {
    for (const a of areas) {
      expect(a.lat).toBeGreaterThan(4.5);
      expect(a.lat).toBeLessThan(21.5);
      expect(a.lng).toBeGreaterThan(116);
      expect(a.lng).toBeLessThan(127);
      expect(a.radius).toBeGreaterThanOrEqual(5000);
    }
  });

  it("gives every area its own page, with unique slugs", () => {
    expect(new Set(areas.map((a) => a.slug)).size).toBe(areas.length);
    for (const a of areas) expect(getLocation(a.slug)).toBeDefined();
    for (const l of site.locations) expect(areaBySlug(l.slug)).toBeDefined();
  });

  it("only lets open sites be booked; planned areas have pages but are not in the booking list", () => {
    for (const a of areas) {
      const bookable = site.locations.some((l) => l.slug === a.slug);
      expect(bookable).toBe(a.status === "open");
      if (a.status === "planned") expect(getLocation(a.slug)?.status).toBe("planned");
    }
  });

  it("fills every planned-area detail with a sample, never a confirmed fact", () => {
    for (const l of site.plannedLocations) {
      for (const key of ["cabins", "fromRate", "lastMile", "parking", "publicTransport", "pickup", "directions", "nearby", "food", "seasonDates"] as const) {
        expect("sample" in l[key] && !("value" in l[key])).toBe(true);
      }
    }
  });
});
