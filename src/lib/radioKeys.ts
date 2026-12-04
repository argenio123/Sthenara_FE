import type { KeyboardEvent } from "react";

/**
 * Keyboard for a group of role="radio" buttons, as the WAI-ARIA radio group pattern expects (accessibility pass,
 * 4 Dec 2026): arrow keys select and focus the next or previous option, wrapping round; Home and End jump to the
 * ends. Put it on the element with role="radiogroup", and give only the selected option tabIndex 0 (the first one
 * when nothing is selected), so Tab enters and leaves the group in one step.
 */
export function nextRadioIndex(key: string, current: number, count: number): number | null {
  if (count === 0) return null;
  const from = current < 0 ? 0 : current;
  if (key === "ArrowRight" || key === "ArrowDown") return (from + 1) % count;
  if (key === "ArrowLeft" || key === "ArrowUp") return (from - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

export function radioKeyDown(e: KeyboardEvent<HTMLElement>, current: number, count: number, select: (i: number) => void) {
  const next = nextRadioIndex(e.key, current, count);
  if (next === null) return;
  e.preventDefault();
  select(next);
  e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
}

/** tabIndex for option i: only the selected one (or the first, if none is) takes Tab focus. */
export const radioTabIndex = (i: number, current: number) => (i === (current < 0 ? 0 : current) ? 0 : -1);
