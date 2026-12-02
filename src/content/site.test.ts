import { describe, expect, it } from "vitest";
import { getLocation, site } from "./site";
import { isKnown } from "./types";

describe("site content", () => {
  it("finds the placeholder location", () => expect(getLocation("first-site")?.slug).toBe("first-site"));
  it("returns undefined for an unknown slug", () => expect(getLocation("nope")).toBeUndefined());
  it("never states a rate the owner has not set", () => expect(isKnown(site.rates.nightlyFor2)).toBe(false));
  it("has at least one location, as static params require", () => expect(site.locations.length).toBeGreaterThan(0));
  it("keeps decision numbers between 1 and 11", () => {
    const pendings: number[] = [];
    const walk = (o: unknown) => {
      if (o && typeof o === "object") {
        if ("confirm" in o && "decision" in o) pendings.push((o as { decision: number }).decision);
        else Object.values(o).forEach(walk);
      }
    };
    walk(site);
    expect(pendings.length).toBeGreaterThan(20);
    expect(pendings.every((d) => d >= 1 && d <= 11)).toBe(true);
  });
});
