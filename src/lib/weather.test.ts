import { describe, expect, it } from "vitest";
import { describeSky, parseWeather, weatherUrl } from "./weather";

// A real Open-Meteo answer for the first site's area (9 Dec 2026, trimmed).
const sample = {
  utc_offset_seconds: 28800,
  timezone: "Asia/Manila",
  current: {
    time: "2026-12-09T14:30",
    interval: 900,
    temperature_2m: 25.6,
    apparent_temperature: 25.8,
    relative_humidity_2m: 65,
    weather_code: 3,
    wind_speed_10m: 20.8,
    is_day: 1,
  },
  daily: { time: ["2026-12-09"], precipitation_probability_max: [12] },
};

describe("weatherUrl", () => {
  it("asks Open-Meteo for now and today's rain chance, in Manila time", () => {
    const url = new URL(weatherUrl(14.56, 121.37));
    expect(url.origin).toBe("https://api.open-meteo.com");
    expect(url.searchParams.get("latitude")).toBe("14.56");
    expect(url.searchParams.get("longitude")).toBe("121.37");
    expect(url.searchParams.get("timezone")).toBe("Asia/Manila");
    expect(url.searchParams.get("current")).toContain("weather_code");
    expect(url.searchParams.get("daily")).toBe("precipitation_probability_max");
  });
});

describe("parseWeather", () => {
  it("reads a real answer", () => {
    expect(parseWeather(sample)).toEqual({
      at: Date.parse("2026-12-09T14:30:00+08:00"),
      temperature: 25.6,
      feelsLike: 25.8,
      humidity: 65,
      windKmh: 20.8,
      rainChance: 12,
      code: 3,
      isDay: true,
    });
  });
  it("copes without the rain chance", () => {
    expect(parseWeather({ ...sample, daily: undefined })?.rainChance).toBeNull();
  });
  it("gives null for an error or a broken answer", () => {
    expect(parseWeather({ error: true, reason: "Rate limit" })).toBeNull();
    expect(parseWeather(null)).toBeNull();
    expect(parseWeather({ ...sample, current: { ...sample.current, temperature_2m: "hot" } })).toBeNull();
  });
});

describe("describeSky", () => {
  it.each([
    [0, true, "Sunny", "clear"],
    [0, false, "Clear", "clear"],
    [2, true, "Partly cloudy", "partly"],
    [3, true, "Cloudy", "cloudy"],
    [45, true, "Fog", "fog"],
    [53, true, "Drizzle", "drizzle"],
    [61, true, "Light rain", "rain"],
    [63, true, "Rain", "rain"],
    [82, true, "Heavy rain", "rain"],
    [95, true, "Thunderstorm", "storm"],
  ] as const)("code %i (day %s) is %s", (code, isDay, label, sky) => {
    expect(describeSky(code, isDay)).toEqual({ label, sky });
  });
});
