import type { ReactNode } from "react";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { ShortFact } from "./FactLine";

/**
 * From booking to check-out as one timeline (7 Dec 2026; was 3 arrival steps, 05 §6 rule 3). The leading sites
 * spread this across an FAQ, a help centre and a guide sent after booking; here every stop of the stay sits on one
 * line, in order, with the facts that apply at that moment. Across on a desktop, down on a phone.
 * Copy PROPOSED (02-voice-rules); facts from site only.
 */
type Stop = { when: string; title: string; body: ReactNode };

export function ArrivalSteps() {
  const first = site.locations[0];
  const p = site.policies;
  // One short line per stop (owner, 7 Dec 2026: "too much words, make it simplified"); each shows the full fact
  // instead once that fact changes (ShortFact).
  const stops: Stop[] = [
    { when: "When you book", title: "Confirm your dates", body: <p><ShortFact fact={p.deposit} from="50% to confirm your dates, by GCash or bank transfer" short="50% to confirm" /></p> },
    { when: "Before you travel", title: "Get the exact spot", body: <p><ShortFact fact={p.exactLocation} from="We send the exact spot and directions 3 days before your stay." short="3 days before your stay" /></p> },
    {
      when: "On the road",
      title: "The drive in",
      body: (
        <p>
          <ShortFact fact={first.lastMile} from="The last 1 km is a rough road; most cars pass in dry weather." short="Last 1 km is rough" />; <ShortFact fact={first.parking} from="A 200 m walk on a gravel path" short="200 m walk from parking" />
        </p>
      ),
    },
    {
      when: "Arrival day",
      title: "Check in",
      body: (
        <p>
          From <FactText fact={p.checkIn} />. <ShortFact fact={p.arrival} from="Self check-in: we send you a door code on the day." short="Self check-in with a door code" />
        </p>
      ),
    },
    {
      when: "Leaving day",
      title: "Check out",
      body: (
        <p>
          By <FactText fact={p.checkOut} />
        </p>
      ),
    },
  ];

  return (
    <ol className="relative grid gap-8 lg:grid-cols-5 lg:gap-5" data-reveal="stagger">
      {/* The line the stops sit on: down the left on a phone, across the top on a desktop. */}
      <span aria-hidden="true" className="absolute bottom-2 left-[0.6875rem] top-2 w-px bg-lagoon/40 lg:hidden" />
      <span aria-hidden="true" className="absolute left-2 right-2 top-[0.6875rem] hidden h-px bg-lagoon/40 lg:block" />
      {stops.map((s, i) => (
        <li key={s.when} className="relative pl-10 lg:pl-0 lg:pt-10">
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 grid size-6 place-items-center rounded-full border-2 border-lagoon bg-shell text-xs font-bold text-lagoon"
          >
            {i + 1}
          </span>
          <p className="label-caps text-terrace">{s.when}</p>
          <h3 className="mt-1 text-xl">{s.title}</h3>
          <div className="mt-2 text-basalt">{s.body}</div>
        </li>
      ))}
    </ol>
  );
}
