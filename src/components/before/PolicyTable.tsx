import type { ReactNode } from "react";
import { site } from "@/content/site";
import { isPending, isSample, shownValue, type Fact } from "@/content/types";
import { SampleTag, ToConfirm, FactText } from "@/components/ui/ToConfirm";
import { formatPeso } from "@/lib/format";
import { ShortFact, pendingHidden } from "./FactLine";

/**
 * Times, terms, and house rules (benchmark improve card "Policies", d=11), re-laid out 7 Dec 2026: four groups a
 * guest can scan (times, paying, changes, house rules) side by side on one screen, then the rate types in one row. The leading
 * sites keep these only inside a long FAQ, and one contradicts itself between pages; here each term is one site
 * fact, shown the same everywhere. Nothing here is set until the owner decides (decisions 5, 6, 7, 9).
 */
/** `short`: the few words shown for this term while the fact still reads `from` (ShortFact; owner, 7 Dec 2026). */
type Row = { label: string; fact: Fact<string> | Fact<number>; format?: (v: string | number) => ReactNode; short?: { from: string; text: string } };
type Group = { title: string; note: string; rows: Row[] };

const p = site.policies;

const groups: Group[] = [
  {
    title: "Times",
    note: "When to arrive, when to leave, and the quiet hours.",
    rows: [
      { label: "Check-in", fact: p.checkIn },
      { label: "Check-out", fact: p.checkOut },
      { label: "Minimum stay", fact: p.minStay, short: { from: "1 night on weekdays, 2 nights on weekends and holidays", text: "1 night (2 on weekends)" } },
      { label: "Quiet hours", fact: p.quietHours, short: { from: "10 PM to 7 AM", text: "10 PM–7 AM" } },
    ],
  },
  {
    title: "Paying",
    note: "What you pay to confirm, how, and the discounts the law gives.",
    rows: [
      { label: "Deposit", fact: p.deposit, short: { from: "50% to confirm your dates, by GCash or bank transfer", text: "50% to confirm" } },
      { label: "Payment", fact: p.payment },
      {
        label: "Extra guests",
        fact: site.rates.extraGuest,
        format: (v) => `${formatPeso(Number(v))} each, a night`,
      },
      { label: "Seniors and PWD", fact: p.seniorPwd, short: { from: "Senior citizens and persons with disability get 20% off their own share of the stay, with no VAT on it (RA 9994 and RA 10754). Show your senior citizen or PWD ID at check-in.", text: "20% off, no VAT (show your ID)" } },
    ],
  },
  {
    title: "Changes",
    note: "Rebooking moves your stay to new dates. Cancelling ends the booking.",
    rows: [
      { label: "Rebooking", fact: p.cancellation, short: { from: "Rebook for free with 7 days' notice. Deposits are not refunded.", text: "Free with 7 days' notice; deposit not refunded" } },
      { label: "Typhoons", fact: p.weather, short: { from: "Free rebooking if a typhoon signal is raised for the area", text: "Free rebooking for a typhoon signal" } },
      { label: "If a cabin moves", fact: p.moves, short: { from: "A cabin stays at a site for at least a season. If yours will move before your stay, we tell you by message.", text: "We message you before any move" } },
    ],
  },
  {
    title: "House rules",
    note: "So every guest at the site gets the same quiet stay.",
    rows: [
      { label: "Children", fact: p.children, short: { from: "Children welcome; a floor mattress for up to 2 extra guests, ₱500 each per night", text: "Welcome; extra mattress ₱500 a night" } },
      { label: "Pets", fact: p.pets, short: { from: "Dogs welcome, ₱500 per stay", text: "Dogs, ₱500 per stay" } },
      { label: "Smoking", fact: p.smoking, short: { from: "No smoking inside the cabin; outside on the deck only", text: "Outside on the deck only" } },
      { label: "Fires", fact: p.fires, short: { from: "Grill only in the grill; no open fires in the dry season (March to May)", text: "Grill only; no open fires in the dry season" } },
    ],
  },
];

export function PolicyTable() {
  return (
    <div className="flex flex-col gap-4">
      {/* One screen (owner, 7 Dec 2026: "on a single screen, no scrolls"): the four groups side by side, each label
          above its value in a compact column, then the rate types in one row. */}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-reveal="stagger">
        {groups.map((g) => (
          <li key={g.title} className="flex flex-col rounded-xl border border-slate/25 bg-white p-4 xl:p-5">
            <h3 className="border-b border-slate/25 pb-2 text-xl">{g.title}</h3>
            <dl className="mt-1 flex flex-col">
              {g.rows
                .filter((r) => !(pendingHidden && isPending(r.fact as Fact<string | number>)))
                .map((r) => (
                  <div key={r.label} className="border-b border-slate/15 py-2 last:border-b-0">
                    <dt className="label-caps text-terrace">{r.label}</dt>
                    <dd className="m-0 mt-0.5 text-[0.95rem] leading-snug">
                      {r.short ? (
                        <ShortFact fact={r.fact as Fact<string | number>} from={r.short.from} short={r.short.text} format={r.format} />
                      ) : (
                        <FactText fact={r.fact as Fact<string | number>} format={r.format} />
                      )}
                    </dd>
                  </div>
                ))}
            </dl>
          </li>
        ))}
      </ul>
      <RateTypes />
    </div>
  );
}

/** Each rate type with its name and one sentence of rules (benchmark card d=11, decisions 5 and 7), in one row. */
function RateTypes() {
  const fact = site.rates.rateTypes;
  if (isPending(fact) && pendingHidden) return null;
  const types = shownValue(fact);
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate/25 bg-white px-4 py-3 sm:flex-row sm:items-center sm:gap-6 xl:px-5">
      <h3 className="shrink-0 text-xl">
        Rate types
        {isSample(fact) && <SampleTag decision={fact.decision} />}
      </h3>
      {types ? (
        <dl className="grid flex-1 gap-2 sm:grid-cols-2 sm:gap-6">
          {types.map((t) => (
            <div key={t.name} className="border-l-4 border-lagoon pl-3">
              <dt className="inline font-semibold">{t.name}: </dt>
              <dd className="m-0 inline">{t.rule}</dd>
            </div>
          ))}
        </dl>
      ) : (
        isPending(fact) && (
          <p>
            <ToConfirm item={fact} />
          </p>
        )
      )}
    </div>
  );
}
