import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { areas } from "@/content/areas";
import { cabinTypes } from "@/content/cabins";
import { ALL_CABINS_HREF, ALL_LOCATIONS_HREF, cabinNav, locationNav } from "./cabinNav";

const src = (p: string) => readFileSync(path.join(process.cwd(), "src", p), "utf8");

describe.each([
  {
    name: "cabin types",
    slugs: cabinTypes.map((c) => c.slug),
    nav: cabinNav,
    href: (slug: string) => `/the-cabin/${slug}`,
    all: { href: ALL_CABINS_HREF, label: "All cabins", title: "View all cabin types" },
    noun: "cabin",
  },
  {
    name: "locations",
    slugs: areas.map((a) => a.slug),
    nav: locationNav,
    href: (slug: string) => `/locations/${slug}`,
    all: { href: ALL_LOCATIONS_HREF, label: "All locations", title: "View all locations" },
    noun: "location",
  },
])("previous and next: $name", ({ slugs, nav, href, all, noun }) => {
  it("puts 'View all' on the left of the first page", () => {
    const { previous, next } = nav(slugs[0]);
    expect(previous).toEqual({ direction: "previous", ...all });
    expect(next).toMatchObject({ href: href(slugs[1]), label: `Next ${noun}`, rel: "next" });
  });

  it("puts 'View all' on the right of the last page", () => {
    const { previous, next } = nav(slugs[slugs.length - 1]);
    expect(previous).toMatchObject({ href: href(slugs[slugs.length - 2]), label: `Previous ${noun}`, rel: "prev" });
    expect(next).toEqual({ direction: "next", ...all });
  });

  it("links every middle page to its neighbours, in order", () => {
    for (let i = 1; i < slugs.length - 1; i++) {
      const { previous, next } = nav(slugs[i]);
      expect(previous.href).toBe(href(slugs[i - 1]));
      expect(next.href).toBe(href(slugs[i + 1]));
    }
  });
});

describe("where the bars are", () => {
  it("sends 'View all cabin types' to the list of types on /the-cabin", () => {
    expect(ALL_CABINS_HREF).toBe("/the-cabin#types");
    expect(src("app/the-cabin/page.tsx")).toContain('id="types"');
  });

  it("is under Other cabins on each cabin type page", () => {
    expect(src("app/the-cabin/[type]/page.tsx")).toContain("<Pager {...cabinNav(cabin.slug)}");
  });

  it("is at the end of each location page, in place of 'The cabin'", () => {
    const page = src("app/locations/[site]/page.tsx");
    expect(page).toContain("<Pager {...locationNav(location.slug)}");
    expect(page).not.toContain('title="The cabin"');
  });
});
