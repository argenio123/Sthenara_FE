import { site } from "@/content/site";
import { FactText, SampleTag } from "@/components/ui/ToConfirm";
import { nightsBetween, type Enquiry } from "@/lib/enquiry";
import { formatNights, formatPeso } from "@/lib/format";
import { formatDay } from "./bookForm";
import type { CabinType } from "@/content/cabins";
import { cabinRates, quoteHeadline, quoteStay } from "./stayTotal";

type Props = { enquiry: Enquiry; siteName: string; cabin?: CabinType; onEdit: () => void; onContinue: () => void };

export const primaryClass =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-lagoon px-5 py-2 font-semibold text-white transition-colors hover:bg-lagoon-deep";
export const secondaryClass =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-lagoon px-5 py-2 font-semibold text-lagoon transition-colors hover:bg-tide";

/** Step 2: the guest checks the details and sees the total for the nights and guests chosen. */
export function Summary({ enquiry: e, siteName, cabin, onEdit, onContinue }: Props) {
  const nights = nightsBetween(e.checkIn, e.checkOut);
  // A chosen cabin is priced from its own rate (task 46); otherwise the site's rates.
  const quote = quoteStay(e.checkIn, e.checkOut, e.guests, cabin ? cabinRates(cabin, site.rates) : site.rates);
  const details = [
    { label: "Site", value: siteName },
    ...(cabin ? [{ label: "Cabin", value: cabin.name }] : []),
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
      <dl className="mt-3 space-y-4">
        <div>
          <dt className="label-caps text-slate">Total</dt>
          <dd className="mt-1">
            {quote ? (
              <>
                <span className="text-xl font-semibold">{quoteHeadline(quote)}</span>
                {quote.sample && quote.decision !== null && <SampleTag decision={quote.decision} />}
              </>
            ) : (
              "We confirm the total by message."
            )}
          </dd>
        </div>
        {quote && (
          <div>
            <dt className="label-caps text-slate">How it adds up</dt>
            <dd className="mt-1">
              <ul className="max-w-md divide-y divide-slate/20 rounded-lg border border-slate/25 bg-white">
                {quote.lines.map((l) => (
                  <li key={l.label} className="flex flex-wrap justify-between gap-x-4 px-3 py-2">
                    <span>{l.label}</span>
                    <span className="tabular-nums">{formatPeso(l.amount)}</span>
                  </li>
                ))}
                <li className="flex flex-wrap justify-between gap-x-4 px-3 py-2 font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPeso(quote.total)}</span>
                </li>
              </ul>
              <p className="mt-2 text-sm text-slate">
                The rate covers 2 guests. Friday, Saturday and holiday nights cost the weekend rate, so we confirm the
                final total by message.
              </p>
            </dd>
          </div>
        )}
        <div>
          <dt className="label-caps text-slate">Deposit</dt>
          <dd className="mt-1">
            <FactText fact={site.policies.deposit} />
          </dd>
        </div>
        {/* The law (RA 9994, RA 10754), decision 16. The form does not ask who is a senior or PWD, so the total
            above cannot include it; it comes off when the stay is confirmed. */}
        <div>
          <dt className="label-caps text-slate">Senior citizens and PWD</dt>
          <dd className="mt-1">
            <FactText fact={site.policies.seniorPwd} />
            <span className="mt-1 block text-sm text-slate">
              This is not in the total above. Tell us in your message, and we take it off when we confirm.
            </span>
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-slate">Sending this does not book or hold your dates. We confirm by message.</p>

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
