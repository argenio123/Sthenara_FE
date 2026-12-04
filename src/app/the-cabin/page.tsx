import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { Section } from "@/components/ui/Section";
import { PhotoSlot } from "@/components/ui/Slots";
import { FactText } from "@/components/ui/ToConfirm";
import { CabinTypeCard } from "@/components/cabin/CabinTypeCard";
import { cabinTypes } from "@/content/cabins";

export const metadata: Metadata = {
  title: "Our cabins",
  description: "Five Sthenara cabins, all on wheels and towed by truck: what each sleeps, what a night costs, and how they move.",
};

/**
 * The cabins overview (benchmark "Cabin and room pages"): the five cabin types and how cabins move. Photos,
 * what is inside, the spec, the floor plan and the from-price are on each type's own page (/the-cabin/<type>).
 * Removed here at the owner's request, 3 Dec 2026: the standard cabin's sections, the Rates section and the
 * jump bar (with Rates gone it held one link).
 */
export default function CabinPage() {
  const c = site.cabin;

  return (
    <div className="[&>section]:scroll-mt-16">
      {/* The page opens on the cabin types (3 Dec 2026): one card and one page per type, as the top benchmark sites
          list unit types. The separate "The Sthenara cabin" heading was merged in here: it repeated this block. */}
      <Section
        id="types"
        as="h1"
        eyebrow="Our cabins"
        title="Five cabins, all on wheels"
        intro={
          <p>
            Every Sthenara cabin is built on its own road trailer and towed to the site by a pickup or light truck. Open
            one to see its photos, what is inside, its floor plan and how it travels.
          </p>
        }
      >
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-reveal="stagger">
          {cabinTypes.map((c) => (
            <li key={c.slug}>
              <CabinTypeCard cabin={c} headingLevel={2} />
            </li>
          ))}
        </ul>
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
