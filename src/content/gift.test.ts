import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cabinTypes } from "./cabins";
import { giftAmounts, giftTerms } from "./gift";

const src = (p: string) => readFileSync(join(process.cwd(), "src", p), "utf8");

describe("gift a stay", () => {
  it("offers four distinct, positive amounts in rising order", () => {
    const amounts = giftAmounts.map((g) => g.amount);
    expect(amounts).toHaveLength(4);
    expect(amounts.every((a) => a > 0)).toBe(true);
    expect(new Set(amounts).size).toBe(4);
    expect([...amounts].sort((a, b) => a - b)).toEqual(amounts);
  });

  it("names a real cabin type in every amount", () => {
    const names = cabinTypes.map((c) => c.name.replace(/^The /, ""));
    for (const g of giftAmounts) expect(names.some((n) => g.covers.includes(n))).toBe(true);
  });

  it("states the no-expiry rule of the Gift Check Act (RA 10962)", () => {
    expect(giftTerms.some((t) => t.includes("No expiry") && t.includes("RA 10962"))).toBe(true);
  });

  it("is linked from the footer and the sitemap", () => {
    expect(src("components/layout/Footer.tsx")).toContain('href: "/gift"');
    expect(src("app/sitemap.ts")).toContain('"/gift"');
  });
});
