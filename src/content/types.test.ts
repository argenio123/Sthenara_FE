import { describe, expect, it } from "vitest";
import { isKnown, isPending, isSample, known, pending, sample } from "./types";

describe("fact kinds", () => {
  it("treats a known fact as known", () => expect(isKnown(known("x"))).toBe(true));
  it("never treats a sample as known", () => expect(isKnown(sample("x", "what x is", 4))).toBe(false));
  it("never treats a pending fact as known", () => expect(isKnown(pending("what x is", 4))).toBe(false));
  it("recognizes a sample", () => expect(isSample(sample(5000, "nightly rate", 5))).toBe(true));
  it("does not call a known or pending fact a sample", () => {
    expect(isSample(known("x"))).toBe(false);
    expect(isSample(pending("what x is", 4))).toBe(false);
  });
  it("calls only a fact with no value and no sample pending", () => {
    expect(isPending(pending("what x is", 4))).toBe(true);
    expect(isPending(sample("x", "what x is", 4))).toBe(false);
    expect(isPending(known("x"))).toBe(false);
  });
  it("keeps the sample's confirm text and decision number", () =>
    expect(sample("2 guests", "how many guests the cabin sleeps", 4)).toEqual({
      sample: "2 guests",
      confirm: "how many guests the cabin sleeps",
      decision: 4,
    }));
});
