import { describe, expect, it } from "vitest";
import { site } from "@/content/site";
import { known, pending } from "@/content/types";
import { validateEnquiry } from "@/lib/enquiry";
import {
  MAX_GUESTS,
  addDays,
  chosenCabin,
  maxGuestsFor,
  plannedAreaFromQuery,
  checkOutMin,
  datesLabel,
  emptyValues,
  firstInvalid,
  formatDay,
  pickSite,
  siteLabel,
  stayFromQuery,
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
  it("shows a sample name plainly while sample marks are hidden", () => expect(siteLabel(site.locations[0])).toBe("Tanay Ridge"));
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
  const today = { today: "2026-12-02" };
  it("passes validation when filled in", () => expect(validateEnquiry(toEnquiry(filled), today)).toEqual({}));
  it("turns an empty guest count into an error", () =>
    expect(validateEnquiry(toEnquiry({ ...filled, guests: "" }), today).guests).toBe("Add at least 1 guest."));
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
  it("sets check-out at least a day after check-in", () =>
    expect(checkOutMin("2027-01-08", "2026-12-02")).toBe("2027-01-09"));
  it("never lets check-out be before tomorrow", () => expect(checkOutMin("2020-01-01", "2026-12-02")).toBe("2026-12-03"));
  it("uses tomorrow before a check-in is picked", () => expect(checkOutMin("", "2026-12-02")).toBe("2026-12-03"));
  it("is empty before today is known", () => expect(checkOutMin("", "")).toBe(""));
  it("caps a cabin at 4 guests", () => expect(MAX_GUESTS).toBe(4));
});

describe("stayFromQuery (the /locations stay bar's link to /book)", () => {
  const read = (q: string) => {
    const p = new URLSearchParams(q);
    return stayFromQuery((k) => p.get(k), ["first-site"]);
  };

  it("fills in the site, dates and guests from the link", () => {
    expect(read("site=first-site&checkIn=2027-01-08&checkOut=2027-01-10&guests=3")).toEqual({
      site: "first-site",
      cabin: "",
      checkIn: "2027-01-08",
      checkOut: "2027-01-10",
      guests: "3",
    });
  });

  it("drops what is malformed and keeps the defaults", () => {
    expect(read("site=nowhere&checkIn=2027-02-30&checkOut=soon&guests=9")).toEqual({
      site: "first-site",
      cabin: "",
      checkIn: "",
      checkOut: "",
      guests: "2",
    });
    expect(read("checkIn=2027-01-10&checkOut=2027-01-10").checkOut).toBe("");
    expect(read("guests=0").guests).toBe("2");
    expect(read("").guests).toBe("2");
  });

  it("carries a cabin from its Book button, with the cabin's own guest limit", () => {
    expect(read("cabin=gable").cabin).toBe("gable");
    expect(read("cabin=gable").site).toBe("first-site");
    expect(read("cabin=panorama&guests=4").guests).toBe("2"); // the Panorama sleeps 2
    expect(read("cabin=gable&guests=4").guests).toBe("4");
    expect(read("cabin=barrel").cabin).toBe(""); // only at planned areas
    expect(read("cabin=nothing").cabin).toBe("");
  });
});

describe("cabin limits and planned areas", () => {
  it("uses the cabin's own guest limit once one is chosen", () => {
    expect(maxGuestsFor(chosenCabin({ site: "first-site", cabin: "panorama" }))).toBe(2);
    expect(maxGuestsFor(chosenCabin({ site: "first-site", cabin: "gable" }))).toBe(4);
    expect(maxGuestsFor(chosenCabin({ site: "first-site", cabin: "" }))).toBe(MAX_GUESTS);
    expect(chosenCabin({ site: "first-site", cabin: "barrel" })).toBeUndefined();
  });

  it("reads only a planned area from ?area=", () => {
    const get = (q: string) => {
      const p = new URLSearchParams(q);
      return (k: string) => p.get(k);
    };
    expect(plannedAreaFromQuery(get("area=itogon-pines"))?.name).toBe("Itogon Pines");
    expect(plannedAreaFromQuery(get("area=first-site"))).toBeUndefined();
    expect(plannedAreaFromQuery(get(""))).toBeUndefined();
  });
});
