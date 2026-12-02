import type { ReactNode } from "react";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { capitalize, formatPeso } from "@/lib/format";

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-slate/30 bg-white p-5">
      <dt className="label-caps text-terrace">{label}</dt>
      <dd className="mt-2 flex flex-col items-start gap-1">{children}</dd>
    </div>
  );
}

/** Where / what / from: the first three questions, answered under the photo. */
export function AtAGlance() {
  const first = site.locations[0];
  return (
    <section aria-label="The stay at a glance" className="bg-shell">
      <dl className="mx-auto grid max-w-6xl gap-4 px-4 pb-12 sm:px-6 md:grid-cols-3">
        <Item label="Where">
          <span className="font-semibold">
            <FactText fact={first.area} />
          </span>
          <span>
            <FactText fact={first.driveFromManila} format={capitalize} />
          </span>
        </Item>
        <Item label="What">
          <span className="font-semibold">
            <FactText fact={site.cabin.name} />
          </span>
          <span>
            Sleeps <FactText fact={site.cabin.sleeps} />
          </span>
        </Item>
        <Item label="From">
          <span className="font-semibold">
            <FactText fact={site.rates.nightlyFor2} format={formatPeso} />
          </span>
          <span>per night for 2 guests</span>
        </Item>
      </dl>
    </section>
  );
}
