import type { Metadata } from "next";
import { PageHero, heroButton, heroPhoto } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { GiftForm } from "@/components/gift/GiftForm";
import { giftTerms } from "@/content/gift";

export const metadata: Metadata = {
  title: "Gift a stay",
  description:
    "Give someone a night in a Sthenara cabin on wheels. Choose an amount and tell us who it is for. We send a gift card that never expires and works at any open site.",
};

const steps: { title: string; body: string }[] = [
  { title: "Choose and send", body: "Pick an amount, add their name and a message, then send the request from your own messaging app." },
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
      {/* Hero (7 Dec 2026): "editorial", an oversized headline with the photo as a framed inset. */}
      <PageHero
        variant="editorial"
        eyebrow="Gift a stay"
        title="Give a night under the stars"
        photo={heroPhoto("panorama-right-02")}
        intro={
          <p>A gift card that never expires.</p>
        }
      >
        <a href="#gift-form" className={heroButton}>
          Choose a gift
        </a>
      </PageHero>

      <Section
        id="gift-form"
        intro={
          <p>
            For a stay in a cabin on wheels, at any of our open sites. They choose the place, the cabin and the dates.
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
