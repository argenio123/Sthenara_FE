import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { site } from "@/content/site";
import { shownValue } from "@/content/types";

const read = (rel: string) => readFileSync(path.join(process.cwd(), rel), "utf8");
const included = read("src/components/cabin/WhatsIncluded.tsx");

describe("What's included (cabin type pages, 9 Dec 2026)", () => {
  it("is the foot of the \"On wheels\" section on every cabin type page (one section, 9 Dec 2026)", () => {
    expect(read("src/app/the-cabin/[type]/page.tsx")).toMatch(/Built on a trailer, towed by truck[\s\S]*<\/figure>\s*<\/div>\s*<WhatsIncluded \/>\s*<\/div>\s*<\/section>/);
    expect(included).not.toContain("<section");
  });

  it("finds all four things in the cabin inventory, so each has its detail", () => {
    const lines = shownValue(site.cabin.inventory) ?? [];
    for (const match of [/linen|towel/i, /soap|shampoo/i, /pot|pan|plates|cutlery/i, /water/i]) expect(lines.some((l) => match.test(l)), String(match)).toBe(true);
    expect(included.match(/\{ key: "/g)?.length).toBe(4);
  });

  it("is plain information: no link, button, or hover effect", () => {
    expect(included).not.toMatch(/<Link|<a |<button|href=|onClick|hover:|lift|group-/);
  });
});
