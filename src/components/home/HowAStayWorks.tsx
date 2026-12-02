import type { ReactNode } from "react";
import type { Fact } from "@/content/types";
import { site } from "@/content/site";
import { Section } from "@/components/ui/Section";
import { Steps } from "@/components/ui/Facts";
import { FactText } from "@/components/ui/ToConfirm";

/** A labelled fact line inside a step: "Deposit: [value or To confirm]". */
function FactLine({ label, fact }: { label: string; fact: Fact<string> }) {
  return (
    <li>
      <span className="font-semibold">{label}:</span> <FactText fact={fact} />
    </li>
  );
}

function StepText({ lead, children }: { lead: string; children: ReactNode }) {
  return (
    <>
      <p>{lead}</p>
      <ul className="mt-3 space-y-2 text-sm">{children}</ul>
    </>
  );
}

/** How a stay works, in 3 steps (05 §6 rule 3). Each step names the facts it still waits on (decisions 6, 7, 8). */
export function HowAStayWorks() {
  const p = site.policies;
  return (
    <Section id="how-it-works" tone="tide" title="How a stay works" intro="Three steps, from your dates to the cabin door.">
      <Steps
        steps={[
          {
            title: "Send us your dates",
            text: (
              <StepText lead="Pick a site, your dates, and how many guests on the Book page. We reply to check the dates with you.">
                <FactLine label="How to pay" fact={p.payment} />
              </StepText>
            ),
          },
          {
            title: "Get the details before you go",
            text: (
              <StepText lead="Once your stay is confirmed, we send you what you need to arrive.">
                <FactLine label="Deposit" fact={p.deposit} />
                <FactLine label="Exact location" fact={p.exactLocation} />
              </StepText>
            ),
          },
          {
            title: "Arrive and stay",
            text: (
              <StepText lead="Come to the site, settle into the cabin, and stay the night.">
                <FactLine label="Check-in" fact={p.checkIn} />
                <FactLine label="Check-out" fact={p.checkOut} />
              </StepText>
            ),
          },
        ]}
      />
    </Section>
  );
}
