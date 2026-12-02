import Link from "next/link";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { formatPeso } from "@/lib/format";

/**
 * Rate card: the "from" rate with its base guest count in the same line, then the
 * extra-guest fee, weekend rate and breakfast (02-voice-rules §4.1). No figure is
 * printed until the owner sets it (decision 5).
 */
export function RateCard() {
  const r = site.rates;
  const rows = [
    {
      label: "Extra guest",
      value: <FactText fact={r.extraGuest} format={(n) => `${formatPeso(n)} per head per night`} />,
    },
    {
      label: "Weekend and holiday",
      value: <FactText fact={r.weekend} format={(n) => `${formatPeso(n)} per night`} />,
    },
    { label: "Breakfast", value: <FactText fact={r.breakfast} /> },
  ];

  return (
    <div className="max-w-2xl rounded-lg border border-slate/30 bg-white p-5 sm:p-6">
      <p className="label-caps text-terrace">Per night</p>
      <p className="mt-2 font-serif text-2xl sm:text-3xl">
        <FactText fact={r.nightlyFor2} format={(n) => `From ${formatPeso(n)} per night for 2 guests`} />
      </p>
      <dl className="mt-5 border-t border-slate/25">
        {rows.map((row) => (
          <div key={row.label} className="grid gap-1 border-b border-slate/25 py-3 sm:grid-cols-[2fr_3fr] sm:gap-4">
            <dt className="font-semibold">{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-sm text-slate">
        Check-in times, the deposit and rebooking rules are on{" "}
        <Link href="/before-you-go" className="font-semibold text-lagoon underline underline-offset-4">
          Before you go
        </Link>
        .
      </p>
    </div>
  );
}
