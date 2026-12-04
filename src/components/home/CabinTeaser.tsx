import Link from "next/link";
import { cabinTypes } from "@/content/cabins";
import { CabinTypeCard } from "@/components/cabin/CabinTypeCard";
import { Section } from "@/components/ui/Section";

/**
 * The cabins on the home page (3 Dec 2026): the five types as on /the-cabin, all built on road trailers and
 * towed by truck, each card linking to its own page. Values are samples (src/content/cabins.ts).
 */
export function CabinTeaser() {
  return (
    <Section
      id="the-cabin"
      tone="tide"
      eyebrow="Our cabins"
      title="Five cabins, all on wheels"
      intro={
        <p>
          Every Sthenara cabin is built on its own road trailer and towed to the site by a pickup or light truck. Pick
          the one that fits your trip.
        </p>
      }
    >
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-reveal="stagger">
        {cabinTypes.map((c) => (
          <li key={c.slug}>
            <CabinTypeCard cabin={c} />
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <Link
          href="/the-cabin"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-basalt px-5 font-semibold text-basalt transition-colors hover:bg-tide"
        >
          Compare all cabins <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    </Section>
  );
}
