import { describe, expect, it } from "vitest";
import { getLocation, site } from "./site";
import { isKnown, isSample } from "./types";

/** Every fact still waiting on the owner: pending slots and tagged samples alike. */
function openFacts(): { decision: number; sample: boolean }[] {
  const found: { decision: number; sample: boolean }[] = [];
  const walk = (o: unknown) => {
    if (o && typeof o === "object") {
      if ("confirm" in o && "decision" in o)
        found.push({ decision: (o as { decision: number }).decision, sample: "sample" in o });
      else Object.values(o).forEach(walk);
    }
  };
  walk(site);
  return found;
}

describe("site content", () => {
  it("finds the placeholder location", () => expect(getLocation("first-site")?.slug).toBe("first-site"));
  it("returns undefined for an unknown slug", () => expect(getLocation("nope")).toBeUndefined());
  it("never states a rate the owner has not set", () => expect(isKnown(site.rates.nightlyFor2)).toBe(false));
  it("shows the unset nightly rate as a tagged sample", () => expect(isSample(site.rates.nightlyFor2)).toBe(true));
  it("never treats a sample contact as known", () =>
    Object.values(site.contact).forEach((c) => expect(isKnown(c)).toBe(false)));
  it("has at least one location, as static params require", () => expect(site.locations.length).toBeGreaterThan(0));
  it("keeps decision numbers between 1 and 11, for pending facts and samples", () => {
    const open = openFacts();
    expect(open.length).toBeGreaterThan(20);
    expect(open.every((f) => f.decision >= 1 && f.decision <= 11)).toBe(true);
  });
  it("counts samples among the facts still open", () =>
    expect(openFacts().filter((f) => f.sample).length).toBeGreaterThan(20));
  it("keeps every group package consistent: 2 guests per cabin, never more cabins than the site has", () => {
    const list = "sample" in site.groups.packageList ? site.groups.packageList.sample : [];
    const siteCabins = "sample" in site.locations[0].cabins ? site.locations[0].cabins.sample : 0;
    expect(list.length).toBeGreaterThan(1);
    for (const p of list) {
      expect(p.maxGuests).toBe(p.cabins * 2);
      expect(p.cabins).toBeLessThanOrEqual(siteCabins);
      expect(p.price).toBeGreaterThan(0);
    }
  });
});
