import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { Button } from "@/components/ui/Button";
import { faqTopics } from "@/components/before/Faq";

/**
 * Before you go on the home page (7 Dec 2026). Was one line and a button; now the answers guests look for first
 * (check-in and check-out, the deposit and rebooking, how arrival works, what to pack, the questions) as four cards,
 * each opening its part of /before-you-go. The leading sites hide these behind a footer "FAQ" link; here they are on
 * the home page, with the same facts as the full page. The whole card is the link.
 */
const p = site.policies;
const questionCount = faqTopics.reduce((n, t) => n + t.questions.length, 0);

const cards: { href: string; label: string; title: string; body: ReactNode }[] = [
  {
    href: "/before-you-go#terms",
    label: "Times",
    title: "Check-in and check-out",
    body: (
      <>
        In from <FactText fact={p.checkIn} />, out by <FactText fact={p.checkOut} />.
      </>
    ),
  },
  {
    href: "/before-you-go#terms",
    label: "Terms",
    title: "Deposit and changing dates",
    body: <FactText fact={p.cancellation} />,
  },
  {
    href: "/before-you-go#arriving",
    label: "Arriving",
    title: "From booking to the door",
    body: <FactText fact={p.arrival} />,
  },
  {
    href: "/before-you-go#bring",
    label: "Packing",
    title: "What to bring",
    body: "A packing checklist for couples, barkada and families. Tick each item as you pack.",
  },
];

export function BeforeYouGoLink() {
  return (
    <section id="before-you-go" aria-labelledby="before-you-go-title" className="bg-tide text-basalt">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <div className="flex flex-col items-start" data-reveal>
          <p className="label-caps text-terrace">Know before you book</p>
          <h2 id="before-you-go-title" className="mt-2 text-3xl sm:text-4xl">
            Before you go
          </h2>
          <p className="mt-4 max-w-md text-lg">
            Times, rules and terms for your stay, how to get to the cabin, what to pack, and answers to {questionCount} questions, all on
            one page.
          </p>
          <Button href="/before-you-go" variant="secondary" className="mt-8">
            See the details
          </Button>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2" data-reveal="stagger">
          {cards.map((c) => (
            <li key={c.title} className="lift">
              <Link
                href={c.href}
                className="group flex h-full flex-col rounded-lg border border-slate/30 bg-white p-5 hover:border-lagoon"
              >
                <span className="label-caps text-terrace">{c.label}</span>
                <span className="mt-2 font-serif text-xl">{c.title}</span>
                <span className="mt-2 flex-1">{c.body}</span>
                <span className="mt-4 text-sm font-semibold text-lagoon">
                  Read more <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
