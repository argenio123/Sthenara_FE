import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { IncludedRow, SpecTable } from "@/components/ui/Facts";
import { Section } from "@/components/ui/Section";
import { PhotoSlot } from "@/components/ui/Slots";
import { FactText } from "@/components/ui/ToConfirm";
import { CabinHero } from "@/components/cabin/CabinHero";
import { CabinPhotos } from "@/components/cabin/CabinPhotos";
import { RateCard } from "@/components/cabin/RateCard";

export const metadata: Metadata = {
  title: "The cabin",
  description: "What's inside the Sthenara cabin, what a night costs, and what it doesn't have.",
};

const sqm = (n: string | number) => `${n} m²`;

/** One page for the standard cabin (benchmark "Cabin and room pages" and "Rates and offers"). */
export default function CabinPage() {
  const c = site.cabin;
  return (
    <>
      <CabinHero />

      <Section
        title="Inside and out"
        intro="These photos will show the cabin itself. The view outside depends on the site you book."
      >
        <CabinPhotos />
      </Section>

      <Section tone="tide" title="What's included">
        <IncludedRow
          items={[
            { label: "Sleeps", fact: c.sleeps },
            { label: "Bathroom", fact: c.bathroom },
            { label: "Kitchen", fact: c.kitchen },
            { label: "Cooling", fact: c.cooling },
          ]}
        />
      </Section>

      <Section id="spec" title="Full spec">
        <div className="grid gap-10 md:grid-cols-2">
          <SpecTable
            caption="The Sthenara cabin: full spec"
            rows={[
              { label: "Sleeps", fact: c.sleeps },
              { label: "Beds", fact: c.beds },
              { label: "Bathroom", fact: c.bathroom },
              { label: "Kitchen", fact: c.kitchen },
              { label: "Cooling", fact: c.cooling },
              { label: "Power", fact: c.power },
              { label: "Water", fact: c.water },
              { label: "Wi-Fi and signal", fact: c.signal },
              { label: "Floor area", fact: c.areaSqm, format: sqm },
            ]}
          />
          <div>
            <h3 className="text-2xl">Floor plan</h3>
            <div className="mt-4">
              <PhotoSlot label="floor plan" ratio="4/3" />
            </div>
          </div>
        </div>
      </Section>

      <Section
        tone="tide"
        title="What the cabin doesn't have"
        intro="We list what's missing here, so nothing surprises you when you arrive."
      >
        <div className="max-w-2xl rounded-lg border border-slate/30 bg-white p-5">
          <FactText fact={c.limits} />
        </div>
      </Section>

      <Section id="rates" title="Rates">
        <RateCard />
      </Section>

      <Section tone="tide" title="The cabin can move">
        <div className="max-w-2xl space-y-4 text-lg">
          <p>
            <FactText fact={c.towable} />
          </p>
          <p>That lets us place a cabin where a building could not go, and move it when a better site comes up.</p>
          <div>
            <p className="label-caps text-terrace">How often cabins move, and how we tell you</p>
            <p className="mt-1">
              <FactText fact={site.policies.moves} />
            </p>
          </div>
          <p>
            <Link
              href="/locations"
              className="inline-flex min-h-11 items-center font-semibold text-lagoon underline underline-offset-4"
            >
              See locations
            </Link>
          </p>
        </div>
      </Section>
    </>
  );
}
