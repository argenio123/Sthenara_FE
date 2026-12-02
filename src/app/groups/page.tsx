import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { GroupEnquiryForm } from "@/components/groups/GroupEnquiryForm";
import { GroupFacts } from "@/components/groups/GroupFacts";
import { WhoItsFor } from "@/components/groups/WhoItsFor";

export const metadata: Metadata = {
  title: "Groups",
  description: "Plan a group stay with Sthenara: how many guests a site holds, whole-site booking and a short form to ask about dates.",
};

/** Copy is PROPOSED (02-voice-rules §2.2 "Ask about groups", §5 groups). Facts come from site.ts only. */
export default function GroupsPage() {
  return (
    <>
      <Section
        as="h1"
        eyebrow="Groups"
        title="Stay together at one site"
        intro={
          <p>
            Bring your barkada, your family or a small team. Tell us your dates and how many of you are coming, and
            we&apos;ll check what fits.
          </p>
        }
      >
        <Button href="#ask" variant="secondary">
          Ask about groups
        </Button>
      </Section>

      <Section tone="tide" title="Who group stays suit">
        <WhoItsFor />
      </Section>

      <Section title="Group stays in numbers">
        <GroupFacts />
      </Section>

      <Section
        id="ask"
        tone="tide"
        title="Ask about groups"
        intro={<p>Fill in the short form. We turn it into a message you can send us, and we reply with what we can offer.</p>}
      >
        <div className="max-w-2xl rounded-lg bg-shell p-5 sm:p-8">
          <GroupEnquiryForm />
        </div>
      </Section>
    </>
  );
}
