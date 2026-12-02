import type { Metadata } from "next";
import { site } from "@/content/site";
import { WhatWeDo } from "@/components/about/WhatWeDo";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { PhotoSlot } from "@/components/ui/Slots";
import { FactText } from "@/components/ui/ToConfirm";

export const metadata: Metadata = {
  title: "About",
  description: "Who runs Sthenara, what we do ourselves, and what the name means.",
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
      >
        <div className="max-w-3xl">
          <PhotoSlot
            label="a cabin behind a Philippine beach"
            ratio="3/2"
            image="coast"
            sizes="(min-width: 800px) 768px, 100vw"
          />
        </div>
      </Section>

      <Section tone="tide" title="Who runs Sthenara">
        <div className="grid items-start gap-6 md:grid-cols-2">
          <PhotoSlot label="who runs Sthenara" ratio="4/3" />
          <p className="text-lg">
            <FactText fact={site.brand.whoRunsIt} />
          </p>
        </div>
      </Section>

      <Section title="What we do ourselves">
        <WhatWeDo />
      </Section>

      <Section tone="tide" title="Our cabins are on wheels">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-4 text-lg">
            <p>
              <FactText fact={site.cabin.towable} />
            </p>
            <p className="text-base">
              How often cabins move, and how we tell you: <FactText fact={site.policies.moves} />
            </p>
          </div>
          <PhotoSlot
            label="a cabin on its trailer, hitched for the move"
            ratio="3/2"
            image="towable"
            className="min-w-0"
            sizes="(min-width: 1152px) 536px, (min-width: 768px) 50vw, 100vw"
          />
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
