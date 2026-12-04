import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { GiftForm } from "@/components/gift/GiftForm";
import { giftTerms } from "@/content/gift";

export const metadata: Metadata = {
  title: "Gift a stay",
  description:
    "Give someone a night in a Sthenara cabin on wheels. Choose an amount, tell us who it is for, and we send a gift card that never expires and works at any open site.",
};

const steps: { title: string; body: string }[] = [
  { title: "Choose and send", body: "Pick an amount, add their name and a message, and send the request through your own app." },
  { title: "Pay and receive", body: "We reply with how to pay. Once paid, we send you the gift card with its code." },
  { title: "They book", body: "They choose a site, a cabin and dates, and give us the code when they book." },
];

/**
 * Gift a stay (4 Dec 2026). Amounts are SAMPLES tied to the sample cabin rates (content/gift.ts); the no-expiry term
 * is the Gift Check Act of 2017 (RA 10962). Nothing is paid on the site: the form builds a message, like /host.
 */
export default function GiftPage() {
  return (
    <>
      <Section
        as="h1"
        eyebrow="Gift a stay"
        title="Give a night under the stars"
        intro={
          <p>
            A gift card for a stay in a cabin on wheels, at any of our open sites. It never expires, and they choose the
            place, the cabin and the dates.
          </p>
        }
      >
        <div data-reveal>
          <GiftForm />
        </div>
      </Section>

      <Section tone="tide" title="How it works">
        <ol data-reveal="stagger" className="grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-xl bg-white p-6">
              <span
                aria-hidden="true"
                className="block text-5xl leading-none text-terrace"
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif", fontWeight: 600, fontVariantNumeric: "lining-nums" }}
              >
                {i + 1}
              </span>
              <h3 className="mt-3 text-xl">{s.title}</h3>
              <p className="mt-2 text-slate">{s.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Plain terms">
        <ul data-reveal className="flex max-w-3xl list-disc flex-col gap-3 pl-5 marker:text-terrace">
          {giftTerms.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Section>
    </>
  );
}
