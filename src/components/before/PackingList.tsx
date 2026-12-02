import { site } from "@/content/site";
import { isPending } from "@/content/types";
import { FactText } from "@/components/ui/ToConfirm";
import { pendingHidden } from "./FactLine";
import { orderByMainGuest } from "./guestOrder";

/**
 * Suggested packing list (PROPOSED): items Philippine guests are told to bring in the local
 * market (soldoc/benchmark/research/market.md, gap 6 and expectations 13-14). Not a Sthenara rule.
 * Split by traveller type (benchmark card d=9), with the owner's main guest first (decision 1).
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
      "One shared grocery list, so no one doubles up",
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
]);

const { siteItems, provided } = site.packing;

function Items({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden="true" className="text-lagoon">
            –
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function PackingList() {
  return (
    <div className="max-w-4xl rounded-lg border border-slate/30 bg-white p-5 sm:p-6">
      <p className="label-caps text-terrace">Suggested</p>
      <h3 className="mt-2 text-xl">For everyone</h3>
      <Items items={everyone} />
      <div className="mt-6 grid gap-5 border-t border-slate/25 pt-5 sm:grid-cols-3">
        {byTraveller.map((t) => (
          <div key={t.title}>
            <h3 className="text-xl">{t.title}</h3>
            <Items items={t.items} />
          </div>
        ))}
      </div>
      {!(pendingHidden && (isPending(siteItems) || isPending(provided))) && (
        <dl className="mt-6 space-y-3 border-t border-slate/25 pt-4">
          <div>
            <dt className="font-semibold">For your site</dt>
            <dd className="mt-1">
              <FactText fact={siteItems} />
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Already in the cabin</dt>
            <dd className="mt-1">
              <FactText fact={provided} />
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}
