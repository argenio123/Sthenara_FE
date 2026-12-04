import { Section } from "@/components/ui/Section";
import { StayStepper } from "./StayStepper";

/**
 * How a stay works (4 Dec 2026): the interactive three-step guide (StayStepper), between "Where you'll stay" and
 * "Before you go" (owner, 4 Dec). The Sthenara headline that opened it moved to the top of the page (Statement).
 * Each step shows what happens, the facts it rests on (payment, deposit, exact location, check-in and check-out,
 * samples for now: decisions 6, 7, 8) and one action.
 */
export function HowAStayWorks() {
  return (
    <Section
      id="how-it-works"
      title="How a stay works"
      intro="Three steps, from your dates to the cabin door. Tap a step to see more."
    >
      <StayStepper />
    </Section>
  );
}
