/**
 * Previous / next between pages of one kind (cabin types, locations), owner 4 Dec 2026. At either end the missing
 * neighbour is replaced by a "View all" link: on the left of the first page, on the right of the last.
 */
export type PagerSide = {
  direction: "previous" | "next";
  href: string;
  /** Small line: "Previous cabin", "Next location", "All cabins", ... */
  label: string;
  /** Large line: "The Panorama", "Itogon Pines", "View all cabin types", ... */
  title: string;
  /** rel="prev" / "next" between neighbours; none on a "View all" link. */
  rel?: "prev" | "next";
};

export type PagerConfig<T> = {
  items: T[];
  key: (t: T) => string;
  /** The neighbour's title and page. */
  link: (t: T) => { title: string; href: string };
  /** "cabin" → "Previous cabin" / "Next cabin" */
  noun: string;
  all: { href: string; label: string; title: string };
};

export function pager<T>(current: string, c: PagerConfig<T>): { previous: PagerSide; next: PagerSide } {
  const i = c.items.findIndex((t) => c.key(t) === current);
  const at = (j: number) => (i !== -1 && j >= 0 && j < c.items.length ? c.items[j] : undefined);
  const side = (t: T | undefined, direction: "previous" | "next"): PagerSide => {
    if (!t) return { direction, href: c.all.href, label: c.all.label, title: c.all.title };
    const { title, href } = c.link(t);
    return { direction, href, title, label: `${direction === "previous" ? "Previous" : "Next"} ${c.noun}`, rel: direction === "previous" ? "prev" : "next" };
  };
  return { previous: side(at(i - 1), "previous"), next: side(at(i + 1), "next") };
}
