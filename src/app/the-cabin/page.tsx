import type { Metadata } from "next";
import { PageHero, heroPhoto } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { CabinTypeCard } from "@/components/cabin/CabinTypeCard";
import { CabinMoves } from "@/components/cabin/CabinMoves";
import { CabinCompare } from "@/components/cabin/CabinCompare";
import { cabinTypes } from "@/content/cabins";

export const metadata: Metadata = {
  title: "Our cabins",
  description: "Five Sthenara cabins, all on wheels and towed by truck: how many each sleeps, what a night costs, and how they move.",
};

/**
 * The cabins overview (benchmark "Cabin and room pages"): the five cabin types, a table comparing them side by side
 * (#compare, built 10 Dec 2026, task 44) and how cabins move. Photos,
 * what is inside, the spec, the floor plan and the from-price are on each type's own page (/the-cabin/<type>).
 * Removed here at the owner's request, 3 Dec 2026: the standard cabin's sections, the Rates section and the
 * jump bar (with Rates gone it held one link).
 */
export default function CabinPage() {
  return (
    <div className="[&>section]:scroll-mt-16">
      {/* Hero (7 Dec 2026): a full-width photo with the headline; the figures strip along its bottom was removed (owner, 7 Dec). */}
      <PageHero
        variant="full"
        eyebrow="Our cabins"
        title="Your cabin on wheels"
        photo={heroPhoto("gable-04")}
        intro={<p>Five types, each built on its own road trailer.</p>}
      />

      {/* The cabin types (3 Dec 2026): one card and one page per type, as the top benchmark sites list unit types. */}
      <Section
        id="types"
        wide
        intro={
          <p>
            A pickup or light truck tows every Sthenara cabin to its site. Open one to see its photos, what is inside,
            its floor plan and how it moves.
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

      <Section
        id="compare"
        tone="tide"
        wide
        title="Compare the cabins"
        intro={<p>Every cabin side by side. These are planned designs, so sizes, beds and prices may still change.</p>}
      >
        <CabinCompare cabins={cabinTypes} />
      </Section>

      <CabinMoves />
    </div>
  );
}
