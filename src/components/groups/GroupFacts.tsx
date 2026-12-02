import { site } from "@/content/site";
import { SpecTable } from "@/components/ui/Facts";
import { FactText } from "@/components/ui/ToConfirm";
import { formatPeso } from "@/lib/format";

/** Group rules in numbers (benchmark card "Groups and events"). Every value comes from site.ts. */
export function GroupFacts() {
  return (
    <div className="grid gap-8 md:grid-cols-[3fr_2fr]">
      <SpecTable
        caption="Group stays in numbers"
        rows={[
          { label: "Guests per cabin", fact: site.cabin.sleeps },
          { label: "Most guests per site", fact: site.groups.maxGuests, format: (v) => `${v} guests` },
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
  );
}
