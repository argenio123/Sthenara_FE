"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Fact } from "@/content/types";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";

/**
 * How a stay works, as an interactive three-step guide (4 Dec 2026), following the top benchmark sites' step and
 * tab explainers (a tabbed cabin explainer and a three-step arrival guide): a step rail with a progress line, and a
 * panel for the chosen step with what happens, the facts it rests on, and one action. Tabs follow the ARIA tabs
 * pattern: click, or arrow keys, Home and End.
 */
type Step = {
  title: string;
  short: string;
  lead: string;
  points: string[];
  facts: { label: string; fact: Fact<string> }[];
  action: { href: string; label: string };
  icon: ReactNode;
};

const iconProps = {
  width: 28,
  height: 28,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const p = site.policies;

const steps: Step[] = [
  {
    title: "Send us your dates",
    short: "Your dates",
    lead: "On the Book page, pick a site, your dates and the number of guests. We reply to check the dates with you.",
    points: ["Choose the site and the nights", "Tell us how many are coming", "Get a reference number right away"],
    facts: [{ label: "How to pay", fact: p.payment }],
    action: { href: "/book", label: "Send your dates" },
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4M8 14h3M8 17h6" />
      </svg>
    ),
  },
  {
    title: "Get the details before you go",
    short: "The details",
    lead: "Once your stay is confirmed, we send you everything you need to arrive.",
    points: ["Your deposit holds the dates for you", "The exact spot and directions", "What to bring for your site"],
    facts: [
      { label: "Deposit", fact: p.deposit },
      { label: "Exact location", fact: p.exactLocation },
    ],
    action: { href: "/before-you-go", label: "Read Before you go" },
    icon: (
      <svg {...iconProps}>
        <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </svg>
    ),
  },
  {
    title: "Arrive and stay",
    short: "Your stay",
    lead: "Come to the site, settle into your cabin on wheels, and stay the night.",
    points: ["Self check-in with a door code", "A deck, a grill and the view", "Leave by check-out time"],
    facts: [
      { label: "Check-in", fact: p.checkIn },
      { label: "Check-out", fact: p.checkOut },
    ],
    action: { href: "/locations", label: "See the sites" },
    icon: (
      <svg {...iconProps}>
        <path d="M4 20V10l8-6 8 6v10" />
        <path d="M10 20v-5h4v5M2 20h20" />
      </svg>
    ),
  },
];

export function StayStepper() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const step = steps[active];

  const go = (i: number, focus = false) => {
    const next = (i + steps.length) % steps.length;
    setActive(next);
    if (focus) tabs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: steps.length - 1 };
    if (e.key in map) {
      e.preventDefault();
      go(map[e.key], true);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Step rail: three buttons on a progress line. */}
      <div role="tablist" aria-label="How a stay works" onKeyDown={onKeyDown} className="relative grid grid-cols-3 gap-2">
        <div aria-hidden="true" className="absolute left-[16.66%] right-[16.66%] top-7 h-1 rounded-full bg-slate/20">
          <div
            className="h-full rounded-full bg-lagoon transition-[width] duration-500 ease-out"
            style={{ width: `${(active / (steps.length - 1)) * 100}%` }}
          />
        </div>
        {steps.map((s, i) => {
          const on = i === active;
          const done = i < active;
          return (
            <button
              key={s.title}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`stay-tab-${i}`}
              aria-selected={on}
              aria-controls="stay-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => go(i)}
              className="group relative z-10 flex min-h-11 flex-col items-center gap-2 rounded-lg px-1 pb-2 text-center"
            >
              <span
                className={`grid h-14 w-14 place-items-center rounded-full border-2 transition-all duration-300 ${
                  on
                    ? "scale-110 border-lagoon bg-lagoon text-white shadow-lg shadow-lagoon/30"
                    : done
                      ? "border-lagoon bg-white text-lagoon"
                      : "border-slate/40 bg-white text-slate group-hover:border-lagoon group-hover:text-lagoon"
                }`}
              >
                {s.icon}
              </span>
              <span className="label-caps text-terrace">Step {i + 1}</span>
              <span className={`font-serif text-lg leading-tight sm:text-xl ${on ? "text-basalt" : "text-slate group-hover:text-basalt"}`}>
                <span className="sm:hidden">{s.short}</span>
                <span className="hidden sm:inline">{s.title}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Panel for the chosen step; keyed so it fades in again on each change. */}
      <div
        key={active}
        id="stay-panel"
        role="tabpanel"
        aria-labelledby={`stay-tab-${active}`}
        className="fade-up grid gap-6 rounded-xl border border-slate/30 bg-white p-6 shadow-md sm:p-8 md:grid-cols-[1.2fr_1fr]"
      >
        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-3 text-lagoon">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-tide">{step.icon}</span>
            <span className="label-caps text-terrace">
              Step {active + 1} of {steps.length}
            </span>
          </p>
          <h3 className="text-3xl">{step.title}</h3>
          <p className="text-lg">{step.lead}</p>
          <ul className="flex flex-col gap-2">
            {step.points.map((pt) => (
              <li key={pt} className="flex items-start gap-3">
                <span aria-hidden="true" className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lagoon text-xs text-white">
                  &#10003;
                </span>
                {pt}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-between gap-6 rounded-lg bg-tide p-5">
          <dl className="flex flex-col gap-3">
            {step.facts.map((f) => (
              <div key={f.label}>
                <dt className="label-caps text-terrace">{f.label}</dt>
                <dd className="mt-1">
                  <FactText fact={f.fact} />
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={step.action.href}
              className={`inline-flex min-h-11 items-center gap-2 rounded-md px-5 font-semibold transition-colors ${
                // The filled accent is for booking only (01-brand-kit); other steps get the outlined button.
                step.action.href === "/book"
                  ? "bg-lagoon text-white hover:bg-lagoon-deep"
                  : "border border-lagoon bg-white text-lagoon hover:bg-shell"
              }`}
            >
              {step.action.label} <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
