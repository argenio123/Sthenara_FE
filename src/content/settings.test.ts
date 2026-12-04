import { describe, expect, it } from "vitest";
import { cabinTypes } from "./cabins";
import { towableConcepts } from "./images";
import { getLocation } from "./site";
import { settings } from "./settings";

describe("place settings", () => {
  it("covers every concept-image setting once, with unique slugs", () => {
    const keys = new Set(towableConcepts.map((c) => c.setting));
    expect(new Set(settings.map((s) => s.key))).toEqual(keys);
    expect(new Set(settings.map((s) => s.slug)).size).toBe(settings.length);
  });

  it("links only to real sites, real cabin types and a hero image of its own setting", () => {
    for (const s of settings) {
      for (const slug of s.sites) expect(getLocation(slug)).toBeDefined();
      for (const slug of s.cabins) expect(cabinTypes.some((c) => c.slug === slug)).toBe(true);
      expect(towableConcepts.find((c) => c.id === s.hero)?.setting).toBe(s.key);
    }
  });
});
