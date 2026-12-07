"use client";

import { useState } from "react";
import { site, type GroupPackage } from "@/content/site";
import { isPending, isSample, shownValue } from "@/content/types";
import { FactText, SampleTag, ToConfirm } from "@/components/ui/ToConfirm";
import { formatPeso } from "@/lib/format";
import { radioKeyDown, radioTabIndex } from "@/lib/radioKeys";

const pendingHidden = process.env.NEXT_PUBLIC_HIDE_PENDING === "1";

/**
 * Group packages and their rules (benchmark card "Groups and events", decision 5), 3 Dec 2026: choose a package
 * and the table and the cabins box switch to its numbers (guests per cabin, minimum stay, whole-site use, extra
 * guests, rebooking, lead time, cabins). The first package starts selected. Values are samples (site.ts).
 */
export function GroupFacts() {
  const fact = site.groups.packageList;
  const list = shownValue(fact) ?? [];
  const [index, setIndex] = useState(0);
  const chosen: GroupPackage | undefined = list[index];
  const first = site.locations[0];

  if (!chosen) {
    if (isPending(fact) && !pendingHidden) return <ToConfirm item={fact} />;
    return null;
  }

  const rows = [
    { label: "Guests per cabin", value: chosen.guestsPerCabin },
    { label: "Price per guest", value: `${formatPeso(Math.round(chosen.price / chosen.maxGuests))} per night` },
    { label: "Minimum stay", value: chosen.minStay },
    { label: "Site to yourselves", value: chosen.wholeSite },
    { label: "Extra guests", value: chosen.extraGuests },
    { label: "Cancelling and changing dates", value: chosen.rebooking },
    { label: "How far ahead to ask", value: chosen.leadTime },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h3 className="text-xl">
          Packages
          {isSample(fact) && <SampleTag decision={fact.decision} />}
        </h3>
        <p className="mt-1 text-sm text-slate">Choose a package to see its numbers.</p>
        <ul
          role="radiogroup"
          aria-label="Group packages"
          onKeyDown={(e) => radioKeyDown(e, index, list.length, setIndex)}
          className="mt-3 grid gap-4 sm:grid-cols-2"
          data-reveal="stagger"
        >
          {list.map((p, i) => {
            const on = i === index;
            return (
              <li key={p.name} role="none">
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  tabIndex={radioTabIndex(i, index)}
                  onClick={() => setIndex(i)}
                  className={`lift relative flex h-full w-full flex-col items-start rounded-lg border-2 p-5 text-left transition-colors ${
                    on ? "border-lagoon bg-tide" : "border-slate/30 bg-white hover:border-lagoon/60"
                  }`}
                >
                  <span className="label-caps text-terrace">{p.guests}</span>
                  <span className="mt-1 text-xl font-semibold">{p.name}</span>
                  <span className="mt-2">{formatPeso(p.price)} per night</span>
                  <span
                    aria-hidden="true"
                    className={`absolute right-4 top-4 grid h-7 w-7 place-items-center rounded-full border-2 text-sm font-bold ${
                      on ? "border-lagoon bg-lagoon text-white" : "border-slate/40 text-transparent"
                    }`}
                  >
                    &#10003;
                  </span>
                  {on && <span className="mt-3 text-sm font-semibold text-lagoon">Selected</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Keyed by the package, so the numbers fade in again each time the choice changes. */}
      <div key={chosen.name} className="fade-up grid gap-8 md:grid-cols-[3fr_2fr]" aria-live="polite">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{chosen.name}: group stay in numbers</caption>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-slate/25">
                <th scope="row" className="w-2/5 py-3 pr-4 align-top font-semibold">
                  {r.label}
                </th>
                <td className="py-3 align-top">{r.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="rounded-lg border border-slate/30 bg-white p-5">
          <h3 className="text-xl">Cabins at each site</h3>
          <ul className="mt-3 space-y-3">
            <li className="flex flex-col gap-1">
              <span className="font-semibold">
                <FactText fact={first.name} />
              </span>
              <span>{chosen.cabinNote}</span>
              <span className="text-sm text-slate">
                {chosen.cabins} {chosen.cabins === 1 ? "cabin" : "cabins"} &middot; up to {chosen.maxGuests} guests &middot;{" "}
                {formatPeso(chosen.price)} per night
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
