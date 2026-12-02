import { site } from "@/content/site";
import { SpecTable } from "@/components/ui/Facts";
import { formatPeso } from "@/lib/format";

/**
 * Times and terms (benchmark improve card "Policies", d=11).
 * Every value is a site fact; nothing here is set until the owner decides (decisions 5, 6, 7, 9).
 */
export function PolicyTable() {
  const p = site.policies;
  return (
    <SpecTable
      caption="Times and terms for a Sthenara stay"
      rows={[
        { label: "Check-in", fact: p.checkIn },
        { label: "Check-out", fact: p.checkOut },
        { label: "Deposit", fact: p.deposit },
        { label: "Payment", fact: p.payment },
        { label: "Cancellation and rebooking", fact: p.cancellation },
        { label: "Bad weather", fact: p.weather },
        { label: "Pets", fact: p.pets },
        {
          label: "Extra guests",
          fact: site.rates.extraGuest,
          format: (v) => `${formatPeso(Number(v))} per head per night`,
        },
        { label: "If a cabin moves", fact: p.moves },
      ]}
    />
  );
}
