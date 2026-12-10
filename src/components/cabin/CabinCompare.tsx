import Link from "next/link";
import { areas } from "@/content/areas";
import type { CabinType } from "@/content/cabins";
import { formatPeso } from "@/lib/format";

/**
 * The five cabins side by side (task 44, 10 Dec 2026), as the leading cabin sites compare their unit types in one
 * table: sleeps, beds, size, bathroom, kitchen, cooling, how it travels, the from-price and where it stands. The
 * home page's "Compare all cabins" lands here (#compare, task 49). On a phone the table scrolls sideways with the
 * row names fixed on the left. Values are the planned designs in src/content/cabins.ts.
 */
export function CabinCompare({ cabins }: { cabins: CabinType[] }) {
  const where = (c: CabinType) => {
    const here = c.sites.map((s) => areas.find((a) => a.slug === s)).filter((a) => a !== undefined);
    const open = here.filter((a) => a.status === "open");
    return open.length > 0
      ? `Open at ${open.map((a) => a.name).join(", ")}; ${here.length - open.length} planned`
      : `${here.length} planned areas, not open yet`;
  };
  const rows: { label: string; value: (c: CabinType) => string }[] = [
    { label: "Sleeps", value: (c) => c.sleeps },
    { label: "Beds", value: (c) => c.beds },
    { label: "Floor area", value: (c) => `${c.areaSqm} m²` },
    { label: "Bathroom", value: (c) => c.bathroom },
    { label: "Kitchen", value: (c) => c.kitchen },
    { label: "Cooling", value: (c) => c.cooling },
    { label: "On the road", value: (c) => `${c.lengthM} × ${c.widthM} m trailer, ${c.axles} axles, towed by ${c.towedBy}` },
    { label: "From, per night for 2", value: (c) => formatPeso(c.rate) },
    { label: "Where", value: where },
  ];
  return (
    <div className="overflow-x-auto rounded-xl border border-slate/25 bg-white">
      <table className="w-full min-w-[56rem] border-collapse text-left text-sm sm:text-base">
        <caption className="sr-only">The five Sthenara cabins compared</caption>
        <thead>
          <tr className="border-b border-slate/25">
            <th scope="col" className="sticky left-0 z-10 bg-white px-4 py-3 label-caps text-slate">
              Cabin
            </th>
            {cabins.map((c) => (
              <th key={c.slug} scope="col" className="px-4 py-3 align-bottom">
                <Link href={`/the-cabin/${c.slug}`} className="font-serif text-xl underline-offset-4 hover:underline">
                  {c.name}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate/20">
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row" className="sticky left-0 z-10 bg-white px-4 py-3 align-top label-caps text-slate">
                {r.label}
              </th>
              {cabins.map((c) => (
                <td key={c.slug} className="px-4 py-3 align-top">
                  {r.value(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
