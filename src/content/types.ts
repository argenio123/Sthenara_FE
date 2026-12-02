/**
 * Every fact on the site is known, a tagged sample, or still waiting on the owner.
 * A pending fact names what is missing and the decision number it waits on
 * (numbers match the benchmark report's decisions and the brand brain's open items).
 * A sample is a realistic example shown in place of a pending fact (owner decision,
 * 2 Dec 2026). It keeps the same confirm text and decision number, is always shown
 * with a visible "Sample" tag, and is never treated as known: no link, rate check or
 * contact hand-off is ever built from it.
 */
export type Known<T> = { value: T };
export type Pending = { confirm: string; decision: number };
export type Sample<T> = { sample: T; confirm: string; decision: number };
export type Fact<T> = Known<T> | Pending | Sample<T>;

export const known = <T,>(value: T): Known<T> => ({ value });
export const pending = (confirm: string, decision: number): Pending => ({ confirm, decision });
export const sample = <T,>(value: T, confirm: string, decision: number): Sample<T> => ({
  sample: value,
  confirm,
  decision,
});

/** True only for a fact the owner has confirmed. A sample is not known. */
export function isKnown<T>(f: Fact<T>): f is Known<T> {
  return "value" in f;
}

export function isSample<T>(f: Fact<T>): f is Sample<T> {
  return "sample" in f;
}

/** True for a fact with neither a confirmed value nor a sample. */
export function isPending<T>(f: Fact<T>): f is Pending {
  return !isKnown(f) && !isSample(f);
}

/** The value a visitor sees (known or sample), or undefined while pending. */
export function shownValue<T>(f: Fact<T>): T | undefined {
  if (isKnown(f)) return f.value;
  if (isSample(f)) return f.sample;
  return undefined;
}
