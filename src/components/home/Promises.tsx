import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { isKnown } from "@/content/types";

/** Line icons on a 24 px grid, drawn in the text colour. */
const ICON = {
  // A speech bubble with a check: asking is free, nothing is booked.
  ask: "M4 5h16v11H9l-5 4ZM8.5 10.5l2 2 4.5-4.5",
  // A cloud with rain.
  weather: "M7 15a4 4 0 1 1 .6-7.96A5 5 0 0 1 17 8.5a3.5 3.5 0 0 1 0 6.5ZM8 18l-1 2M12 18l-1 2M16 18l-1 2",
  // A clock.
  reply: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7.5V12l3 2",
  // An ID card.
  discount: "M3 6h18v12H3ZM8.5 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5.5 15.5a3 3 0 0 1 6 0M14 10h4M14 13.5h3",
} as const;

type PromiseItem = { key: keyof typeof ICON; title: string; body: ReactNode };

/**
 * The four promises, each taken from terms the site already states. The titles stay general and the line under each
 * is the term itself, so a changed term changes the promise with it (site.ts: policies and contact; the deposit,
 * weather and reply time are samples until the owner sets them, decisions 6 and 7; the senior and PWD discount is
 * the law).
 */
function promises(): PromiseItem[] {
  const p = site.policies;
  return [
    {
      key: "ask",
      title: "Nothing to pay to ask",
      body: <>Sending your dates does not book or hold them. We confirm by message before you pay anything.</>,
    },
    { key: "weather", title: "If a typhoon comes", body: <FactText fact={p.weather} /> },
    { key: "reply", title: "When you hear back", body: <FactText fact={site.contact.replyTime} /> },
    {
      key: "discount",
      title: "Senior and PWD discount",
      // The law (RA 9994, RA 10754), so a short form is safe here; the full wording is in the terms.
      body: isKnown(p.seniorPwd) ? (
        <>20% off your own share of the stay, with no VAT on it. Show your senior citizen or PWD ID at check-in.</>
      ) : (
        <FactText fact={p.seniorPwd} />
      ),
    },
  ];
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/**
 * "How we look after you" (9 Dec 2026): four plain promises with icons, from the existing terms.
 * - On the home page (default): a band of its own, after "How a stay works".
 * - On /book (`compact`): a short row printed right above the form, so the promises sit where the guest decides.
 * The full terms stay in the Booking terms box beside the form and on Before you go.
 */
export function Promises({ compact = false }: { compact?: boolean }) {
  const list = (
    <ul
      className={compact ? "grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4" : "grid gap-6 sm:grid-cols-2 lg:grid-cols-4"}
      data-reveal="stagger"
    >
      {promises().map((pr) => (
        <li
          key={pr.key}
          className={compact ? "flex gap-3" : "flex h-full flex-col gap-3 rounded-2xl border border-slate/20 bg-white p-6"}
        >
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-lagoon/10 text-lagoon">
            <Icon d={ICON[pr.key]} />
          </span>
          <span className="flex min-w-0 flex-col gap-1">
            <span className={compact ? "font-semibold" : "font-serif text-2xl"}>{pr.title}</span>
            <span className={compact ? "text-sm text-slate" : "text-slate"}>{pr.body}</span>
          </span>
        </li>
      ))}
    </ul>
  );

  if (compact) {
    return (
      <section aria-labelledby="promises-title" className="rounded-xl border border-slate/25 bg-tide/60 p-5 sm:p-6">
        <h2 id="promises-title" className="text-2xl">
          How we look after you
        </h2>
        <div className="mt-4">{list}</div>
      </section>
    );
  }

  return (
    <section aria-labelledby="promises-title" className="bg-tide text-basalt">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div data-reveal>
          <p className="label-caps mb-2 text-terrace">Our promises</p>
          <h2 id="promises-title" className="text-3xl sm:text-4xl">
            How we look after you
          </h2>
          <p className="mt-4 max-w-2xl text-lg">Four things we hold to on every stay, taken from our booking terms.</p>
        </div>
        <div className="mt-8">{list}</div>
        <p className="mt-8">
          <Link href="/before-you-go" className="inline-flex min-h-11 items-center text-lagoon underline underline-offset-4">
            Read all the terms on Before you go
          </Link>
        </p>
      </div>
    </section>
  );
}
