/**
 * Date maths for the date picker (9 Dec 2026). Every date is a "YYYY-MM-DD" string read as a UTC day, so time zones
 * never shift it; weeks start on Sunday, as calendars in the Philippines do.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 86_400_000;

const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toISO = (d: Date) => d.toISOString().slice(0, 10);

export const isISODate = (iso: string) => ISO_DATE.test(iso) && !Number.isNaN(toDate(iso).getTime()) && toISO(toDate(iso)) === iso;

export function shiftDays(iso: string, n: number): string {
  return toISO(new Date(toDate(iso).getTime() + n * DAY));
}

/** The first day of the month `n` months from the month of `iso`. */
export function shiftMonths(iso: string, n: number): string {
  const d = toDate(iso);
  return toISO(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1)));
}

export const monthOf = (iso: string) => `${iso.slice(0, 7)}-01`;

/** The same day of the month `n` months on, or the month's last day when it is shorter (31 Jan + 1 -> 28 Feb). */
export function sameDayMonthsOn(iso: string, n: number): string {
  const first = shiftMonths(iso, n);
  const last = shiftDays(shiftMonths(first, 1), -1);
  const day = Math.min(Number(iso.slice(8)), Number(last.slice(8)));
  return `${first.slice(0, 8)}${String(day).padStart(2, "0")}`;
}

/** Sunday to Saturday weeks covering the month of `month`; days outside the month are null. */
export function monthWeeks(month: string): (string | null)[][] {
  const first = monthOf(month);
  const lead = toDate(first).getUTCDay();
  const days = Number(shiftDays(shiftMonths(first, 1), -1).slice(8));
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => shiftDays(first, i))];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

export const weekStart = (iso: string) => shiftDays(iso, -toDate(iso).getUTCDay());
export const weekEnd = (iso: string) => shiftDays(iso, 6 - toDate(iso).getUTCDay());

const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => toDate(iso).toLocaleDateString("en-US", { ...o, timeZone: "UTC" });

/** "December 2026" */
export const monthLabel = (iso: string) => fmt(iso, { month: "long", year: "numeric" });
/** "Dec 12" */
export const shortDay = (iso: string) => fmt(iso, { month: "short", day: "numeric" });
/** "Saturday, December 12, 2026", for screen readers. */
export const longDay = (iso: string) => fmt(iso, { weekday: "long", month: "long", day: "numeric", year: "numeric" });

export const WEEKDAYS = [
  { short: "Su", long: "Sunday" },
  { short: "Mo", long: "Monday" },
  { short: "Tu", long: "Tuesday" },
  { short: "We", long: "Wednesday" },
  { short: "Th", long: "Thursday" },
  { short: "Fr", long: "Friday" },
  { short: "Sa", long: "Saturday" },
];
