import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { nextRadioIndex, radioTabIndex } from "./radioKeys";

const src = (p: string) => readFileSync(path.join(process.cwd(), "src", p), "utf8");

describe("radio group keyboard (accessibility pass, 4 Dec 2026)", () => {
  it("moves with the arrow keys, wrapping round, and jumps with Home and End", () => {
    expect(nextRadioIndex("ArrowRight", 0, 4)).toBe(1);
    expect(nextRadioIndex("ArrowDown", 3, 4)).toBe(0);
    expect(nextRadioIndex("ArrowLeft", 0, 4)).toBe(3);
    expect(nextRadioIndex("ArrowUp", 2, 4)).toBe(1);
    expect(nextRadioIndex("Home", 2, 4)).toBe(0);
    expect(nextRadioIndex("End", 0, 4)).toBe(3);
    expect(nextRadioIndex("Enter", 1, 4)).toBeNull();
    expect(nextRadioIndex("ArrowRight", -1, 4)).toBe(1);
  });

  it("gives Tab focus to the selected option only, or the first when none is", () => {
    expect([0, 1, 2].map((i) => radioTabIndex(i, 1))).toEqual([-1, 0, -1]);
    expect([0, 1, 2].map((i) => radioTabIndex(i, -1))).toEqual([0, -1, -1]);
  });

  it.each(["components/gift/GiftForm.tsx", "components/groups/GroupFacts.tsx"])("%s uses it on its radio group", (file) => {
    const s = src(file);
    expect(s).toContain("radioKeyDown(e,");
    expect(s).toContain("tabIndex={radioTabIndex(");
  });

  it("keeps the group packages a valid list", () => {
    expect(src("components/groups/GroupFacts.tsx")).toContain('<li key={p.name} role="none">');
  });
});

describe("other fixes from the pass", () => {
  it("puts h2 card titles straight under the h1 on /locations and /the-cabin", () => {
    expect(src("app/locations/page.tsx")).toContain("<LocationsExplorer headingLevel={2} />");
    expect(src("app/the-cabin/page.tsx")).toContain("<CabinTypeCard cabin={c} headingLevel={2} />");
  });

  it("shows a clear outline on the /locations filter while it has focus", () => {
    // The cells share StayBar's cell style (stayCell), the filter's dropdowns included.
    expect(src("components/book/StayBar.tsx")).toContain("focus-within:outline-lagoon");
    expect(src("components/locations/LocationsExplorer.tsx")).toContain("stayCell(compact)");
  });

  it("keeps the hero fade strong enough for 4.5:1 behind the words", () => {
    expect(src("components/home/Hero.tsx")).toContain("md:via-basalt/65");
  });
});
