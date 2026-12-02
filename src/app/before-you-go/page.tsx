import type { Metadata } from "next";
import { showSampleMarks } from "@/components/ui/ToConfirm";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { PolicyTable } from "@/components/before/PolicyTable";
import { ArrivalSteps } from "@/components/before/ArrivalSteps";
import { PackingList } from "@/components/before/PackingList";
import { Faq } from "@/components/before/Faq";
import { pendingHidden } from "@/components/before/FactLine";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Before you go",
  description:
    "Check-in and check-out, minimum stay, deposit, rebooking, bad weather, house rules, rate types, how to arrive, what to bring, and answers about the Sthenara cabin.",
};

/** True when any fact in site.ts is still pending (no confirmed value and no sample). */
function hasPending(node: unknown): boolean {
  if (!node || typeof node !== "object") return false;
  if (Array.isArray(node)) return node.some(hasPending);
  if ("confirm" in node && "decision" in node && !("sample" in node) && !("value" in node)) return true;
  if ("sample" in node || "value" in node) return false;
  return Object.values(node).some(hasPending);
}

const showPendingNote = !pendingHidden && hasPending(site);

const onThisPage = [
  { href: "#terms", label: "Times, terms, and rules" },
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
            <p>Times, terms, house rules, getting there, and what to bring, on one page.</p>
            {(showSampleMarks || showPendingNote) && (
              <p className="mt-2">
                {showSampleMarks && "Anything marked Sample is an example, not a set term yet."}
                {showPendingNote && " Anything marked To confirm is not set yet."}
              </p>
            )}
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
        title="Times, terms, and rules"
        intro={
          <p>
            Read these before you book. Rebooking moves your stay to new dates. Cancelling ends the booking. Each
            has its own terms, and each rate type has its own rule.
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
        intro={
          <p>
            A starting list for a cabin stay in the Philippines, then a few extras for who is traveling. Your
            site may need more.
          </p>
        }
      >
        <PackingList />
      </Section>

      <Section
        id="questions"
        title="Questions"
        intro={<p>Plain answers about the cabin and the stay.</p>}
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
