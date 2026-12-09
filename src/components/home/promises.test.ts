import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { site } from "@/content/site";
import { shownValue } from "@/content/types";

const read = (rel: string) => readFileSync(path.join(process.cwd(), rel), "utf8");
const promises = read("src/components/home/Promises.tsx");

describe('"How we look after you" (9 Dec 2026)', () => {
  it("shows on the home page and, compact, right above the form on /book", () => {
    expect(read("src/app/page.tsx")).toMatch(/<HowAStayWorks \/>[\s\S]*<Promises \/>[\s\S]*<HomeReviews \/>/);
    expect(read("src/app/book/page.tsx")).toMatch(/<Promises compact \/>[\s\S]*<EnquiryFormFromUrl \/>/);
    expect(promises).toContain("How we look after you");
  });

  it("takes each promise from the existing terms, never from a copied value", () => {
    for (const ref of ["p.weather", "site.contact.replyTime", "p.seniorPwd"]) expect(promises).toContain(`fact={${ref}}`);
    // The discount is the law, so its short form is written out, and only while the fact is known.
    expect(promises).toContain("isKnown(p.seniorPwd)");
    // The values themselves live in site.ts only, so a changed term changes the promise with it.
    for (const fact of [site.policies.weather, site.contact.replyTime]) {
      const value = shownValue(fact);
      expect(value).toBeTruthy();
      expect(promises).not.toContain(value as string);
    }
    expect(promises).not.toMatch(/same day|typhoon signal/i);
  });

  it("has four promises, each with an icon and a title", () => {
    expect(promises.match(/\{ key: "|key: "/g)?.length).toBe(4);
    expect(promises).toMatch(/title: "Nothing to pay to ask"/);
  });
});
