import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { IncludedRow, SpecTable } from "@/components/ui/Facts";
import { Section } from "@/components/ui/Section";
import { PhotoSlot } from "@/components/ui/Slots";
import { FactText, SampleTag } from "@/components/ui/ToConfirm";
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
            <figure className="mt-4">
              <Image
                src="/images/concept/floor-plan-sample.svg"
                alt="Sample floor plan of a cabin about 6.5 m by 3 m: a queen bed under a wide window at one end, an aircon unit on the wall, a kitchenette with a two-burner stove and small fridge along the back wall, the entry door onto a small deck in the middle, and a toilet and shower at the other end."
                width={1300}
                height={640}
                unoptimized
                style={{ aspectRatio: "1300 / 640" }}
                className="h-auto w-full rounded-lg border border-slate/30 bg-white"
              />
              <figcaption className="mt-2 text-sm text-slate">
                Sample floor plan. The real layout depends on the cabin model.
                <SampleTag decision={4} />
              </figcaption>
            </figure>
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
          <PhotoSlot
            label="a cabin on its trailer, hitched for the move"
            ratio="3/2"
            image="towable"
            sizes="(min-width: 768px) 672px, calc(100vw - 2rem)"
          />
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
