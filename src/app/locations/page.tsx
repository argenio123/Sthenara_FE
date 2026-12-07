import type { Metadata } from "next";
import { PageHero, heroPhoto } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { LocationsExplorer } from "@/components/locations/LocationsExplorer";

export const metadata: Metadata = {
  title: "Locations",
  description:
    "Sthenara sites and planned areas across the Philippines, each with its drive time from the nearest big city and a map of the general area.",
};

/**
 * Sites across the Philippines (3 Dec 2026): region filter and large numbered cards, each with its own map
 * of the approximate area (LocationsExplorer).
 * One site is open for inquiries; the rest are planned areas, labelled as such on every card and popup.
 * All of it is sample content until the owner answers decision 2 (src/content/areas.ts).
 */
export default function LocationsPage() {
  return (
    <>
      {/* Hero (7 Dec 2026): a full-width photo with the headline; the figures strip along its bottom was removed (owner, 7 Dec). */}
      <PageHero
        variant="full"
        eyebrow="Locations"
        title="Your next view"
        photo={heroPhoto("18")}
        intro={<p>Chosen sites across the Philippines.</p>}
      />
      <Section
        intro={
          <p>
            One site is open for inquiries. The others are areas we plan to open across Luzon, the Visayas and
            Mindanao. Every card has a map of the general area. We send the exact spot before your stay.
          </p>
        }
      >
        <LocationsExplorer headingLevel={2} />
      </Section>
    </>
  );
}
