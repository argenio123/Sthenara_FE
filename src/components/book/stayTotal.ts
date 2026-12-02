import { isPending, isSample, shownValue, type Fact } from "@/content/types";
import { formatNights, formatPeso } from "@/lib/format";
import { nightsBetween } from "@/lib/enquiry";

/** Guests the nightly rate covers (site.rates.nightlyFor2). */
export const RATE_COVERS = 2;

export type Rates = { nightlyFor2: Fact<number>; weekend: Fact<number>; extraGuest: Fact<number> };

export type QuoteLine = { label: string; amount: number };
export type StayQuote = {
  nights: number;
  guests: number;
  weekdayNights: number;
  weekendNights: number;
  extraGuests: number;
  lines: QuoteLine[];
  total: number;
  /** True when any rate used is a sample, so the total must carry a Sample tag. */
  sample: boolean;
  /** Decision the sample rates wait on, for the tag. */
  decision: number | null;
};

const DAY = 86_400_000;

/** Fri and Sat nights (the night that starts on that day) cost the weekend rate. */
export function countWeekendNights(checkIn: string, nights: number): number {
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  if (Number.isNaN(start)) return 0;
  let n = 0;
  for (let i = 0; i < nights; i++) {
    const day = new Date(start + i * DAY).getUTCDay();
    if (day === 5 || day === 6) n++;
  }
  return n;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * The total for the nights and guests chosen, with each line of the working.
 * null when the dates are not valid yet or a rate it needs is still pending.
 */
export function quoteStay(checkIn: string, checkOut: string, guests: number, rates: Rates): StayQuote | null {
  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1 || !Number.isInteger(guests) || guests < 1) return null;
  const weekendNights = countWeekendNights(checkIn, nights);
  const weekdayNights = nights - weekendNights;
  const extraGuests = Math.max(0, guests - RATE_COVERS);

  const used: Fact<number>[] = [
    ...(weekdayNights > 0 ? [rates.nightlyFor2] : []),
    ...(weekendNights > 0 ? [rates.weekend] : []),
    ...(extraGuests > 0 ? [rates.extraGuest] : []),
  ];
  if (used.some(isPending)) return null;
  const rate = (f: Fact<number>) => shownValue(f) ?? 0;

  const lines: QuoteLine[] = [];
  if (weekdayNights > 0)
    lines.push({
      label: `${plural(weekdayNights, "weeknight")} × ${formatPeso(rate(rates.nightlyFor2))}`,
      amount: weekdayNights * rate(rates.nightlyFor2),
    });
  if (weekendNights > 0)
    lines.push({
      label: `${plural(weekendNights, "Friday or Saturday night")} × ${formatPeso(rate(rates.weekend))}`,
      amount: weekendNights * rate(rates.weekend),
    });
  if (extraGuests > 0)
    lines.push({
      label: `${plural(extraGuests, "extra guest")} × ${formatPeso(rate(rates.extraGuest))} × ${formatNights(nights)}`,
      amount: extraGuests * rate(rates.extraGuest) * nights,
    });

  const samples = used.filter(isSample);
  return {
    nights,
    guests,
    weekdayNights,
    weekendNights,
    extraGuests,
    lines,
    total: lines.reduce((s, l) => s + l.amount, 0),
    sample: samples.length > 0,
    decision: samples[0]?.decision ?? null,
  };
}

/** "2 nights, 3 guests: ₱11,000" */
export function quoteHeadline(q: StayQuote): string {
  return `${formatNights(q.nights)}, ${plural(q.guests, "guest")}: ${formatPeso(q.total)}`;
}
