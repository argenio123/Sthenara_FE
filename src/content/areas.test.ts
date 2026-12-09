import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { adminRegionsOf, areas, areaBySlug, departureCities, describeRoute, routeFrom, routes, tripFor, tripLengthOf, type TripLength } from "./areas";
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

describe("departure cities (From Manila, From Cebu, ...)", () => {
  it("gives every area at least one route, from a listed city, with no unknown areas", () => {
    for (const a of areas) expect(routes[a.id]?.length ?? 0).toBeGreaterThan(0);
    expect(Object.keys(routes).every((id) => areas.some((a) => a.id === id))).toBe(true);
    for (const list of Object.values(routes)) {
      expect(new Set(list.map((r) => r.from)).size).toBe(list.length);
      for (const r of list) {
        expect(departureCities).toContain(r.from);
        expect(r.minutes).toBeGreaterThan(0);
        // A trip ends on the road: at most one flight or ferry, always first.
        expect(r.legs.slice(1).every((l) => l.by === "car" || l.by === "van")).toBe(true);
      }
    }
  });

  it("lets every city reach at least two areas, and Manila all of them", () => {
    for (const c of departureCities) expect(areas.filter((a) => routeFrom(a, c)).length).toBeGreaterThanOrEqual(2);
    expect(areas.every((a) => routeFrom(a, "Manila"))).toBe(true);
  });

  it("keeps each card's default drive time the same as that city's trip", () => {
    const city = { Manila: "Manila", "Cebu City": "Cebu", "Davao City": "Davao", "Cagayan de Oro": "Cagayan de Oro" } as const;
    for (const a of areas) {
      const c = city[a.from as keyof typeof city];
      if (!c) continue;
      const r = routeFrom(a, c);
      expect(r?.legs).toEqual([{ by: "car", time: a.drive }]);
    }
  });

  it("describes a trip in plain words", () => {
    const osmena = areas.find((a) => a.id === "osmena")!;
    expect(describeRoute(routeFrom(osmena, "Cebu")!)).toBe("About 3 to 4 hours by car");
    expect(describeRoute(routeFrom(osmena, "Manila")!)).toBe("Fly to Cebu (about 1.5 hours), then about 3 to 4 hours by car");
    const bilar = areas.find((a) => a.id === "bilar")!;
    expect(describeRoute(routeFrom(bilar, "Cebu")!)).toBe("Take the fast ferry to Tagbilaran (about 2 hours), then about 1 to 1.5 hours by car");
  });

  it("offers the filter on /locations and the home page (one shared explorer)", () => {
    const ui = readFileSync(path.join(process.cwd(), "src/components/locations/LocationsExplorer.tsx"), "utf8");
    expect(ui).toContain(`label="Island group"`);
    expect(ui).toContain(`label="Region"`);
    expect(ui).not.toContain(`label="How far"`);
  });
});

describe("Where (island groups and regions)", () => {
  it("lists every area's region under its own island group", () => {
    for (const a of areas) expect(adminRegionsOf[a.region]).toContain(a.adminRegion);
  });
  it("lists only regions that have an area", () => {
    for (const list of Object.values(adminRegionsOf)) for (const r of list) expect(areas.some((a) => a.adminRegion === r)).toBe(true);
  });
  it("puts each province in its official region", () => {
    const of = (province: string) => areas.find((a) => a.province === province)?.adminRegion;
    expect(of("Rizal")).toBe("CALABARZON");
    expect(of("Batangas")).toBe("CALABARZON");
    expect(of("Benguet")).toBe("Cordillera (CAR)");
    expect(of("Zambales")).toBe("Central Luzon");
    expect(of("Aurora")).toBe("Central Luzon");
    expect(of("Palawan")).toBe("MIMAROPA");
    expect(of("Cebu")).toBe("Central Visayas");
    expect(of("Bohol")).toBe("Central Visayas");
    expect(of("Bukidnon")).toBe("Northern Mindanao");
    expect(of("Davao del Sur")).toBe("Davao Region");
  });
});

describe("How far do you want to go? (trip lengths)", () => {
  const ids = (length: TripLength, city?: (typeof departureCities)[number]) =>
    areas.filter((a) => tripFor(a, city, length)).map((a) => a.id);

  it("sorts every listed trip into one length", () => {
    for (const list of Object.values(routes))
      for (const r of list) {
        const flies = r.legs.some((l) => l.by === "flight");
        expect(tripLengthOf(r)).toBe(flies ? "flight" : r.minutes <= 180 ? "near" : "half-day");
      }
  });

  it("finds the right sites from Manila", () => {
    expect(ids("near", "Manila")).toEqual(["tanay", "nasugbu"]);
    expect(ids("half-day", "Manila")).toEqual(["itogon", "liwliwa", "baler"]);
    expect(ids("flight", "Manila")).toEqual(["el-nido", "osmena", "bilar", "dahilayan", "marilog"]);
  });

  it("with no city, counts a site when any listed city is that far", () => {
    expect(ids("near")).toEqual(["tanay", "itogon", "nasugbu", "dahilayan", "marilog"]);
    expect(tripFor(areas.find((a) => a.id === "itogon")!, undefined, "near")?.from).toBe("Baguio");
  });

  it("offers the finder on /locations only, as part of the one filter bar", () => {
    const home = readFileSync(path.join(process.cwd(), "src/components/home/FirstSite.tsx"), "utf8");
    const page = readFileSync(path.join(process.cwd(), "src/app/locations/page.tsx"), "utf8");
    const ui = readFileSync(path.join(process.cwd(), "src/components/locations/LocationsExplorer.tsx"), "utf8");
    expect(home).toContain("filters={false}");
    expect(page).not.toContain("filters={false}");
    expect(ui).toContain("How far do you want to go?");
    // The "How far" dropdown was taken out of the filter (owner, 9 Dec 2026); the trip lengths stay in the data.
    expect(ui).not.toContain(`label="How far"`);
  });
});
