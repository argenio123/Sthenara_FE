import { describe, expect, it } from "vitest";
import { capitalize, formatNights, formatPeso } from "./format";

describe("formatPeso", () => {
  it("adds the peso sign and comma thousands", () => expect(formatPeso(5000)).toBe("₱5,000"));
  it("drops decimals", () => expect(formatPeso(12000.4)).toBe("₱12,000"));
});

describe("formatNights", () => {
  it("singular", () => expect(formatNights(1)).toBe("1 night"));
  it("plural", () => expect(formatNights(3)).toBe("3 nights"));
});

describe("capitalize", () => {
  it("capitalizes a fact that starts a line", () =>
    expect(capitalize("about 2 hours from Manila")).toBe("About 2 hours from Manila"));
  it("leaves an empty string alone", () => expect(capitalize("")).toBe(""));
});
