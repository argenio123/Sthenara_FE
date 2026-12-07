import type { Metadata } from "next";
import { PageHero, heroPhoto } from "@/components/ui/PageHero";
import { mapProvider, servicesSentence } from "@/lib/mapProvider";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "What Sthenara collects through this website, why, who sees it, how long it is kept, and your rights under the Data Privacy Act.",
};

/**
 * Privacy notice (4 Dec 2026), decision 17: the Data Privacy Act of 2012 (RA 10173) asks a business that collects
 * personal data to say what it collects, why, on what basis, who receives it, how long it keeps it, and how people
 * use their rights. Everything here describes what the code does today (src/lib/inquiryStore.ts,
 * src/components/locations/AreaMap.tsx, the five forms). The business name and contact email are the site's
 * samples (decisions 6 and 11) and the retention periods are proposals: the owner (and a lawyer) review this page
 * before launch.
 */
const UPDATED = "4 December 2026";

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-slate/25 py-8 first:border-t-0 first:pt-0">
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      <div className="mt-4 flex max-w-3xl flex-col gap-3 text-lg [&_li]:ml-5 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  const email = <FactText fact={site.contact.email} />;
  return (
    <>
      {/* Hero (7 Dec 2026): "compact", a shorter banner for a page you read. */}
      <PageHero
        variant="compact"
        eyebrow="Privacy"
        title="Privacy notice"
        photo={heroPhoto("basalt-01")}
        intro={<p>How we handle your personal information.</p>}
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <p className="max-w-3xl pt-12 text-lg sm:pt-16">
          How Sthenara handles the personal information you give us through this website, in line with the Data Privacy
          Act of 2012 (Republic Act No. 10173). Last updated {UPDATED}.
        </p>
        <Block id="who" title="Who we are">
          <p>
            <FactText fact={site.brand.businessName} /> runs this website and decides how the information you send is
            used. For anything about your personal information, write to us at {email}.
          </p>
        </Block>

        <Block id="what" title="What we collect, and when">
          <ul>
            <li>
              <strong>Book and Groups forms:</strong> the site, dates and number of guests, your name, your mobile number
              or email, and any message you add. We receive them only when you press &ldquo;Send inquiry&rdquo;.
            </li>
            <li>
              <strong>Host a cabin form:</strong> your name, phone or email, where the land is and what you tell us about
              it. These stay on the page until you choose how to send them (Messenger, Viber, email, or copy and paste),
              so they reach us through that app, not through this website.
            </li>
            <li>
              <strong>Gift a stay form:</strong> the amount, the name of the person the gift is for, your name, your
              mobile number or email, and the message for the card. Like the Host form, these reach us only through the
              app you choose to send them with.
            </li>
            <li>
              <strong>Review form:</strong> the site, cabin and month of your stay, your rating and review, the name to
              show with it, and your booking reference or the mobile or email you booked with. We receive them when you
              press &ldquo;Send review&rdquo;.
            </li>
            <li>
              <strong>Your device&rsquo;s IP address,</strong> for a moment only: to stop the same device sending more
              than five inquiries a minute. It is kept in memory and not saved.
            </li>
          </ul>
          <p>We do not ask for payment details on this website, and we do not use cookies or store anything in your browser.</p>
        </Block>

        <Block id="why" title="Why we use it">
          <ul>
            <li>To answer your inquiry, check dates and arrange your stay or group booking.</li>
            <li>To reply to a landowner about hosting a cabin.</li>
            <li>To arrange and send a gift card you ask for.</li>
            <li>To check that a review comes from a real stay before we show it.</li>
            <li>To keep the records the law requires once you book and pay.</li>
          </ul>
          <p>
            We process this information because you asked us to answer you and to take steps before a booking. The
            Data Privacy Act allows this. We never sell it, and we send no marketing unless you agree to it first.
          </p>
        </Block>

        <Block id="who-sees" title="Who sees it">
          <ul>
            <li>The Sthenara team who answer inquiries and look after your stay.</li>
            <li>
              Anyone visiting this website: a review you sent, once checked, with the name you chose. Your booking
              reference or contact is never shown.
            </li>
            <li>
              The messaging app or email service you choose to write to us with, under that service&rsquo;s own privacy
              policy.
            </li>
            <li>When you pay a deposit, GCash or your bank, under their own privacy policies.</li>
            <li>Government offices, only where the law requires it.</li>
          </ul>
        </Block>

        <Block id="maps" title="Maps on this website">
          <p>
            The maps load their images from {servicesSentence()}. When a map loads, your device asks{" "}
            {mapProvider.provider.services.length > 1 ? "those services" : "that service"} for the images, so it sees
            your IP address, as any website you visit does. Nothing you type into our forms is sent to it.
          </p>
        </Block>

        <Block id="how-long" title="How long we keep it">
          <ul>
            <li>Inquiries that do not become a booking: deleted 12 months after we receive them.</li>
            <li>Bookings and payments: kept for as long as Philippine tax and business law requires, then deleted.</li>
            <li>
              Reviews: shown until you ask us to take yours down. The booking reference or contact sent with a review is
              deleted once we have checked it.
            </li>
          </ul>
          <p>Inquiries and reviews are saved on our server, which only the Sthenara team can reach.</p>
        </Block>

        <Block id="rights" title="Your rights">
          <p>Under the Data Privacy Act you can:</p>
          <ul>
            <li>be told how your information is used (this page);</li>
            <li>see the information we hold about you, and get a copy;</li>
            <li>have it corrected if it is wrong;</li>
            <li>object to its use, and have it blocked or deleted;</li>
            <li>be compensated for damage caused by its misuse.</li>
          </ul>
          <p>
            To use any of these, write to {email} with your name and, if you have one, your inquiry reference (for
            example STH-7K2Q). We reply within 15 working days.
          </p>
          <p>
            If you are not happy with our answer, you can complain to the National Privacy Commission at{" "}
            <a href="https://privacy.gov.ph" className="font-semibold text-lagoon underline underline-offset-4">
              privacy.gov.ph
            </a>
            .
          </p>
        </Block>

        <Block id="changes" title="Changes to this notice">
          <p>When this notice changes, we update the date at the top of the page.</p>
        </Block>
      </div>
    </>
  );
}
