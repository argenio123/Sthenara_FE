import Link from "next/link";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";

/** Deposit, rebooking and weather terms beside the form (benchmark page "Book"). */
export function TermsBox() {
  const p = site.policies;
  const rows = [
    { label: "Deposit", fact: p.deposit },
    { label: "Cancelling and changing dates", fact: p.cancellation },
    { label: "Bad weather", fact: p.weather },
    { label: "Senior citizens and PWD", fact: p.seniorPwd },
  ];
  return (
    <aside aria-labelledby="book-terms" className="rounded-xl border border-slate/25 bg-white p-6">
      <h2 id="book-terms" className="text-2xl">
        Booking terms
      </h2>
      <dl className="mt-4 space-y-4">
        {rows.map((r) => (
          <div key={r.label}>
            <dt className="label-caps text-slate">{r.label}</dt>
            <dd className="mt-1">
              <FactText fact={r.fact} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-6">
        <Link href="/before-you-go" className="inline-flex min-h-11 items-center text-lagoon underline underline-offset-4">
          See all terms on Before you go
        </Link>
      </p>
    </aside>
  );
}
