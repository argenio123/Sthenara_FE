/**
 * Sunrise and sunset, worked out on the device from the date and the place (the standard sunrise equation, good to a
 * minute or two). No network call, so the times show even when the weather service does not answer.
 * All Sthenara sites are in the Philippines: one clock, UTC+8, no daylight saving.
 */

export const SITE_UTC_OFFSET_HOURS = 8;
export const SITE_TIME_ZONE = "Asia/Manila";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const J2000 = 2451545;
const RAD = Math.PI / 180;

const toJulian = (ms: number) => ms / DAY_MS + 2440587.5;
const fromJulian = (j: number) => Math.round((j - 2440587.5) * DAY_MS);

export type SunTimes = { sunrise: number; sunset: number };

/**
 * Sunrise and sunset (ms since 1970, UTC) on the local calendar day that contains `ms` at the place. Null where the
 * sun does not rise or set that day (never in the Philippines).
 */
export function sunTimes(ms: number, lat: number, lng: number, utcOffsetHours = SITE_UTC_OFFSET_HOURS): SunTimes | null {
  const local = new Date(ms + utcOffsetHours * HOUR_MS);
  const noonUtc = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), 12);
  const n = Math.round(toJulian(noonUtc) - J2000);
  const jStar = n - lng / 360;
  const m = (357.5291 + 0.98560028 * jStar) % 360;
  const c = 1.9148 * Math.sin(m * RAD) + 0.02 * Math.sin(2 * m * RAD) + 0.0003 * Math.sin(3 * m * RAD);
  const lambda = (m + c + 180 + 102.9372) % 360;
  const transit = J2000 + jStar + 0.0053 * Math.sin(m * RAD) - 0.0069 * Math.sin(2 * lambda * RAD);
  const sinDec = Math.sin(lambda * RAD) * Math.sin(23.4397 * RAD);
  const cosDec = Math.cos(Math.asin(sinDec));
  const cosHour = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * sinDec) / (Math.cos(lat * RAD) * cosDec);
  if (cosHour < -1 || cosHour > 1) return null;
  const hour = Math.acos(cosHour) / RAD;
  return { sunrise: fromJulian(transit - hour / 360), sunset: fromJulian(transit + hour / 360) };
}

export type SunNow = SunTimes & {
  /** True between today's sunrise and sunset. */
  daytime: boolean;
  /** The next sunrise or sunset after `now`, whichever comes first. */
  next: { kind: "sunrise" | "sunset"; at: number };
  /** How far through the daylight `now` is, 0 at sunrise to 1 at sunset; null at night. */
  dayProgress: number | null;
};

/** Today's sun at the place, seen from the moment `now`: what comes next and how far through the day it is. */
export function sunNow(now: number, lat: number, lng: number): SunNow | null {
  const today = sunTimes(now, lat, lng);
  if (!today) return null;
  const daytime = now >= today.sunrise && now < today.sunset;
  let next: SunNow["next"];
  if (now < today.sunrise) next = { kind: "sunrise", at: today.sunrise };
  else if (daytime) next = { kind: "sunset", at: today.sunset };
  else {
    const tomorrow = sunTimes(now + DAY_MS, lat, lng);
    next = { kind: "sunrise", at: tomorrow ? tomorrow.sunrise : today.sunrise + DAY_MS };
  }
  const dayProgress = daytime ? (now - today.sunrise) / (today.sunset - today.sunrise) : null;
  return { ...today, daytime, next, dayProgress };
}

/** "2 h 05 min", "45 min" or "under a minute". */
export function formatDuration(ms: number): string {
  const totalMin = Math.floor(ms / 60_000);
  if (totalMin < 1) return "under a minute";
  const h = Math.floor(totalMin / 60);
  const min = totalMin % 60;
  if (h === 0) return `${min} min`;
  return `${h} h ${String(min).padStart(2, "0")} min`;
}

/** "6:07 AM" at the site's clock, whatever the visitor's own time zone. */
export function formatSiteTime(ms: number): string {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: SITE_TIME_ZONE }).format(ms);
}
