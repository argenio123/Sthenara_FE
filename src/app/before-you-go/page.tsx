import type { Metadata } from "next";
import Link from "next/link";
import { showSampleMarks } from "@/components/ui/ToConfirm";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { PolicyTable } from "@/components/before/PolicyTable";
import { ArrivalSteps } from "@/components/before/ArrivalSteps";
import { PackingList } from "@/components/before/PackingList";
import { Faq, faqTopics } from "@/components/before/Faq";
import { FaqSearch } from "@/components/before/FaqSearch";
import { PageHero, heroPhoto } from "@/components/ui/PageHero";
import { pendingHidden } from "@/components/before/FactLine";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Before you go",
  description:
    "Check-in and check-out, minimum stay, deposit, changing dates, bad weather, house rules, price types, how to get there, what to bring, and answers about the Sthenara cabin.",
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

const topics = faqTopics.map((t) => ({ id: t.id, label: t.label }));

/**
 * Before you go, re-laid out 7 Dec 2026 against the leading sites' FAQ and "know before you go" pages: the four key
 * figures first, along the bottom of a photo hero, the terms in four cards, the stay as one timeline from booking to
 * check-out, a packing checklist you can tick off, and the questions grouped by topic with a search box.
 */
export default function BeforeYouGoPage() {
  return (
    <div className="[&>section]:scroll-mt-16">
      {/* Hero (7 Dec 2026): a full-width photo with the headline; the figures strip along its bottom was removed (owner, 7 Dec). */}
      <PageHero
        variant="full"
        eyebrow="Before you go"
        title="Ready for your stay"
        photo={heroPhoto("loft-03")}
        intro={
          <>
            <p>Times, terms, arriving and packing, on one page.</p>
            {(showSampleMarks || showPendingNote) && (
              <p className="mt-2">
                {showSampleMarks && "Anything marked Sample is an example, not a set term yet."}
                {showPendingNote && " Anything marked To confirm is not set yet."}
              </p>
            )}
          </>
        }
      />

      {/* Times, terms, and rules on one screen (owner, 7 Dec 2026): the heading and one line side by side, then the
          four groups in four columns and the rate types in one row. */}
      <section id="terms" aria-labelledby="terms-title" className="scroll-mt-16 bg-tide text-basalt lg:flex lg:min-h-[calc(100svh-65px)] lg:items-center">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-8">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2" data-reveal>
            <h2 id="terms-title" className="text-3xl sm:text-4xl">
              Times, terms, and rules
            </h2>
            <p className="text-lg">Read these before you book.</p>
          </div>
          <div className="mt-6" data-reveal data-reveal-delay="short">
            <PolicyTable />
          </div>
        </div>
      </section>

      <Section
        id="arriving"
        title="From booking to check-out"
      >
        <ArrivalSteps />
      </Section>

      <Section
        id="bring"
        tone="tide"
        title="What to bring"
        intro={
          <p>
            A basic list for a cabin stay in the Philippines, plus a few extras for who is coming. Tick items as you
            pack. Your ticks are saved on this device. Your site may need more.
          </p>
        }
      >
        <PackingList />
      </Section>

      <Section id="questions" title="Questions" intro={<p>Plain answers about the cabin and the stay, by topic.</p>}>
        <FaqSearch topics={topics}>
          <Faq />
        </FaqSearch>
      </Section>

      <section aria-labelledby="before-ready" className="bg-basalt text-shell">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div data-reveal>
            <h2 id="before-ready" className="text-3xl sm:text-4xl">
              Ready when you are
            </h2>
            <p className="mt-2 text-lg text-shell/85">Send us your dates and we will confirm the cabin.</p>
          </div>
          <div className="flex flex-wrap gap-3" data-reveal data-reveal-delay="short">
            <Button href="/book">Book</Button>
            <Link
              href="/locations"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-shell/60 px-5 py-2 font-semibold text-shell transition-colors hover:bg-shell/10"
            >
              See the sites
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
