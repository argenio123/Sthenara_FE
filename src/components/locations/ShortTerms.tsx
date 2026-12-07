import Link from "next/link";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";

const terms = [
  { label: "Deposit", fact: site.policies.deposit },
  { label: "Changing dates", fact: site.policies.cancellation },
  { label: "Weather", fact: site.policies.weather },
];

/**
 * The short terms (deposit, rebooking, weather) beside Book on a location page
 * (benchmark card "Policies"; decision 7). `bar` is the list inside the "Terms" dropdown of
 * SiteBar (7 Dec 2026); `block` is the phone version that sits just above the BottomBookBar,
 * with a link to the full terms on /before-you-go#terms.
 */
export function ShortTerms({ variant }: { variant: "bar" | "block" }) {
  if (variant === "bar") {
    // Inside the sticky bar's "Terms" dropdown (TermsMenu, 7 Dec 2026): one term per row.
    return (
      <dl aria-label="Short terms" className="space-y-3 text-sm">
        {terms.map((t) => (
          <div key={t.label}>
            <dt className="label-caps text-terrace">{t.label}</dt>
            <dd className="m-0 mt-0.5">
              <FactText fact={t.fact} />
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <aside aria-labelledby="short-terms-title" className="border-t border-slate/25 bg-white px-4 py-5 md:hidden">
      <h2 id="short-terms-title" className="font-sans text-base font-semibold">
        Before you book
      </h2>
      <dl className="mt-2 space-y-2 text-sm">
        {terms.map((t) => (
          <div key={t.label}>
            <dt className="inline font-semibold">{t.label}: </dt>
            <dd className="inline">
              <FactText fact={t.fact} />
            </dd>
          </div>
        ))}
      </dl>
      <Link
        href="/before-you-go#terms"
        className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-lagoon underline underline-offset-4"
      >
        All terms
      </Link>
    </aside>
  );
}
