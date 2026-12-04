import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const src = (p: string) => readFileSync(path.join(process.cwd(), "src", p), "utf8");

/** Owner, 4 Dec 2026: the whole cabin and location card opens its page, not just the button. */
describe("whole-card links", () => {
  it.each([
    ["components/cabin/CabinTypeCard.tsx", "See the cabin"],
    ["components/locations/LocationsExplorer.tsx", "See the site"],
  ])("%s stretches its one link over the card", (file, label) => {
    const s = src(file);
    // The card is the positioned box the link's ::after layer fills, and it shows the keyboard focus outline.
    expect(s).toMatch(/<article className="group relative cursor-pointer has-\[a:focus-visible\]:outline/);
    expect(s).toContain("after:absolute after:inset-0 after:z-10 after:content-['']");
    // Still one link per card, so keyboards and screen readers get one stop.
    const card = s.slice(s.indexOf("<article"), s.indexOf("</article>"));
    expect(card.match(/<Link\b/g)).toHaveLength(1);
    expect(card).toContain(label);
  });
});
