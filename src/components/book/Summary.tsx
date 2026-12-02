import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { nightsBetween, type Enquiry } from "@/lib/enquiry";
import { formatNights, formatPeso } from "@/lib/format";
import { formatDay } from "./bookForm";

type Props = { enquiry: Enquiry; siteName: string; onEdit: () => void; onContinue: () => void };

export const primaryClass =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-lagoon px-5 py-2 font-semibold text-white transition-colors hover:bg-lagoon-deep";
export const secondaryClass =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-lagoon px-5 py-2 font-semibold text-lagoon transition-colors hover:bg-tide";

/** Step 2: the guest checks the details, plus the price items still to confirm. */
export function Summary({ enquiry: e, siteName, onEdit, onContinue }: Props) {
  const nights = nightsBetween(e.checkIn, e.checkOut);
  const details = [
    { label: "Site", value: siteName },
    { label: `Dates (${formatNights(nights)})`, value: `${formatDay(e.checkIn)} to ${formatDay(e.checkOut)}` },
    { label: "Guests", value: String(e.guests) },
    { label: "Your name", value: e.name.trim() },
    { label: "Mobile or email", value: e.contact.trim() },
    ...(e.message ? [{ label: "Message", value: e.message }] : []),
  ];
  return (
    <div>
      <dl className="divide-y divide-slate/20 rounded-xl border border-slate/25 bg-white">
        {details.map((d) => (
          <div key={d.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
            <dt className="label-caps text-slate">{d.label}</dt>
            <dd className="break-words whitespace-pre-line">{d.value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-8 text-xl">Price</h3>
      <dl className="mt-3 space-y-3">
        <div>
          <dt className="label-caps text-slate">Per night for 2 guests</dt>
          <dd className="mt-1">
            <FactText fact={site.rates.nightlyFor2} format={formatPeso} />
          </dd>
        </div>
        <div>
          <dt className="label-caps text-slate">Deposit</dt>
          <dd className="mt-1">
            <FactText fact={site.policies.deposit} />
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-slate">Sending this does not book or hold your dates.</p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={onContinue} className={primaryClass}>
          Continue
        </button>
        <button type="button" onClick={onEdit} className={secondaryClass}>
          Edit
        </button>
      </div>
    </div>
  );
}
