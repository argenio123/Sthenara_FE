import type { Metadata } from "next";
import { Suspense } from "react";
import { Section } from "@/components/ui/Section";
import { EnquiryForm, EnquiryFormFromUrl } from "@/components/book/EnquiryForm";
import { TermsBox } from "@/components/book/TermsBox";

export const metadata: Metadata = {
  title: "Book",
  description: "Send Sthenara your dates and how many guests to ask about a cabin stay in the Philippines.",
};

export default function BookPage() {
  return (
    <Section
      as="h1"
      eyebrow="Book"
      title="Ask about a stay"
      intro={
        <>
          <p>Send us your dates and how many guests, and we&apos;ll check.</p>
          <p className="mt-2 text-base text-slate">
            Your details stay on this page until you choose how to send them.
          </p>
        </>
      }
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        {/* ?site= is read in the browser so the page stays static; the fallback is the same form. */}
        <Suspense fallback={<EnquiryForm />}>
          <EnquiryFormFromUrl />
        </Suspense>
        <div className="lg:sticky lg:top-24">
          <TermsBox />
        </div>
      </div>
    </Section>
  );
}
