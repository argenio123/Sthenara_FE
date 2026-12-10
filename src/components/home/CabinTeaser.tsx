import Link from "next/link";
import { cabinTypes } from "@/content/cabins";
import { CabinTypeCard } from "@/components/cabin/CabinTypeCard";
import { Section } from "@/components/ui/Section";

/**
 * The cabins on the home page (3 Dec 2026): the five types as on /the-cabin, all built on road trailers and
 * towed by truck, each card linking to its own page. Values are samples (src/content/cabins.ts).
 * No prices here (owner, 9 Dec 2026): each cabin's price is on its own page and on /the-cabin.
 */
export function CabinTeaser() {
  return (
    <Section
      id="the-cabin"
      tone="tide"
      wide
      eyebrow="Our cabins"
      title="Five cabins, all on wheels"
      intro={
        <p>
          Every Sthenara cabin is built on its own road trailer. A pickup or light truck tows it to the site. Pick the
          one that fits your trip.
        </p>
      }
    >
      {/* 7 Dec 2026 (owner: "the image is too small"): two to a row instead of three, and the first cabin across the
          full width, so every photo is about half again as wide and shown whole at 16:10. */}
      <ul className="grid gap-6 md:grid-cols-2 lg:gap-8" data-reveal="stagger">
        {cabinTypes.map((c, i) => (
          <li key={c.slug} className={i === 0 ? "md:col-span-2" : ""}>
            <CabinTypeCard cabin={c} featured={i === 0} index={i} showPrice={false} />
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <Link
          href="/the-cabin#compare"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-basalt px-5 font-semibold text-basalt transition-colors hover:bg-white"
        >
          Compare all cabins <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    </Section>
  );
}
