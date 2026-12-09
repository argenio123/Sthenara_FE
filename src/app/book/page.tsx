import type { Metadata } from "next";
import { PageHero, heroPhoto } from "@/components/ui/PageHero";
import { Suspense } from "react";
import { Section } from "@/components/ui/Section";
import { EnquiryForm, EnquiryFormFromUrl } from "@/components/book/EnquiryForm";
import { TermsBox } from "@/components/book/TermsBox";
import { Promises } from "@/components/home/Promises";

export const metadata: Metadata = {
  title: "Book",
  description:
    "Send Sthenara your dates and the number of guests to ask about a cabin stay in the Philippines. Sending does not book your dates. We confirm by message.",
};

export default function BookPage() {
  return (
    <>
      {/* Hero (7 Dec 2026): "compact", a shorter banner so the form comes sooner. */}
      <PageHero
        variant="compact"
        eyebrow="Book"
        title="Ask about a stay"
        photo={heroPhoto("panorama-right-01")}
        intro={<p>Send your dates and we&apos;ll check.</p>}
      />
      {/* 9 Dec 2026: the reply time and "sending does not book your dates" moved from the intro into the promises. */}
      <Section>
      {/* "How we look after you" (9 Dec 2026): the four promises printed right above the form. */}
      <Promises compact />
      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        {/* ?site= is read in the browser so the page stays static; the fallback is the same form. */}
        <Suspense fallback={<EnquiryForm />}>
          <EnquiryFormFromUrl />
        </Suspense>
        <div className="lg:sticky lg:top-24">
          <TermsBox />
        </div>
      </div>
      </Section>
    </>
  );
}
