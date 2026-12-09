import { site } from "@/content/site";
import { isSample, shownValue } from "@/content/types";
import { SampleTag } from "@/components/ui/ToConfirm";

/** Line icons on a 24 px grid, drawn in the text colour. */
const ICON = {
  // A folded towel on a bed.
  linen: "M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 15h18M3 18v2M21 18v2M7 10V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3",
  // A pump bottle.
  toiletries: "M9 8h6v12a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1ZM11 8V5h2v3M13 5h3M10 13h4",
  // A pot with a lid.
  cookware: "M4 11h16v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3ZM2 11h2M20 11h2M8 11a4 4 0 0 1 8 0M12 5v2",
  // A water drop.
  water: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11ZM9.5 15a2.5 2.5 0 0 0 2.5 2.5",
} as const;

/** The four things, each found in the cabin inventory (site.ts, cabin.inventory) by what it is. */
const ITEMS: { key: keyof typeof ICON; title: string; match: RegExp }[] = [
  { key: "linen", title: "Bed linen and towels", match: /linen|towel/i },
  { key: "toiletries", title: "Toiletries", match: /soap|shampoo/i },
  { key: "cookware", title: "Cookware", match: /pot|pan|plates|cutlery/i },
  { key: "water", title: "Drinking water", match: /water/i },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/**
 * "What's included" (9 Dec 2026), on every cabin type page: a plain row of four icons, each with what comes with the
 * stay and the detail from the cabin inventory (src/content/site.ts, a sample until the owner confirms it, decision 4).
 * Since 9 Dec (owner: "combine this into a single design layout") it is the foot of the dark "On wheels" section, under
 * the trailer facts and the tow photo, in that section's colours, rather than a white box of its own.
 * Information only: nothing in it is a link or a button, and nothing moves on hover. The kitchen, bathroom and cooling
 * are not repeated here; they are in "Inside", higher up the page.
 */
export function WhatsIncluded() {
  const inventory = site.cabin.inventory;
  const lines = shownValue(inventory) ?? [];
  const items = ITEMS.map((i) => ({ ...i, detail: lines.find((l) => i.match.test(l)) })).filter((i) => i.detail);
  if (items.length === 0) return null;

  return (
    <div className="mt-12 pt-10 sm:mt-16 sm:pt-12 lg:mt-8 lg:pt-7 short:mt-5 short:pt-4" data-reveal>
      <h3 id="included-title" className="text-2xl text-shell sm:text-3xl lg:text-2xl 2xl:text-3xl short:text-xl">
        What&rsquo;s included
        {isSample(inventory) && <SampleTag decision={inventory.decision} />}
      </h3>
      <ul aria-labelledby="included-title" className="mt-6 grid gap-6 sm:grid-cols-2 lg:mt-5 lg:grid-cols-4 lg:gap-8 short:mt-3">
        {items.map((i) => (
          <li key={i.key} className="flex gap-4">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-shell/10 text-mango short:size-10">
              <Icon d={ICON[i.key]} />
            </span>
            <span className="flex min-w-0 flex-col gap-1">
              <span className="text-lg font-semibold text-mango short:text-base">{i.title}</span>
              <span className="text-shell/85 short:text-sm">{i.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
