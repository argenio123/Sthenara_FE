import { site } from "@/content/site";
import { Steps } from "@/components/ui/Facts";
import { FactLine } from "./FactLine";

/** Arrival in 3 steps (05 §6 rule 3). Copy PROPOSED (02-voice-rules); facts from site only. */
export function ArrivalSteps() {
  const first = site.locations[0];
  const p = site.policies;
  return (
    <Steps
      steps={[
        {
          title: "Before you leave",
          text: (
            <>
              <p>You get the address and directions before you travel.</p>
              <FactLine className="mt-2" label="When we share the exact spot" fact={p.exactLocation} />
            </>
          ),
        },
        {
          title: "On the road",
          text: (
            <>
              <FactLine label="The last stretch" fact={first.lastMile} />
              <FactLine className="mt-2" label="Parking" fact={first.parking} />
            </>
          ),
        },
        {
          title: "At the cabin",
          text: (
            <>
              <FactLine label="How arrival works" fact={p.arrival} />
              <FactLine className="mt-2" label="Check-in" fact={p.checkIn} />
              <FactLine className="mt-2" label="Check-out" fact={p.checkOut} />
              <FactLine className="mt-2" label="Who to call on the day" fact={site.contact.phone} />
            </>
          ),
        },
      ]}
    />
  );
}
