import type { Metadata } from "next";
import { site } from "@/content/site";
import { isSample } from "@/content/types";
import { HostInquiryForm } from "@/components/host/HostInquiryForm";
import { Section } from "@/components/ui/Section";
import { FactText, SampleTag } from "@/components/ui/ToConfirm";

export const metadata: Metadata = {
  title: "Host a cabin",
  description: "Have land within reach of Manila? How a Sthenara cabin could stand on it, and how to tell us about your land.",
};

/**
 * Landowner page (benchmark cards "Navigation" d=3 and "Brand story" d=15). Whose land the
 * cabins stand on is undecided (decision 3), so the whole model is shown as a sample.
 * Reached from the footer only, not the top menu.
 */
export default function HostPage() {
  const land = site.land;
  return (
    <>
      <Section
        as="h1"
        eyebrow="For landowners"
        title="Host a cabin"
        intro={
          <>
            <p>Have land within reach of Manila? We could place a Sthenara cabin on it and run the stays.</p>
            <p className="mt-3 text-base">
              How hosting works is not decided yet. This page shows an example of how it could work.
              {isSample(land) && <SampleTag decision={land.decision} />}
            </p>
          </>
        }
      >
        <p className="max-w-2xl">
          <span className="font-semibold">Whose land the cabins stand on:</span> <FactText fact={land} />
        </p>
      </Section>

      <Section tone="tide" title="What we supply and handle">
        <ul className="grid gap-4 sm:grid-cols-3" data-reveal="stagger">
          <li className="lift rounded-lg border border-slate/30 bg-white p-5">
            <h3 className="text-xl">The cabin</h3>
            <p className="mt-2">We bring a Sthenara cabin on its trailer and set it up on a spot we agree with you.</p>
          </li>
          <li className="lift rounded-lg border border-slate/30 bg-white p-5">
            <h3 className="text-xl">Bookings and guests</h3>
            <p className="mt-2">We answer inquiries, take bookings, and look after guests before and during their stay.</p>
          </li>
          <li className="lift rounded-lg border border-slate/30 bg-white p-5">
            <h3 className="text-xl">Moving it</h3>
            <p className="mt-2">
              <FactText fact={site.cabin.towable} />
            </p>
          </li>
        </ul>
        <p className="mt-3 text-sm text-slate">
          An example of the arrangement, not a set offer.
          {isSample(land) && <SampleTag decision={land.decision} />}
        </p>
      </Section>

      <Section title="What makes a good site">
        <ul className="max-w-2xl list-disc space-y-2 pl-5 text-lg">
          <li>About 2 to 3 hours by car from Manila</li>
          <li>A road in that a car towing a cabin can use</li>
          <li>A level spot for a towable cabin</li>
        </ul>
        <p className="mt-3 text-sm text-slate">
          Example criteria until the land model is decided.
          {isSample(land) && <SampleTag decision={land.decision} />}
        </p>
      </Section>

      <Section tone="tide" id="tell-us">
        <HostInquiryForm />
      </Section>
    </>
  );
}
