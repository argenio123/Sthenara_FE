/**
 * Every fact on the site is either known or still waiting on the owner.
 * A pending fact names what is missing and the decision number it waits on
 * (numbers match the benchmark report's decisions and the brand brain's open items).
 */
export type Known<T> = { value: T };
export type Pending = { confirm: string; decision: number };
export type Fact<T> = Known<T> | Pending;

export const known = <T,>(value: T): Known<T> => ({ value });
export const pending = (confirm: string, decision: number): Pending => ({ confirm, decision });

export function isKnown<T>(f: Fact<T>): f is Known<T> {
  return "value" in f;
}
