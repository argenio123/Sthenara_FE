import { site } from "@/content/site";
import { LocationCard } from "@/components/ui/LocationCard";
import { Section } from "@/components/ui/Section";

/**
 * The first site, as a card (one site until the owner names more, decision 2).
 * The home hero already shows the highland concept image, so the card uses the exterior one.
 */
export function FirstSite() {
  return (
    <Section id="the-site" tone="tide" title="Where you'll stay">
      <div className="max-w-md">
        <LocationCard location={site.locations[0]} image="exterior" />
      </div>
    </Section>
  );
}
