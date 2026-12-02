import { site } from "@/content/site";
import { isPending, isSample, shownValue } from "@/content/types";
import { SpecTable } from "@/components/ui/Facts";
import { FactText, SampleTag, ToConfirm } from "@/components/ui/ToConfirm";
import { formatNights, formatPeso } from "@/lib/format";

const pendingHidden = process.env.NEXT_PUBLIC_HIDE_PENDING === "1";

/** Group packages by headcount, each with its price per night (benchmark card d=12, decision 5). */
function Packages() {
  const fact = site.groups.packageList;
  if (isPending(fact) && pendingHidden) return null;
  const list = shownValue(fact);
  return (
    <div>
      <h3 className="text-xl">
        Packages
        {isSample(fact) && <SampleTag decision={fact.decision} />}
      </h3>
      {list ? (
        <ul className="mt-3 grid gap-4 sm:grid-cols-2">
          {list.map((p) => (
            <li key={p.name} className="rounded-lg border border-slate/30 bg-white p-5">
              <p className="label-caps text-terrace">{p.guests}</p>
              <p className="mt-1 text-xl font-semibold">{p.name}</p>
              <p className="mt-2">{formatPeso(p.price)} per night</p>
            </li>
          ))}
        </ul>
      ) : (
        isPending(fact) && (
          <p className="mt-3">
            <ToConfirm item={fact} />
          </p>
        )
      )}
    </div>
  );
}

/** Group rules in numbers (benchmark card "Groups and events"). Every value comes from site.ts. */
export function GroupFacts() {
  return (
    <div className="space-y-10">
      <Packages />
      <div className="grid gap-8 md:grid-cols-[3fr_2fr]">
        <SpecTable
          caption="Group stays in numbers"
          rows={[
            { label: "Guests per cabin", fact: site.cabin.sleeps },
            { label: "Most guests per site", fact: site.groups.maxGuests, format: (v) => `${v} guests` },
            { label: "Minimum stay for groups", fact: site.groups.minNights, format: (v) => formatNights(Number(v)) },
            { label: "Whole-site booking", fact: site.groups.buyout },
            {
              label: "Extra guests",
              fact: site.rates.extraGuest,
              format: (v) => `${formatPeso(Number(v))} per head per night`,
            },
            { label: "Cancellation and rebooking", fact: site.policies.cancellation },
          ]}
        />
        <div className="rounded-lg border border-slate/30 bg-white p-5">
          <h3 className="text-xl">Cabins at each site</h3>
          <ul className="mt-3 space-y-3">
            {site.locations.map((l) => (
              <li key={l.slug} className="flex flex-col gap-1">
                <span className="font-semibold">
                  <FactText fact={l.name} />
                </span>
                <span>
                  <FactText fact={l.cabins} format={(n) => `${n} ${n === 1 ? "cabin" : "cabins"}`} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
