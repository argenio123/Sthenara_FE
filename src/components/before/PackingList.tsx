import { site } from "@/content/site";
import { isPending } from "@/content/types";
import { FactText } from "@/components/ui/ToConfirm";
import { pendingHidden } from "./FactLine";
import { orderByMainGuest } from "./guestOrder";
import { PackingChecklist } from "./PackingChecklist";

/**
 * Suggested packing list (PROPOSED): items Philippine guests are told to bring in the local
 * market (soldoc/benchmark/research/market.md, gap 6 and expectations 13-14). Not a Sthenara rule.
 * Split by traveller type (benchmark card d=9), with the owner's main guest first (decision 1).
 * 7 Dec 2026: a checklist to tick off (PackingChecklist), beside what the site needs and what the cabin already has,
 * so no one packs linen they do not need.
 */
const everyone = ["Insect repellent", "A rain jacket in the wet season", "A power bank", "Slippers", "A flashlight"];

const byTraveller = orderByMainGuest([
  {
    title: "Couples",
    match: /couple/,
    items: ["Groceries for the meals you plan to cook", "A light jacket for the evening", "A book or a deck of cards"],
  },
  {
    title: "Barkada",
    match: /barkada|friend|group/,
    items: [
      "One shared grocery list, so no one buys the same thing twice",
      "A cooler with ice for drinks",
      "A game or two for the evening",
    ],
  },
  {
    title: "Families with kids",
    match: /famil|kid|child/,
    items: [
      "Snacks the kids already like",
      "A change of clothes for each child",
      "Children's medicine and a thermometer",
    ],
  },
]).map(({ title, items }) => ({ title, items }));

const { siteItems, provided } = site.packing;

export function PackingList() {
  const showFacts = !(pendingHidden && (isPending(siteItems) || isPending(provided)));
  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <PackingChecklist everyone={everyone} groups={byTraveller} />
      {showFacts && (
        <aside aria-label="Your site and the cabin" className="flex flex-col gap-4">
          <div className="rounded-lg bg-basalt p-5 text-shell sm:p-6">
            <p className="label-caps text-mango">Already in the cabin</p>
            <p className="mt-2 text-lg">
              <FactText fact={provided} />
            </p>
            <p className="mt-2 text-sm text-shell/75">No need to pack these.</p>
          </div>
          <div className="rounded-lg border border-slate/30 bg-white p-5 sm:p-6">
            <p className="label-caps text-terrace">For your site</p>
            <p className="mt-2 text-lg">
              <FactText fact={siteItems} />
            </p>
          </div>
        </aside>
      )}
    </div>
  );
}
