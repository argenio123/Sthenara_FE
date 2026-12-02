import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { PolicyTable } from "@/components/before/PolicyTable";
import { ArrivalSteps } from "@/components/before/ArrivalSteps";
import { PackingList } from "@/components/before/PackingList";
import { Faq } from "@/components/before/Faq";
import { pendingHidden } from "@/components/before/FactLine";

export const metadata: Metadata = {
  title: "Before you go",
  description:
    "Check-in and check-out, deposit, rebooking and bad-weather terms, how to arrive, what to bring, and answers about the Sthenara cabin.",
};

const onThisPage = [
  { href: "#terms", label: "Times and terms" },
  { href: "#arriving", label: "Arriving" },
  { href: "#bring", label: "What to bring" },
  { href: "#questions", label: "Questions" },
];

export default function BeforeYouGoPage() {
  return (
    <div className="[&>section]:scroll-mt-16">
      <Section
        as="h1"
        eyebrow="Before you go"
        title="What to know before your stay"
        intro={
          <>
            <p>Times, terms, getting there and what to bring, on one page.</p>
            <p className="mt-2">
              Anything marked Sample is an example, not a set term yet.
              {!pendingHidden && " Anything marked To confirm is not set yet."}
            </p>
          </>
        }
      >
        <nav aria-label="On this page">
          <ul className="flex flex-wrap gap-2">
            {onThisPage.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="inline-flex min-h-11 items-center rounded-full border border-lagoon px-4 font-medium text-lagoon hover:bg-tide"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Section>

      <Section
        id="terms"
        tone="tide"
        title="Times and terms"
        intro={
          <p>
            Read these before you book. Rebooking moves your stay to new dates. Cancelling ends the booking. Each
            has its own terms.
          </p>
        }
      >
        <div className="max-w-3xl rounded-lg bg-white p-4 sm:p-6">
          <PolicyTable />
        </div>
      </Section>

      <Section id="arriving" title="Arriving" intro={<p>What happens between booking and your first night.</p>}>
        <ArrivalSteps />
      </Section>

      <Section
        id="bring"
        tone="tide"
        title="What to bring"
        intro={<p>A starting list for a cabin stay in the Philippines. Your site may need more.</p>}
      >
        <PackingList />
      </Section>

      <Section
        id="questions"
        title="Questions"
        intro={<p>Plain answers about the cabin and the stay. If an answer is not set yet, or is only a sample, it says so.</p>}
      >
        <div className="max-w-3xl">
          <Faq />
          <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <p className="text-lg">When you are ready, send us your dates.</p>
            <Button href="/book">Book</Button>
          </div>
        </div>
      </Section>
    </div>
  );
}
