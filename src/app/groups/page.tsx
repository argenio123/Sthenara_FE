import type { Metadata } from "next";
import { PageHero, heroButton, heroPhoto } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { FactText } from "@/components/ui/ToConfirm";
import { GroupEnquiryForm } from "@/components/groups/GroupEnquiryForm";
import { GroupFacts } from "@/components/groups/GroupFacts";
import { WhoItsFor } from "@/components/groups/WhoItsFor";
import { site } from "@/content/site";
import { isKnown } from "@/content/types";

export const metadata: Metadata = {
  title: "Groups",
  description:
    "Plan a group stay with Sthenara: packages and prices by group size, how many guests a site holds, how far ahead to ask, booking the whole site, and a short form to ask about dates.",
};

/** Direct line for groups (card d=12). A tel: link is built only from a confirmed number, never a sample. */
function GroupPhone() {
  const phone = site.contact.phone;
  if (isKnown(phone)) {
    return (
      <a href={`tel:${phone.value.replace(/\s+/g, "")}`} className="inline-flex min-h-11 items-center font-semibold text-lagoon underline">
        {phone.value}
      </a>
    );
  }
  return <FactText fact={phone} />;
}

/** Copy is PROPOSED (02-voice-rules §2.2 "Ask about groups", §5 groups). Facts come from site.ts only. */
export default function GroupsPage() {
  return (
    <>
      {/* Hero (7 Dec 2026): a full-width photo with the headline; the figures strip along its bottom was removed (owner, 7 Dec). */}
      <PageHero
        variant="full"
        eyebrow="Groups"
        title="Your group, one site"
        photo={heroPhoto("barrel-03")}
        intro={
          <p>For your barkada, family or team.</p>
        }
      >
        <a href="#ask" className={heroButton}>
          Ask about groups
        </a>
      </PageHero>

      <Section
        tone="tide"
        title="Who group stays are for"
        intro={<p>Tell us your dates and how many of you are coming, and we&apos;ll check what fits.</p>}
      >
        <WhoItsFor />
      </Section>

      <Section title="Packages and numbers">
        <GroupFacts />
      </Section>

      <Section
        id="ask"
        tone="tide"
        title="Ask about groups"
        intro={<p>Fill in the short form. We turn it into a message you can send us, and we reply with what we can offer.</p>}
      >
        <dl className="mb-8 grid max-w-2xl gap-4 rounded-lg bg-white p-5 sm:grid-cols-3">
          <div>
            <dt className="label-caps text-terrace">How far ahead to ask</dt>
            <dd className="mt-1">
              <FactText fact={site.groups.leadTime} />
            </dd>
          </div>
          <div>
            <dt className="label-caps text-terrace">Call or text us</dt>
            <dd className="mt-1">
              <GroupPhone />
            </dd>
          </div>
          <div>
            <dt className="label-caps text-terrace">When we reply</dt>
            <dd className="mt-1">
              <FactText fact={site.contact.replyTime} />
            </dd>
          </div>
        </dl>
        <div className="max-w-2xl rounded-lg bg-shell p-5 sm:p-8">
          <GroupEnquiryForm />
        </div>
      </Section>
    </>
  );
}
