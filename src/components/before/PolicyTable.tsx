import { site } from "@/content/site";
import { isPending, isSample, shownValue } from "@/content/types";
import { SpecTable } from "@/components/ui/Facts";
import { SampleTag, ToConfirm } from "@/components/ui/ToConfirm";
import { formatPeso } from "@/lib/format";
import { pendingHidden } from "./FactLine";

/**
 * Times, terms, and house rules (benchmark improve card "Policies", d=11).
 * Every value is a site fact; nothing here is set until the owner decides (decisions 5, 6, 7, 9).
 */
export function PolicyTable() {
  const p = site.policies;
  return (
    <div>
      <SpecTable
        caption="Times, terms, and house rules for a Sthenara stay"
        rows={[
          { label: "Check-in", fact: p.checkIn },
          { label: "Check-out", fact: p.checkOut },
          { label: "Minimum stay", fact: p.minStay },
          { label: "Deposit", fact: p.deposit },
          { label: "Payment", fact: p.payment },
          { label: "Cancellation and rebooking", fact: p.cancellation },
          { label: "Bad weather", fact: p.weather },
          { label: "Children and extra bedding", fact: p.children },
          {
            label: "Extra guests",
            fact: site.rates.extraGuest,
            format: (v) => `${formatPeso(Number(v))} per head per night`,
          },
          { label: "Senior citizens and PWD", fact: p.seniorPwd },
          { label: "Pets", fact: p.pets },
          { label: "Smoking", fact: p.smoking },
          { label: "Quiet hours", fact: p.quietHours },
          { label: "Fires and outdoor cooking", fact: p.fires },
          { label: "If a cabin moves", fact: p.moves },
        ]}
      />
      <RateTypes />
    </div>
  );
}

/** Each rate type with its name and one sentence of rules (benchmark card d=11, decisions 5 and 7). */
function RateTypes() {
  const fact = site.rates.rateTypes;
  if (isPending(fact) && pendingHidden) return null;
  const types = shownValue(fact);
  return (
    <div className="mt-6">
      <h3 className="text-xl">
        Rate types
        {isSample(fact) && <SampleTag decision={fact.decision} />}
      </h3>
      {types ? (
        <dl className="mt-3 space-y-3">
          {types.map((t) => (
            <div key={t.name}>
              <dt className="font-semibold">{t.name}</dt>
              <dd>{t.rule}</dd>
            </div>
          ))}
        </dl>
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
