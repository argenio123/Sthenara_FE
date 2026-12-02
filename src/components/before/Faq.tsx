import type { ReactNode } from "react";
import { site } from "@/content/site";
import { isPending, isSample, type Fact } from "@/content/types";
import { FactText, showSampleMarks } from "@/components/ui/ToConfirm";

/** One line of an answer: a site fact (optionally worded as a sentence) or a fixed line of copy. */
type Answer =
  | { label?: string; fact: Fact<string>; format?: (v: string) => ReactNode }
  | { label?: string; text: string };
type Question = { q: string; answers: Answer[] };

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** "Aircon" -> "Yes, the cabin has aircon."; "A fan" -> "No. Cooling is by a fan." */
function coolingSentence(v: string): string {
  return /aircon|air con|air-con/i.test(v) ? `Yes, the cabin has ${lowerFirst(v)}.` : `No. Cooling is by ${lowerFirst(v)}.`;
}

const first = site.locations[0];

/**
 * Honest-limits FAQ (05 §6 rule 9). Answers are site facts only; while a fact is
 * pending, the answer says so plainly instead of guessing, and a sample answer says it is an example.
 */
const questions: Question[] = [
  { q: "Is there aircon?", answers: [{ fact: site.cabin.cooling, format: coolingSentence }] },
  { q: "Is there Wi-Fi or phone signal?", answers: [{ fact: site.cabin.signal }] },
  {
    q: "Is there power and water?",
    answers: [
      { label: "Power", fact: site.cabin.power },
      { label: "Water", fact: site.cabin.water },
    ],
  },
  {
    q: "Where do we get food?",
    answers: [
      { fact: first.food },
      { label: "Cooking in the cabin", fact: site.cabin.kitchen },
      { label: "Cooking outside", fact: site.cabin.outdoorCooking },
    ],
  },
  { q: "What does the cabin not have?", answers: [{ fact: site.cabin.limits }] },
  { q: "Can I bring my dog?", answers: [{ fact: site.policies.pets }] },
  {
    q: "What if it rains, or a typhoon is coming?",
    answers: [
      { label: "Rain", text: "Your stay goes ahead." },
      { label: "Typhoons", fact: site.policies.weather },
    ],
  },
  {
    q: "Can the cabin move?",
    answers: [{ fact: site.cabin.towable }, { fact: site.policies.moves }],
  },
];

function AnswerBody({ answers }: { answers: Answer[] }) {
  const facts = answers.flatMap((a) => ("fact" in a ? [a.fact] : []));
  const pendingCount = facts.filter((f) => isPending(f)).length;
  const open = pendingCount > 0;
  const allOpen = pendingCount === answers.length;
  const samples = facts.filter((f) => isSample(f)).length;
  const allSample = samples > 0 && samples === answers.length;
  return (
    <div className="space-y-2 px-4 pb-4 sm:px-5">
      {answers.map((a, i) => (
        <p key={a.label ?? i}>
          {a.label && <span className="font-semibold">{a.label}: </span>}
          {"fact" in a ? <FactText fact={a.fact} format={a.format} /> : a.text}
        </p>
      ))}
      {open && (
        <p className="text-slate">
          {allOpen ? "This is not set yet." : "Part of this answer is not set yet."} We will answer it here once it is.
        </p>
      )}
      {!open && showSampleMarks && allSample && <p className="text-slate">This is a sample answer, not a set term yet.</p>}
      {!open && showSampleMarks && samples > 0 && !allSample && (
        <p className="text-slate">Part of this answer is a sample, not a set term yet.</p>
      )}
    </div>
  );
}

export function Faq() {
  return (
    <div className="divide-y divide-slate/25 rounded-lg border border-slate/30 bg-white">
      {questions.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 font-semibold sm:px-5 [&::-webkit-details-marker]:hidden">
            <span>{item.q}</span>
            <span
              aria-hidden="true"
              className="shrink-0 text-2xl leading-none text-lagoon transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <AnswerBody answers={item.answers} />
        </details>
      ))}
    </div>
  );
}
