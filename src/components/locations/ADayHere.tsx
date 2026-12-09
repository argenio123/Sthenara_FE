import type { ReactNode } from "react";
import type { ADay, Location } from "@/content/site";
import { isPending, isSample, shownValue } from "@/content/types";
import { Section } from "@/components/ui/Section";
import { SampleTag, ToConfirm } from "@/components/ui/ToConfirm";

const ICON = "h-5 w-5";
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Sunrise, full sun and moon: the three parts of the day. */
const icons: Record<keyof ADay, ReactNode> = {
  morning: (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={ICON} {...stroke}>
      <path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 6v3M4.9 10.9l2 2M19.1 10.9l-2 2M8.5 21h7" />
    </svg>
  ),
  afternoon: (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={ICON} {...stroke}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </svg>
  ),
  evening: (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={ICON} {...stroke}>
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
    </svg>
  ),
};

const parts: { key: keyof ADay; label: string }[] = [
  { key: "morning", label: "Morning" },
  { key: "afternoon", label: "Afternoon" },
  { key: "evening", label: "Evening" },
];

/**
 * "A day here" on each location page (owner, 9 Dec 2026): how a morning, an afternoon and an evening at the site can
 * go, as three cards, each with its time of day, a short title and a line or two. Written from the site's own nearby
 * places and food (src/content/site.ts), so it never names a place the page does not; a sample until the owner
 * confirms it, like the rest of the site's details. On a planned area it says "could go, once the site opens".
 */
export function ADayHere({ location }: { location: Location }) {
  const day = shownValue(location.day);
  const planned = location.status === "planned";
  return (
    <Section
      tone="tide"
      title="A day here"
      intro={
        <p>
          {planned ? "How a day here could go, once the site opens." : "How a day here can go."} The places are real; the
          times are estimates.
          {isSample(location.day) && <SampleTag decision={location.day.decision} />}
        </p>
      }
    >
      {day ? (
        <ol className="grid gap-5 md:grid-cols-3" data-reveal="stagger">
          {parts.map(({ key, label }) => (
            <li key={key} className="flex flex-col gap-3 rounded-2xl border border-slate/20 bg-white p-6 shadow-sm">
              <p className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-mango/20 text-basalt">{icons[key]}</span>
                <span className="label-caps text-terrace">{label}</span>
              </p>
              <h3 className="text-2xl">{day[key].title}</h3>
              <p className="text-basalt">{day[key].text}</p>
            </li>
          ))}
        </ol>
      ) : (
        isPending(location.day) && <ToConfirm item={location.day} />
      )}
    </Section>
  );
}
