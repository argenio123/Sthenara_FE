import { describe, expect, it } from "vitest";
import { formatDuration, formatSiteTime, sunNow, sunTimes } from "./sun";

/** A Manila wall-clock time as ms since 1970 (UTC+8). */
const manila = (iso: string) => Date.parse(`${iso}:00+08:00`);
const minutesApart = (a: number, b: number) => Math.abs(a - b) / 60_000;

// Reference times from Open-Meteo (fetched 9 Dec 2026) for the site areas in src/content/areas.ts. Open-Meteo snaps
// to its own grid point a few km away, so allow three minutes.
const cases = [
  { where: "Tanay (first site)", lat: 14.56, lng: 121.37, date: "2026-12-09", rise: "06:07", set: "17:25" },
  { where: "Tanay (first site)", lat: 14.56, lng: 121.37, date: "2026-06-21", rise: "05:26", set: "18:25" },
  { where: "Marilog", lat: 7.45, lng: 125.27, date: "2026-12-09", rise: "05:39", set: "17:22" },
  { where: "Marilog", lat: 7.45, lng: 125.27, date: "2026-06-21", rise: "05:23", set: "17:57" },
  { where: "Itogon", lat: 16.36, lng: 120.68, date: "2026-12-09", rise: "06:13", set: "17:25" },
  { where: "Itogon", lat: 16.36, lng: 120.68, date: "2026-06-21", rise: "05:26", set: "18:31" },
];

describe("sunTimes", () => {
  it.each(cases)("$where on $date", ({ lat, lng, date, rise, set }) => {
    // Any moment of that Manila day gives the same day's times, even just after midnight or just before the next.
    for (const at of ["00:01", "12:00", "23:59"]) {
      const t = sunTimes(manila(`${date}T${at}`), lat, lng)!;
      expect(minutesApart(t.sunrise, manila(`${date}T${rise}`))).toBeLessThanOrEqual(3);
      expect(minutesApart(t.sunset, manila(`${date}T${set}`))).toBeLessThanOrEqual(3);
    }
  });
});

describe("sunNow", () => {
  const { lat, lng } = cases[0];
  it("before dawn: sunrise is next, no daylight yet", () => {
    const s = sunNow(manila("2026-12-09T04:00"), lat, lng)!;
    expect(s.daytime).toBe(false);
    expect(s.next.kind).toBe("sunrise");
    expect(s.next.at).toBe(s.sunrise);
    expect(s.dayProgress).toBeNull();
  });
  it("in the afternoon: sunset is next, most of the day gone", () => {
    const s = sunNow(manila("2026-12-09T15:00"), lat, lng)!;
    expect(s.daytime).toBe(true);
    expect(s.next.kind).toBe("sunset");
    expect(s.dayProgress).toBeGreaterThan(0.7);
    expect(s.dayProgress).toBeLessThan(0.85);
  });
  it("after dark: tomorrow's sunrise is next", () => {
    const s = sunNow(manila("2026-12-09T21:00"), lat, lng)!;
    expect(s.daytime).toBe(false);
    expect(s.next.kind).toBe("sunrise");
    expect(minutesApart(s.next.at, manila("2026-12-10T06:08"))).toBeLessThanOrEqual(3);
  });
});

describe("formatting", () => {
  it("durations", () => {
    expect(formatDuration(30_000)).toBe("under a minute");
    expect(formatDuration(45 * 60_000)).toBe("45 min");
    expect(formatDuration((2 * 60 + 5) * 60_000 + 59_000)).toBe("2 h 05 min");
  });
  it("site clock is Manila time, whatever the visitor's zone", () => {
    expect(formatSiteTime(manila("2026-12-09T06:07"))).toBe("6:07 AM");
    expect(formatSiteTime(manila("2026-12-09T17:25"))).toBe("5:25 PM");
  });
});
