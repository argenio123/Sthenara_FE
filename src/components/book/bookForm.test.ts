import { describe, expect, it } from "vitest";
import { site } from "@/content/site";
import { known, pending } from "@/content/types";
import { validateEnquiry } from "@/lib/enquiry";
import {
  addDays,
  datesLabel,
  emptyValues,
  firstInvalid,
  formatDay,
  pickSite,
  siteLabel,
  toEnquiry,
} from "./bookForm";

const filled = {
  ...emptyValues("first-site"),
  checkIn: "2027-01-08",
  checkOut: "2027-01-10",
  name: "Ana",
  contact: "0917 000 0000",
};

describe("datesLabel", () => {
  it("is plain until both dates are valid", () => expect(datesLabel("2027-01-08", "")).toBe("Dates"));
  it("shows the night count", () => expect(datesLabel("2027-01-08", "2027-01-10")).toBe("Dates (2 nights)"));
  it("uses the singular for one night", () => expect(datesLabel("2027-01-08", "2027-01-09")).toBe("Dates (1 night)"));
  it("ignores a check-out before check-in", () => expect(datesLabel("2027-01-10", "2027-01-08")).toBe("Dates"));
});

describe("siteLabel", () => {
  it("marks a sample name as a sample", () => expect(siteLabel(site.locations[0])).toBe("Tanay Ridge (sample name)"));
  it("names a pending site plainly", () =>
    expect(siteLabel({ ...site.locations[0], name: pending("name of the first site", 2) })).toBe(
      "First site (name to confirm)",
    ));
  it("uses the known name", () =>
    expect(siteLabel({ ...site.locations[0], name: known("Example site") })).toBe("Example site"));
});

describe("pickSite", () => {
  it("pre-selects ?site=", () => expect(pickSite("b", ["a", "b"])).toBe("b"));
  it("ignores an unknown slug", () => expect(pickSite("zzz", ["a", "b"])).toBe(""));
  it("chooses the only site", () => expect(pickSite(null, ["first-site"])).toBe("first-site"));
});

describe("toEnquiry", () => {
  it("passes validation when filled in", () => expect(validateEnquiry(toEnquiry(filled))).toEqual({}));
  it("turns an empty guest count into an error", () =>
    expect(validateEnquiry(toEnquiry({ ...filled, guests: "" })).guests).toBe("Add at least 1 guest."));
  it("drops a blank message", () => expect(toEnquiry({ ...filled, message: "  " })).not.toHaveProperty("message"));
});

describe("firstInvalid", () => {
  it("follows the order of the form", () =>
    expect(firstInvalid({ contact: "x", checkOut: "y", name: "z" })).toBe("checkOut"));
  it("is undefined with no errors", () => expect(firstInvalid({})).toBeUndefined());
});

describe("dates", () => {
  it("adds a day across a month end", () => expect(addDays("2027-01-31", 1)).toBe("2027-02-01"));
  it("returns empty for a bad date", () => expect(addDays("", 1)).toBe(""));
  it("formats a day for the summary", () => expect(formatDay("2027-01-08")).toBe("Fri, Jan 8, 2027"));
});
