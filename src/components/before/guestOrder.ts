import { site } from "@/content/site";
import { shownValue } from "@/content/types";

/**
 * Orders traveller-type items so the owner's main guest (site.guest.main, decision 1) comes first.
 * Each item names the words that point to it; items are sorted by where those words first
 * appear in the main-guest line. Items with no match keep their order, after the matches.
 * While the main guest is pending, the list keeps its written order.
 */
export function orderByMainGuest<T extends { match: RegExp }>(items: T[]): T[] {
  const main = shownValue(site.guest.main)?.toLowerCase();
  if (!main) return items;
  const pos = (it: T) => {
    const i = main.search(it.match);
    return i === -1 ? Number.POSITIVE_INFINITY : i;
  };
  return items
    .map((it, i) => ({ it, i, p: pos(it) }))
    .sort((a, b) => a.p - b.p || a.i - b.i)
    .map((x) => x.it);
}
