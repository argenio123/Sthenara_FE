import { describe, expect, it } from "vitest";
import { isISODate, longDay, monthLabel, monthWeeks, sameDayMonthsOn, shiftDays, shiftMonths, shortDay, weekEnd, weekStart } from "./calendar";

describe("calendar (date picker maths)", () => {
  it("lays a month out in Sunday-to-Saturday weeks", () => {
    const weeks = monthWeeks("2026-12-01"); // 1 December 2026 is a Tuesday
    expect(weeks[0]).toEqual([null, null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"]);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
    expect(weeks.at(-1)).toEqual(["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", null, null]);
  });

  it("moves by days, weeks and months across year ends and short months", () => {
    expect(shiftDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftMonths("2026-12-15", 1)).toBe("2027-01-01");
    expect(sameDayMonthsOn("2027-01-31", 1)).toBe("2027-02-28");
    expect(sameDayMonthsOn("2027-03-31", -1)).toBe("2027-02-28");
    expect(sameDayMonthsOn("2026-12-09", 12)).toBe("2027-12-09");
    expect(weekStart("2026-12-09")).toBe("2026-12-06");
    expect(weekEnd("2026-12-09")).toBe("2026-12-12");
  });

  it("names days and months in words", () => {
    expect(monthLabel("2026-12-01")).toBe("December 2026");
    expect(shortDay("2027-02-12")).toBe("Feb 12");
    expect(longDay("2026-12-12")).toBe("Saturday, December 12, 2026");
  });

  it("knows a real day from a malformed one", () => {
    expect(isISODate("2027-02-28")).toBe(true);
    expect(isISODate("2027-02-30")).toBe(false);
    expect(isISODate("12/09/2026")).toBe(false);
  });
});
