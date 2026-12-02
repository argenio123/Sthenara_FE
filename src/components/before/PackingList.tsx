import { site } from "@/content/site";
import { isPending } from "@/content/types";
import { FactText } from "@/components/ui/ToConfirm";
import { pendingHidden } from "./FactLine";

/**
 * Suggested packing list (PROPOSED): items Philippine guests are told to bring in the local
 * market (soldoc/benchmark/research/market.md, gap 6 and expectations 13-14). Not a Sthenara rule.
 */
const suggested = [
  "Insect repellent",
  "A rain jacket in the wet season",
  "A power bank",
  "Slippers",
  "A flashlight",
];

const { siteItems, provided } = site.packing;

export function PackingList() {
  return (
    <div className="max-w-2xl rounded-lg border border-slate/30 bg-white p-5 sm:p-6">
      <p className="label-caps text-terrace">Suggested</p>
      <ul className="mt-3 space-y-2">
        {suggested.map((item) => (
          <li key={item} className="flex gap-3">
            <span aria-hidden="true" className="text-lagoon">
              –
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {!(pendingHidden && (isPending(siteItems) || isPending(provided))) && (
        <dl className="mt-5 space-y-3 border-t border-slate/25 pt-4">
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
