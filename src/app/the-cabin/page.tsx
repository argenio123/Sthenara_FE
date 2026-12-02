import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { isSample, shownValue } from "@/content/types";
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

/** Jump bar, in page order (benchmark "Navigation": like the jump links on /before-you-go). */
const onThisPage = [
  { href: "#inside", label: "Inside" },
  { href: "#spec", label: "Spec" },
  { href: "#inventory", label: "What's in the cabin" },
  { href: "#limits", label: "Limits" },
  { href: "#rates", label: "Rates" },
  { href: "#floor-plan", label: "Floor plan" },
];

/** One page for the standard cabin (benchmark "Cabin and room pages" and "Rates and offers"). */
export default function CabinPage() {
  const c = site.cabin;
  const inventory = shownValue(c.inventory);
  const limitDetails = shownValue(c.limitDetails);

  return (
    <div className="[&>section]:scroll-mt-16">
      <CabinHero />

      <nav aria-label="On this page" className="border-t border-slate/20 bg-shell">
        <ul className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 py-5 sm:px-6">
          {onThisPage.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="inline-flex min-h-11 items-center rounded-full border border-lagoon px-4 font-medium text-lagoon hover:bg-tide"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Section
        id="inside"
        tone="tide"
        title="Inside and out"
        intro="These photos will show the cabin itself. The view outside depends on the site you book."
      >
        <CabinPhotos />
      </Section>

      <Section title="What's included">
        <IncludedRow
          items={[
            { label: "Sleeps", fact: c.sleeps },
            { label: "Bathroom", fact: c.bathroom },
            { label: "Kitchen", fact: c.kitchen },
            { label: "Cooling", fact: c.cooling },
          ]}
        />
      </Section>

      <Section id="spec" tone="tide" title="Full spec">
        <div className="max-w-3xl rounded-lg bg-white px-4 sm:px-6">
          <SpecTable
            caption="The Sthenara cabin: full spec"
            rows={[
              { label: "Sleeps", fact: c.sleeps },
              { label: "Beds", fact: c.beds },
              { label: "Bathroom", fact: c.bathroom },
              { label: "Kitchen", fact: c.kitchen },
              { label: "Outdoor cooking", fact: c.outdoorCooking },
              { label: "Cooling", fact: c.cooling },
              { label: "Power", fact: c.power },
              { label: "Water", fact: c.water },
              { label: "Wi-Fi and signal", fact: c.signal },
              { label: "Floor area", fact: c.areaSqm, format: sqm },
            ]}
          />
        </div>
      </Section>

      <Section
        id="inventory"
        title="What's in the cabin"
        intro="What you'll find when you arrive, so you know what to leave at home."
      >
        <div className="max-w-2xl rounded-lg border border-slate/30 bg-white p-5">
          <p className="label-caps text-terrace">
            Provided
            {isSample(c.inventory) && <SampleTag decision={c.inventory.decision} />}
          </p>
          {inventory ? (
            <ul className="mt-3 list-disc space-y-2 pl-5 text-lg">
              {inventory.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3">
              <FactText fact={c.inventory} />
            </p>
          )}
        </div>
      </Section>

      <Section
        id="limits"
        tone="tide"
        title="What the cabin doesn't have"
        intro="We list what's missing here, so nothing surprises you when you arrive."
      >
        <div className="max-w-2xl space-y-6">
          <div className="rounded-lg border border-slate/30 bg-white p-5">
            <FactText fact={c.limits} />
          </div>
          <div className="rounded-lg border border-slate/30 bg-white p-5">
            <p className="label-caps text-terrace">
              Practical limits
              {isSample(c.limitDetails) && <SampleTag decision={c.limitDetails.decision} />}
            </p>
            {limitDetails ? (
              <dl className="mt-3 border-t border-slate/25">
                {limitDetails.map((d) => (
                  <div key={d.q} className="grid gap-1 border-b border-slate/25 py-3 sm:grid-cols-[1fr_3fr] sm:gap-4">
                    <dt className="font-semibold">{d.q}</dt>
                    <dd>{d.a}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3">
                <FactText fact={c.limitDetails} />
              </p>
            )}
          </div>
        </div>
      </Section>

      <Section id="rates" title="Rates">
        <RateCard />
      </Section>

      <Section id="floor-plan" tone="tide" title="Floor plan">
        <figure className="max-w-3xl">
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
      </Section>

      <Section title="The cabin can move">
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
    </div>
  );
}
