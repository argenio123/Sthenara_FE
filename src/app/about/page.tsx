import type { Metadata } from "next";
import { site } from "@/content/site";
import { WhatWeDo } from "@/components/about/WhatWeDo";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { PhotoSlot } from "@/components/ui/Slots";
import { FactText } from "@/components/ui/ToConfirm";

export const metadata: Metadata = {
  title: "About",
  description: "Who runs Sthenara, what we do ourselves, and why our cabins are on wheels.",
};

/** Copy is PROPOSED (02-voice-rules; 04-the-sthenara-system §2-§3). Facts come from site.ts only. */
export default function AboutPage() {
  return (
    <>
      <Section
        as="h1"
        eyebrow="About"
        title="About Sthenara"
        intro={<p>Sthenara offers stays in cabins in the Philippines. We choose the sites, place the cabins and look after you while you stay.</p>}
      />

      <Section tone="tide" title="Who runs Sthenara">
        <div className="grid items-start gap-6 md:grid-cols-2">
          <PhotoSlot label="the people who run Sthenara" ratio="4/3" />
          <p className="text-lg">
            <FactText fact={site.brand.whoRunsIt} />
          </p>
        </div>
      </Section>

      <Section title="What we do ourselves">
        <WhatWeDo />
      </Section>

      <Section tone="tide" title="Why our cabins are on wheels">
        <div className="flex max-w-2xl flex-col gap-4 text-lg">
          <p>
            <FactText fact={site.cabin.towable} />
          </p>
          <p>
            That lets us place a cabin where a building could not go, and move it when a better site appears.
          </p>
          <p className="text-base">
            How often cabins move, and how you are told: <FactText fact={site.policies.moves} />
          </p>
        </div>
      </Section>

      <Section title="What the name means">
        <p className="max-w-2xl text-lg">
          <FactText fact={site.brand.nameMeaning} />
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/book">Book</Button>
          <Button href="/the-cabin" variant="secondary">
            See the cabin
          </Button>
        </div>
      </Section>
    </>
  );
}
