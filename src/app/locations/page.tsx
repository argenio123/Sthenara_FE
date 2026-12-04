import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { LocationsExplorer } from "@/components/locations/LocationsExplorer";

export const metadata: Metadata = {
  title: "Locations",
  description:
    "Sthenara sites and planned areas across the Philippines, each with its drive time from the nearest main city, on a map of approximate areas.",
};

/**
 * Sites across the Philippines (3 Dec 2026): region filter and large numbered cards, each with its own map
 * of the approximate area (LocationsExplorer).
 * One site is open for inquiries; the rest are planned areas, labelled as such on every card and popup.
 * All of it is sample content until the owner answers decision 2 (src/content/areas.ts).
 */
export default function LocationsPage() {
  return (
    <Section
      as="h1"
      eyebrow="Locations"
      title="Where you can stay"
      intro={
        <p>
          Each stay is a night in a Sthenara cabin, set on a chosen site in the Philippines. One site is open for
          inquiries; the others are areas we plan to open across Luzon, the Visayas and Mindanao. Every card lists the
          drive time from the nearest main city and a map of the site&rsquo;s approximate area. We send the exact spot
          before your stay.
        </p>
      }
    >
      <LocationsExplorer headingLevel={2} />
    </Section>
  );
}
