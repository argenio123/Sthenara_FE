/**
 * Live weather for a site's general area, from Open-Meteo (open-meteo.com: no key, CC BY 4.0, credited on the page).
 * The browser asks for it directly: the site is static, and only the area's rough coordinates go out.
 * Open-Meteo's free service is for non-commercial use; a paid plan is needed once bookings are taken (owner to decide).
 */
import { SITE_TIME_ZONE } from "./sun";

export type Sky = "clear" | "partly" | "cloudy" | "fog" | "drizzle" | "rain" | "storm";

export type Weather = {
  /** When Open-Meteo measured it (ms since 1970). */
  at: number;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windKmh: number;
  /** Highest chance of rain today, in %; null if not given. */
  rainChance: number | null;
  code: number;
  isDay: boolean;
};

/** The request for one place: now, plus today's highest chance of rain. */
export function weatherUrl(lat: number, lng: number): string {
  const q = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day",
    daily: "precipitation_probability_max",
    timezone: SITE_TIME_ZONE,
    forecast_days: "1",
  });
  return `https://api.open-meteo.com/v1/forecast?${q}`;
}

type Raw = {
  utc_offset_seconds?: number;
  current?: {
    time?: string;
    temperature_2m?: number;
    apparent_temperature?: number;
    relative_humidity_2m?: number;
    weather_code?: number;
    wind_speed_10m?: number;
    is_day?: number;
  };
  daily?: { precipitation_probability_max?: (number | null)[] };
};

/** Open-Meteo's answer as a Weather, or null if anything needed is missing. */
export function parseWeather(json: unknown): Weather | null {
  const raw = json as Raw;
  const c = raw?.current;
  if (!c || typeof c.time !== "string") return null;
  const nums = [c.temperature_2m, c.apparent_temperature, c.relative_humidity_2m, c.weather_code, c.wind_speed_10m];
  if (nums.some((n) => typeof n !== "number" || !Number.isFinite(n))) return null;
  // "2026-12-09T14:30" is local time at the place; the offset says which zone.
  const offset = raw.utc_offset_seconds ?? 8 * 3600;
  const at = Date.parse(`${c.time}:00Z`) - offset * 1000;
  if (!Number.isFinite(at)) return null;
  const rain = raw.daily?.precipitation_probability_max?.[0];
  return {
    at,
    temperature: c.temperature_2m!,
    feelsLike: c.apparent_temperature!,
    humidity: c.relative_humidity_2m!,
    windKmh: c.wind_speed_10m!,
    rainChance: typeof rain === "number" ? rain : null,
    code: c.weather_code!,
    isDay: c.is_day !== 0,
  };
}

/** The WMO weather code in plain words, and which icon to draw. */
export function describeSky(code: number, isDay = true): { label: string; sky: Sky } {
  if (code === 0) return { label: isDay ? "Sunny" : "Clear", sky: "clear" };
  if (code === 1) return { label: isDay ? "Mostly sunny" : "Mostly clear", sky: "partly" };
  if (code === 2) return { label: "Partly cloudy", sky: "partly" };
  if (code === 3) return { label: "Cloudy", sky: "cloudy" };
  if (code === 45 || code === 48) return { label: "Fog", sky: "fog" };
  if (code >= 51 && code <= 57) return { label: "Drizzle", sky: "drizzle" };
  if (code === 61 || code === 80) return { label: "Light rain", sky: "rain" };
  if (code === 65 || code === 67 || code === 82) return { label: "Heavy rain", sky: "rain" };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { label: "Rain", sky: "rain" };
  if (code >= 95) return { label: "Thunderstorm", sky: "storm" };
  if (code >= 71 && code <= 86) return { label: "Cold showers", sky: "rain" };
  return { label: "Cloudy", sky: "cloudy" };
}
