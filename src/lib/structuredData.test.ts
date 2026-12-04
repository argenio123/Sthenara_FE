import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JsonLd } from "@/components/ui/JsonLd";
import { cabinTypes, cabinTypesConfirmed } from "@/content/cabins";
import { exampleReviews, reviews, type Review } from "@/content/reviews";
import { getLocation, site } from "@/content/site";
import { shownValue } from "@/content/types";
import { ORGANIZATION_ID, accommodationId, cabinJsonLd, locationJsonLd, lodgingId, toIsoTime } from "./structuredData";

const open = getLocation("first-site")!;
const planned = getLocation("itogon-pines")!;
const cabin = (slug: string) => cabinTypes.find((c) => c.slug === slug)!;
const json = (v: unknown) => JSON.parse(JSON.stringify(v));

describe("toIsoTime", () => {
  it.each([
    ["2 PM", "14:00"],
    ["11 AM", "11:00"],
    ["12 PM", "12:00"],
    ["12 AM", "00:00"],
    ["2:30 pm", "14:30"],
    ["14:00", "14:00"],
  ])("%s → %s", (input, out) => expect(toIsoTime(input)).toBe(out));
  it.each(["noon", "13 PM", "25:00", "", undefined])("refuses %s", (input) => expect(toIsoTime(input)).toBeUndefined());
});

describe("LodgingBusiness on a location page (confirmed facts only, the default)", () => {
  const data = json(locationJsonLd(open, { samples: false }));

  it("describes the open site with what is confirmed", () => {
    expect(data).toMatchObject({
      "@context": "https://schema.org",
      "@type": "LodgingBusiness",
      "@id": lodgingId("first-site"),
      name: site.brand.name,
      parentOrganization: { "@id": ORGANIZATION_ID },
      address: { "@type": "PostalAddress", addressCountry: "PH" },
      currenciesAccepted: "PHP",
    });
  });

  it("leaves every sample out, so no placeholder reaches a search engine", () => {
    for (const key of ["telephone", "email", "priceRange", "description", "checkinTime", "checkoutTime", "petsAllowed", "numberOfRooms", "paymentAccepted"]) {
      expect(data).not.toHaveProperty(key);
    }
    expect(data.address).not.toHaveProperty("addressRegion");
    const text = JSON.stringify(data);
    for (const f of [site.contact.phone, site.contact.email, open.name, open.sentence]) expect(text).not.toContain(String(shownValue(f)));
    if (!cabinTypesConfirmed) expect(data).not.toHaveProperty("containsPlace");
  });

  it("gives a planned area none: it is not open", () => {
    expect(locationJsonLd(planned, { samples: false })).toBeNull();
    expect(locationJsonLd(planned, { samples: true })).toBeNull();
  });

  it("rates from published reviews only, never the examples", () => {
    expect(exampleReviews.some((r) => r.site === "first-site")).toBe(true);
    if (reviews.length === 0) expect(data).not.toHaveProperty("aggregateRating");
    const real: Review[] = [
      { id: "REV-A", site: "first-site", cabin: "gable", stayed: "2026-11", rating: 5, name: "A", text: "x" },
      { id: "REV-B", site: "first-site", cabin: "gable", stayed: "2026-10", rating: 4, name: "B", text: "x" },
    ];
    expect(json(locationJsonLd(open, { samples: false, reviews: real })).aggregateRating).toEqual({
      "@type": "AggregateRating",
      ratingValue: 4.5,
      reviewCount: 2,
      bestRating: 5,
      worstRating: 1,
    });
  });
});

describe("with samples switched on (validator checks only)", () => {
  const data = json(locationJsonLd(open, { samples: true }));

  it("fills every property from the samples", () => {
    expect(data).toMatchObject({
      name: "Sthenara Tanay Ridge",
      address: { addressRegion: "Rizal", addressCountry: "PH" },
      priceRange: "From ₱5,000 per night for 2",
      checkinTime: "14:00",
      checkoutTime: "11:00",
      numberOfRooms: 6,
    });
    expect(data.containsPlace.map((p: { "@id": string }) => p["@id"]).sort()).toEqual(
      cabinTypes.filter((c) => c.sites.includes("first-site")).map((c) => accommodationId(c.slug)).sort(),
    );
  });

  it("puts a cabin at an open site inside that site's LodgingBusiness", () => {
    const graph = json(cabinJsonLd(cabin("gable"), { samples: true }))["@graph"];
    const unit = graph.find((n: { "@type": string }) => n["@type"] === "Accommodation");
    expect(unit).toMatchObject({
      "@id": accommodationId("gable"),
      name: "The Gable",
      floorSize: { unitCode: "MTK", value: cabin("gable").areaSqm },
      containedInPlace: [{ "@id": lodgingId("first-site") }],
    });
    expect(graph.filter((n: { "@type": string }) => n["@type"] === "LodgingBusiness")).toHaveLength(1);
  });

  it("gives a cabin at no open site the cabin only", () => {
    const graph = json(cabinJsonLd(cabin("barrel"), { samples: true }))["@graph"];
    expect(graph).toHaveLength(1);
    expect(graph[0]["@type"]).toBe("Accommodation");
    expect(graph[0]).not.toHaveProperty("containedInPlace");
  });
});

describe("cabin type pages (confirmed facts only)", () => {
  it("shows the open site's LodgingBusiness, and no cabin details while they are samples", () => {
    const graph = json(cabinJsonLd(cabin("gable"), { samples: false }))["@graph"];
    expect(graph.map((n: { "@type": string }) => n["@type"])).toEqual(cabinTypesConfirmed ? ["Accommodation", "LodgingBusiness"] : ["LodgingBusiness"]);
  });

  it("says nothing for a cabin at no open site while its details are samples", () => {
    if (!cabinTypesConfirmed) expect(cabinJsonLd(cabin("barrel"), { samples: false })).toBeNull();
  });
});

describe("JSON-LD rendering", () => {
  it("escapes < so no value can close the script tag", () => {
    const html = renderToStaticMarkup(createElement(JsonLd, { data: { name: "</script><b>" } }));
    expect(html).toContain('type="application/ld+json"');
    expect(html).not.toContain("</script><b>");
    expect(html).toContain("\\u003c/script>");
  });

  it("is on the location page, the cabin type page and the layout", () => {
    const src = (p: string) => readFileSync(path.join(process.cwd(), "src", p), "utf8");
    expect(src("app/locations/[site]/page.tsx")).toContain("<JsonLd data={locationJsonLd(location)} />");
    expect(src("app/the-cabin/[type]/page.tsx")).toContain("<JsonLd data={cabinJsonLd(cabin)} />");
    expect(src("app/layout.tsx")).toContain("<JsonLd data={organizationJsonLd} />");
  });
});
