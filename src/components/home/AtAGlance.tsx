import type { ReactNode } from "react";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { formatPeso } from "@/lib/format";
import { areas } from "@/content/areas";
import { cabinTypes } from "@/content/cabins";

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="lift rounded-lg border border-slate/30 bg-white p-5 shadow-sm">
      <dt className="label-caps text-terrace">{label}</dt>
      <dd className="mt-2 flex flex-col items-start gap-1">{children}</dd>
    </div>
  );
}

/**
 * Where / what / from: the first three questions, answered under the photo, across all sites and cabin types
 * (3 Dec 2026). The cards overlap the bottom of the full-width hero, so the answers sit on the first screen's
 * edge. Counts and prices come from the site, area and cabin data (all samples for now).
 */
export function AtAGlance() {
  const first = site.locations[0];
  const open = areas.filter((a) => a.status === "open").length;
  const guests = cabinTypes.map((c) => Number.parseInt(c.guests, 10)).filter(Number.isFinite);
  const maxGuests = Math.max(...cabinTypes.map((c) => Number.parseInt(c.guests.split(/[-–]/).pop() ?? "2", 10)));
  const fromRate = Math.min(...cabinTypes.map((c) => c.rate));
  return (
    <section aria-label="The stay at a glance" className="relative z-10 bg-shell">
      <dl className="fade-up mx-auto -mt-8 grid max-w-6xl gap-4 px-4 pb-12 sm:px-6 md:-mt-12 md:grid-cols-3">
        <Item label="Where">
          <span className="font-semibold">{areas.length} sites across the Philippines</span>
          <span>
            {open} open now: <FactText fact={first.name} />, <FactText fact={first.driveFromManila} />
          </span>
        </Item>
        <Item label="What">
          <span className="font-semibold">{cabinTypes.length} cabins, all on wheels</span>
          <span>
            Sleep {Math.min(...guests)} to {maxGuests} guests
          </span>
        </Item>
        <Item label="From">
          <span className="font-semibold">{formatPeso(fromRate)}</span>
          <span>per night for 2 guests</span>
        </Item>
      </dl>
    </section>
  );
}
