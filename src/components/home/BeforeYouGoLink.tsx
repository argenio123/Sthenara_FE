import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";

/** Points to the policies and arrival page. */
export function BeforeYouGoLink() {
  return (
    <Section
      id="before-you-go"
      tone="tide"
      title="Before you go"
      intro="Check-in and check-out times, the deposit, rebooking, bad weather, and what to pack, all on one page."
    >
      <Button href="/before-you-go" variant="secondary">
        See the details
      </Button>
    </Section>
  );
}
