import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const src = (p: string) => readFileSync(join(process.cwd(), "src", p), "utf8");

/** Data Privacy Act (RA 10173), decision 17: every form that collects personal data carries the notice. */
describe("privacy notice", () => {
  it.each(["components/book/EnquiryForm.tsx", "components/groups/GroupEnquiryForm.tsx", "components/host/HostInquiryForm.tsx", "components/gift/GiftForm.tsx", "components/reviews/ReviewForm.tsx"])(
    "%s shows the privacy notice",
    (file) => expect(src(file)).toContain("<PrivacyNote"),
  );

  it("links the privacy page from the footer and the sitemap", () => {
    expect(src("components/layout/Footer.tsx")).toContain('href: "/privacy"');
    expect(src("app/sitemap.ts")).toContain('"/privacy"');
  });
});
