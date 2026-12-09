"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import {
  WEEKDAYS,
  longDay,
  monthLabel,
  monthOf,
  monthWeeks,
  sameDayMonthsOn,
  shiftDays,
  shiftMonths,
  shortDay,
  weekEnd,
  weekStart,
} from "@/lib/calendar";
import { formatNights } from "@/lib/format";
import { nightsBetween } from "@/lib/enquiry";
import { usePopover } from "./usePopover";

type Props = {
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
  /** Earliest day that can be chosen ("" while today is not known yet). */
  min: string;
  /** id of the visible label ("Dates"), which names the button. */
  labelId: string;
  className?: string;
};

/**
 * A check-in and check-out picker in the Sthenara look (owner, 9 Dec 2026: the browser's own calendar, with its blue
 * day and system font, did not match the site; "same design layout as the other dropdown", Select). One button shows
 * the dates ("Add dates" until chosen); it opens a month calendar in the same white, rounded layer as the Select list.
 *
 * Choosing: the first day picked is check-in, the next later day is check-out, and the calendar then closes. Picking
 * a day on or before check-in starts again from it. The nights between are shaded in Tide while choosing (following
 * the pointer) and once chosen, the two ends are Lagoon. Days before `min` (today in Manila) cannot be picked.
 *
 * It follows the WAI-ARIA date picker dialog pattern: the button opens a non-modal dialog and focus moves to the
 * chosen day (or today). In the month: arrows move a day or a week, Home and End go to the start and end of the week,
 * Page Up and Page Down a month (with Shift, a year), Enter or Space picks. Escape closes and returns to the button,
 * as does a press outside. Each day is read out in full ("Saturday, December 12, 2026"), with "check-in",
 * "check-out" or "unavailable" where it applies.
 */
export function DateRangePicker({ checkIn, checkOut, onChange, min, labelId, className = "" }: Props) {
  const uid = useId();
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("");
  const [focus, setFocus] = useState("");
  const [hover, setHover] = useState("");
  const moveFocus = useRef(false);

  const close = useCallback((toButton = false) => {
    setOpen(false);
    setHover("");
    if (toButton) buttonRef.current?.focus();
  }, []);
  const { style } = usePopover({ open, onClose: close, buttonRef, panelRef, minWidth: 336, height: 440, makeRoom: true });

  const start = () => {
    const at = checkIn || min || new Date().toISOString().slice(0, 10);
    setFocus(at);
    setView(monthOf(at));
    moveFocus.current = true;
    setOpen(true);
  };

  // Move focus to the focused day after it changes by keyboard (and when the dialog opens).
  useEffect(() => {
    if (!open || !moveFocus.current) return;
    const day = panelRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focus}"]`);
    if (!day) return; // not drawn yet: try again on the next render
    moveFocus.current = false;
    day.focus();
  }, [open, focus, view, style]);

  const blocked = (d: string) => Boolean(min) && d < min;
  const choosingOut = Boolean(checkIn) && !checkOut;
  const pick = (d: string) => {
    if (blocked(d)) return;
    if (choosingOut && d > checkIn) {
      onChange(checkIn, d);
      close(true);
    } else {
      onChange(d, "");
      setFocus(d);
    }
  };

  const go = (d: string) => {
    const next = min && d < min ? min : d;
    setFocus(next);
    setView(monthOf(next));
    moveFocus.current = true;
  };

  const onDayKey = (e: KeyboardEvent<HTMLButtonElement>, d: string) => {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => shiftDays(d, -1),
      ArrowRight: () => shiftDays(d, 1),
      ArrowUp: () => shiftDays(d, -7),
      ArrowDown: () => shiftDays(d, 7),
      Home: () => weekStart(d),
      End: () => weekEnd(d),
      PageUp: () => sameDayMonthsOn(d, e.shiftKey ? -12 : -1),
      PageDown: () => sameDayMonthsOn(d, e.shiftKey ? 12 : 1),
    };
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      go(move());
    }
  };

  const end = checkOut || (choosingOut && hover > checkIn ? hover : "");
  const inRange = (d: string) => Boolean(checkIn && end) && d > checkIn && d < end;
  const nights = nightsBetween(checkIn, checkOut);
  const canGoBack = !min || view > monthOf(min);
  // The one day Tab reaches in the month on show: the focused day, or after a month change the first open day.
  const viewDays = view ? monthWeeks(view).flat().filter((d): d is string => Boolean(d)) : [];
  const tabDay = monthOf(focus || view) === view ? focus : (viewDays.find((d) => !blocked(d)) ?? viewDays[0]);
  const hint = !checkIn ? "Choose your check-in date." : !checkOut ? "Now choose your check-out date." : `${formatNights(nights)}.`;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${uid}-dialog` : undefined}
        aria-labelledby={`${labelId} ${uid}-value`}
        onClick={() => (open ? close() : start())}
        className={`flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 text-left ${className}`}
      >
        <span id={`${uid}-value`} className="min-w-0 truncate">
          {checkIn ? (
            <>
              {shortDay(checkIn)}
              <span className="px-1.5 font-normal text-slate">&ndash;</span>
              {checkOut ? shortDay(checkOut) : <span className="font-normal text-slate">Check-out</span>}
            </>
          ) : (
            <span className="font-normal text-slate">Add dates</span>
          )}
        </span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 shrink-0 text-basalt" fill="none" stroke="currentColor" strokeWidth="1.7">
          <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
          <path d="M3 8.5h14M7 2.75v3.5M13 2.75v3.5" strokeLinecap="round" />
        </svg>
      </button>
      {open &&
        style &&
        createPortal(
          <div
            ref={panelRef}
            id={`${uid}-dialog`}
            role="dialog"
            aria-label="Choose your dates"
            style={style}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                close(true);
              }
            }}
            onBlur={(e) => {
              const to = e.relatedTarget as Node | null;
              if (to && !panelRef.current?.contains(to) && !buttonRef.current?.contains(to)) close();
            }}
            className="z-[60] overflow-y-auto overscroll-contain rounded-xl border border-slate/25 bg-white p-4 text-basalt shadow-[0_18px_40px_-18px_rgba(28,43,48,0.5)]"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="Previous month"
                disabled={!canGoBack}
                onClick={() => setView((v) => shiftMonths(v, -1))}
                className="grid size-10 place-items-center rounded-full text-basalt transition-colors hover:bg-tide disabled:cursor-not-allowed disabled:text-slate/40 disabled:hover:bg-transparent"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12.5 5l-5 5 5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <p id={`${uid}-month`} aria-live="polite" className="text-lg font-semibold">
                {monthLabel(view)}
              </p>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setView((v) => shiftMonths(v, 1))}
                className="grid size-10 place-items-center rounded-full text-basalt transition-colors hover:bg-tide"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M7.5 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            <table role="grid" aria-labelledby={`${uid}-month`} className="mt-3 w-full border-collapse" onPointerLeave={() => setHover("")}>
              <thead>
                <tr>
                  {WEEKDAYS.map((w) => (
                    <th key={w.short} scope="col" abbr={w.long} className="pb-2 text-center text-xs font-semibold uppercase tracking-wide text-slate">
                      {w.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthWeeks(view).map((week, w) => (
                  <tr key={w}>
                    {week.map((d, i) => {
                      if (!d) return <td key={i} className="p-0" />;
                      const isIn = d === checkIn;
                      const isOut = d === end && Boolean(end);
                      const ends = isIn || isOut;
                      const off = blocked(d);
                      const band = inRange(d) || (isIn && Boolean(end)) || (isOut && Boolean(checkIn));
                      return (
                        <td
                          key={d}
                          role="gridcell"
                          aria-selected={isIn || d === checkOut}
                          className={`p-0 py-0.5 ${band ? "bg-tide" : ""} ${isIn && end ? "rounded-l-full" : ""} ${isOut && checkIn ? "rounded-r-full" : ""}`}
                        >
                          <button
                            type="button"
                            data-day={d}
                            tabIndex={d === tabDay ? 0 : -1}
                            disabled={off}
                            aria-label={`${longDay(d)}${isIn ? ", check-in" : ""}${d === checkOut ? ", check-out" : ""}${off ? ", unavailable" : ""}`}
                            onClick={() => pick(d)}
                            onKeyDown={(e) => onDayKey(e, d)}
                            onFocus={() => setFocus(d)}
                            onPointerEnter={() => setHover(d)}
                            className={`mx-auto grid size-10 place-items-center rounded-full text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lagoon ${
                              ends
                                ? "bg-lagoon font-semibold text-white"
                                : off
                                  ? "cursor-not-allowed text-slate/40"
                                  : "cursor-pointer hover:bg-tide hover:ring-1 hover:ring-lagoon/40"
                            } ${d === min && !ends ? "font-semibold underline decoration-mango decoration-2 underline-offset-4" : ""}`}
                          >
                            {Number(d.slice(8))}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate/20 pt-3">
              <p aria-live="polite" className="text-sm text-slate">
                {hint}
              </p>
              {checkIn && (
                <button
                  type="button"
                  onClick={() => {
                    onChange("", "");
                    go(min || checkIn);
                  }}
                  className="min-h-10 shrink-0 rounded-full px-3 text-sm font-semibold text-lagoon underline-offset-4 hover:underline"
                >
                  Clear dates
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
