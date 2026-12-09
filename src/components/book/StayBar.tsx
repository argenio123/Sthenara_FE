"use client";

import Form from "next/form";
import { useId, useState, type ReactNode } from "react";
import { useToday } from "./useToday";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { nightsBetween } from "@/lib/enquiry";
import { formatNights } from "@/lib/format";

/** Small label over a large value, as in the /locations filter bar. */
const labelClass = "label-caps block text-terrace";
const cellBase =
  "relative min-w-0 transition-colors focus-within:bg-tide focus-within:outline focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lagoon hover:bg-tide/60";
/** Cell padding and value size: full, or `compact` (the smaller bar over the /locations map, owner, 9 Dec 2026). */
export const stayCell = (compact = false) => `${cellBase} ${compact ? "px-4 py-2" : "px-5 py-3"}`;
export const stayValue = (compact = false) => `mt-1 font-semibold text-basalt focus:outline-none ${compact ? "text-base" : "text-lg"}`;

/**
 * The /locations filter panel (owner, 9 Dec 2026): one row holding the filter dropdowns passed in as children
 * (Island group, Region), then Dates (with the number of nights once both are chosen) and a button that opens
 * /book with the dates filled in (?checkIn=&checkOut=, read by stayFromQuery in bookForm.ts; /book picks the site,
 * already chosen while one is open, and asks for guests, 2 to start with). The dropdowns have no name, so only the
 * dates go into the link. One row on desktop; stacked on phones and tablets.
 *
 * History, all 9 Dec 2026: first a stay bar on the home hero with Where, Dates and Guests; then moved to the
 * /locations hero; then combined with the "How far do you want to go?" filter into one panel of six fields; then cut
 * to this one row when the owner asked for a very simple filter (no Where, Region or Guests).
 *
 * It is a plain GET form, so it works before the page's script has loaded; next/form makes it a client-side move once
 * it has. Empty dates are left out of the link. Nothing is checked here: /book checks every field and says what is
 * wrong.
 * Sending it does not book anything: /book is an inquiry, and the button says so ("Ask about a stay").
 */
export function StayBar({
  className = "",
  labelledBy,
  compact = false,
  children,
}: {
  className?: string;
  labelledBy?: string;
  /** The smaller panel: tighter cells, smaller text, the fields stacked one under another at every width. */
  compact?: boolean;
  children?: ReactNode;
}) {
  const uid = useId();
  const today = useToday();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const nights = nightsBetween(checkIn, checkOut);

  return (
    <Form
      action="/book"
      aria-label={labelledBy ? undefined : "Ask about a stay"}
      aria-labelledby={labelledBy}
      className={`grid divide-y divide-slate/25 ${
        compact ? "" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.45fr)_auto] lg:divide-x lg:divide-y-0"
      } ${className}`}
    >
      {children}
      {/* Dates in the Sthenara look (DateRangePicker, owner, 9 Dec 2026), not the browser's calendar. The label names
          the button and carries the nights; the dates go into the link through the hidden fields. */}
      <div data-select-anchor className={stayCell(compact)}>
        <p id={`${uid}-dates`} className={labelClass}>
          Dates{nights > 0 && <span className="normal-case tracking-normal text-slate"> &middot; {formatNights(nights)}</span>}
        </p>
        <DateRangePicker
          checkIn={checkIn}
          checkOut={checkOut}
          onChange={(a, b) => {
            setCheckIn(a);
            setCheckOut(b);
          }}
          min={today}
          labelId={`${uid}-dates`}
          className={stayValue(compact)}
        />
        {checkIn && <input type="hidden" name="checkIn" value={checkIn} />}
        {checkOut && <input type="hidden" name="checkOut" value={checkOut} />}
      </div>

      <div className={`flex items-center ${compact ? "p-1.5" : "p-2 lg:p-3"}`}>
        <button
          type="submit"
          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-mango font-semibold text-basalt transition-colors hover:bg-mango/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lagoon ${
            compact ? "min-h-10 px-4 text-sm" : "min-h-12 px-5 lg:h-full"
          }`}
        >
          Ask about a stay <span aria-hidden="true">&rarr;</span>
        </button>
      </div>
    </Form>
  );
}
