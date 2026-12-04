import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { site } from "@/content/site";
import { isKnown } from "@/content/types";

const src = (p: string) => readFileSync(join(process.cwd(), "src", p), "utf8");

/** Senior citizen and PWD discount (RA 9994, RA 10754), decision 16: the law, shown wherever the price terms are. */
describe("senior citizen and PWD discount", () => {
  it("is a confirmed fact that states the 20% discount and cites both laws", () => {
    const fact = site.policies.seniorPwd;
    expect(isKnown(fact)).toBe(true);
    if (isKnown(fact)) {
      expect(fact.value).toContain("20%");
      expect(fact.value).toContain("RA 9994");
      expect(fact.value).toContain("RA 10754");
    }
  });

  it.each(["components/book/Summary.tsx", "components/book/TermsBox.tsx", "components/before/PolicyTable.tsx"])(
    "%s shows it",
    (file) => expect(src(file)).toContain("seniorPwd"),
  );
});
