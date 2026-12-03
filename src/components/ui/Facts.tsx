import type { ReactNode } from "react";
import type { Fact } from "@/content/types";
import { formatPeso } from "@/lib/format";
import { FactText } from "./ToConfirm";

type Row = { label: string; fact: Fact<string> | Fact<number>; format?: (v: string | number) => ReactNode };

/** "N cabins | From ₱X | Sleeps 2-4" on cards (05 §6, stat-line pattern). */
export function StatLine({ cabins, from, sleeps }: { cabins: Fact<number>; from: Fact<number>; sleeps: Fact<string> }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <span>
        <FactText fact={cabins} format={(n) => `${n} ${n === 1 ? "cabin" : "cabins"}`} />
      </span>
      <span aria-hidden="true" className="text-slate">|</span>
      <span>
        From <FactText fact={from} format={formatPeso} />
      </span>
      <span aria-hidden="true" className="text-slate">|</span>
      <span>
        Sleeps <FactText fact={sleeps} />
      </span>
    </p>
  );
}

/** One band of short facts under a hero: 2 columns on phone, 4 on desktop. */
export function FactStrip({ items }: { items: Row[] }) {
  return (
    <dl className="grid grid-cols-2 gap-4 rounded-lg bg-tide p-5 md:grid-cols-4" data-reveal="stagger">
      {items.map((it) => (
        <div key={it.label}>
          <dt className="label-caps text-terrace">{it.label}</dt>
          <dd className="mt-1">
            <FactText fact={it.fact as Fact<string | number>} format={it.format} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** "What's included": short labels, no icon set. */
export function IncludedRow({ items }: { items: { label: string; fact: Fact<string> }[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-reveal="stagger">
      {items.map((it) => (
        <li key={it.label} className="lift rounded-lg border border-slate/30 bg-white p-4">
          <p className="label-caps text-terrace">{it.label}</p>
          <p className="mt-1">
            <FactText fact={it.fact} />
          </p>
        </li>
      ))}
    </ul>
  );
}

/** Two-column spec or policy table. */
export function SpecTable({ rows, caption }: { rows: Row[]; caption?: string }) {
  return (
    <table className="w-full border-collapse text-left">
      {caption && <caption className="sr-only">{caption}</caption>}
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className="border-b border-slate/25">
            <th scope="row" className="w-2/5 py-3 pr-4 align-top font-semibold">
              {r.label}
            </th>
            <td className="py-3 align-top">
              <FactText fact={r.fact as Fact<string | number>} format={r.format} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Numbered steps (how a stay works, arriving). */
export function Steps({ steps }: { steps: { title: string; text: ReactNode }[] }) {
  return (
    <ol className="grid gap-4 md:grid-cols-3" data-reveal="stagger">
      {steps.map((s, i) => (
        <li key={s.title} className="lift rounded-lg border border-slate/30 bg-white p-5">
          <p className="font-serif text-3xl text-lagoon" aria-hidden="true">
            {i + 1}
          </p>
          <h3 className="mt-2 text-xl">{s.title}</h3>
          <div className="mt-2 text-basalt">{s.text}</div>
        </li>
      ))}
    </ol>
  );
}
