import { areas } from "@/content/areas";
import { Section } from "@/components/ui/Section";
import { LocationsExplorer } from "@/components/locations/LocationsExplorer";

/**
 * Where you'll stay (3 Dec 2026): the same large cards as /locations, each card with its photo, status and its own
 * map of the approximate area. The home page shows five at a time (7 Dec 2026: the first across the full width, then
 * two to a row) and links to /locations for the rest. Planned areas say so on every card (src/content/areas.ts).
 * No filter here since 9 Dec 2026 (owner): "How far do you want to go?" with region and city is on /locations.
 */
export function FirstSite() {
  const planned = areas.filter((a) => a.status === "planned").length;
  return (
    <Section
      id="the-site"
      tone="tide"
      wide
      title="Where you'll stay"
      intro={
        <p>
          One site is open for inquiries. {planned} more areas are planned across Luzon, the Visayas and Mindanao. Each
          card has a map of the general area, and the locations page shows how far each one is from you.
        </p>
      }
    >
      <LocationsExplorer max={5} featureFirst filters={false} />
    </Section>
  );
}
