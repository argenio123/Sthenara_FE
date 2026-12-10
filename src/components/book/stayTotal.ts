import { isPending, isSample, sample, shownValue, type Fact } from "@/content/types";
import type { CabinType } from "@/content/cabins";
import { formatNights, formatPeso } from "@/lib/format";
import { nightsBetween } from "@/lib/enquiry";

/** Guests the nightly rate covers (site.rates.nightlyFor2). */
export const RATE_COVERS = 2;

export type Rates = { nightlyFor2: Fact<number>; weekend: Fact<number>; extraGuest: Fact<number> };

/**
 * The rates for one cabin type (task 46, 10 Dec 2026): its own nightly rate for 2 on weeknights, and on Friday and
 * Saturday nights that rate plus the same weekend step the site rates use. Cabin rates are samples (decision 5), so
 * the result is always a sample and the total carries the Sample tag.
 */
export function cabinRates(cabin: CabinType, siteRates: Rates): Rates {
  const base = shownValue(siteRates.nightlyFor2);
  const weekend = shownValue(siteRates.weekend);
  const step = base !== undefined && weekend !== undefined ? Math.max(0, weekend - base) : undefined;
  return {
    nightlyFor2: sample(cabin.rate, `${cabin.name} nightly rate for 2 guests`, 5) as Fact<number>,
    weekend:
      step === undefined
        ? siteRates.weekend
        : (sample(cabin.rate + step, `${cabin.name} weekend and holiday rate`, 5) as Fact<number>),
    extraGuest: siteRates.extraGuest,
  };
}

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

/**
 * "₱11,000 for 2 nights, 3 guests" (task 39: the total leads and names the nights it covers). The site charges no
 * other fee, but holiday nights are confirmed by message, so the line does not claim "all fees included".
 */
export function quoteHeadline(q: StayQuote): string {
  return `${formatPeso(q.total)} for ${formatNights(q.nights)}, ${plural(q.guests, "guest")}`;
}
