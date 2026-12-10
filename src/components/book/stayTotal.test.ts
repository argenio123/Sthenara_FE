import { describe, expect, it } from "vitest";
import { site } from "@/content/site";
import { known, pending, sample } from "@/content/types";
import { getCabinType } from "@/content/cabins";
import { cabinRates, countWeekendNights, quoteHeadline, quoteStay, type Rates } from "./stayTotal";

const confirmed: Rates = { nightlyFor2: known(5000), weekend: known(6000), extraGuest: known(500) };

describe("countWeekendNights", () => {
  it("counts Friday and Saturday nights", () => expect(countWeekendNights("2027-01-08", 2)).toBe(2)); // Fri, Sat
  it("counts none on weeknights", () => expect(countWeekendNights("2027-01-11", 3)).toBe(0)); // Mon-Wed
  it("counts across a week", () => expect(countWeekendNights("2027-01-11", 7)).toBe(2));
  it("handles a bad date", () => expect(countWeekendNights("", 2)).toBe(0));
});

describe("quoteStay", () => {
  it("prices 2 weeknights for 3 guests as in the card's example", () => {
    const q = quoteStay("2027-01-11", "2027-01-13", 3, confirmed)!;
    expect(q.total).toBe(11000);
    expect(quoteHeadline(q)).toBe("₱11,000 for 2 nights, 3 guests");
    expect(q.lines).toEqual([
      { label: "2 weeknights × ₱5,000", amount: 10000 },
      { label: "1 extra guest × ₱500 × 2 nights", amount: 1000 },
    ]);
    expect(q.sample).toBe(false);
  });
  it("uses the weekend rate for Friday and Saturday nights", () => {
    const q = quoteStay("2027-01-07", "2027-01-10", 2, confirmed)!; // Thu, Fri, Sat
    expect(q.weekdayNights).toBe(1);
    expect(q.weekendNights).toBe(2);
    expect(q.total).toBe(5000 + 2 * 6000);
    expect(q.lines[1].label).toBe("2 Friday or Saturday nights × ₱6,000");
  });
  it("charges no extra-guest fee for 1 or 2 guests", () => {
    expect(quoteStay("2027-01-11", "2027-01-12", 1, confirmed)!.total).toBe(5000);
    expect(quoteStay("2027-01-11", "2027-01-12", 2, confirmed)!.lines).toHaveLength(1);
  });
  it("prices 4 guests on a weekend night", () =>
    expect(quoteStay("2027-01-08", "2027-01-09", 4, confirmed)!.total).toBe(6000 + 2 * 500));
  it("flags a sample rate", () => {
    const q = quoteStay("2027-01-11", "2027-01-12", 2, { ...confirmed, nightlyFor2: sample(5000, "rate", 5) })!;
    expect(q.sample).toBe(true);
    expect(q.decision).toBe(5);
  });
  it("ignores a sample rate it does not use", () =>
    expect(quoteStay("2027-01-11", "2027-01-12", 2, { ...confirmed, weekend: sample(6000, "w", 5) })!.sample).toBe(false));
  it("gives no total while a needed rate is pending", () =>
    expect(quoteStay("2027-01-11", "2027-01-12", 3, { ...confirmed, extraGuest: pending("fee", 5) })).toBeNull());
  it("gives no total without valid dates", () => expect(quoteStay("2027-01-12", "2027-01-11", 2, confirmed)).toBeNull());
  it("works on the site's own rates, marked as samples", () => {
    const q = quoteStay("2027-01-11", "2027-01-13", 3, site.rates);
    expect(q).not.toBeNull();
    expect(q!.sample).toBe(true);
  });
});

describe("cabinRates", () => {
  it("prices a chosen cabin from its own rate, with the site's weekend step", () => {
    const panorama = getCabinType("panorama")!;
    const q = quoteStay("2027-01-07", "2027-01-09", 2, cabinRates(panorama, confirmed))!; // Thu, Fri
    expect(q.total).toBe(6000 + 7000);
    expect(q.sample).toBe(true);
  });
});
