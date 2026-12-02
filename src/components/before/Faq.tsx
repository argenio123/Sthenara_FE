import { site } from "@/content/site";
import { isPending, isSample, type Fact } from "@/content/types";
import { FactText } from "@/components/ui/ToConfirm";

type Answer = { label?: string; fact: Fact<string> };
type Question = { q: string; answers: Answer[] };

/**
 * Honest-limits FAQ (05 §6 rule 9). Answers are site facts only; while a fact is
 * pending, the answer says so plainly instead of guessing, and a sample answer says it is an example.
 */
const questions: Question[] = [
  { q: "Is there aircon?", answers: [{ fact: site.cabin.cooling }] },
  { q: "Is there Wi-Fi or phone signal?", answers: [{ fact: site.cabin.signal }] },
  {
    q: "Is there power and water?",
    answers: [
      { label: "Power", fact: site.cabin.power },
      { label: "Water", fact: site.cabin.water },
    ],
  },
  { q: "What does the cabin not have?", answers: [{ fact: site.cabin.limits }] },
  { q: "Can I bring my dog?", answers: [{ fact: site.policies.pets }] },
  { q: "What if it rains?", answers: [{ fact: site.policies.weather }] },
  {
    q: "Can the cabin move?",
    answers: [{ fact: site.cabin.towable }, { fact: site.policies.moves }],
  },
];

function AnswerBody({ answers }: { answers: Answer[] }) {
  const open = answers.some((a) => isPending(a.fact));
  const example = !open && answers.some((a) => isSample(a.fact));
  return (
    <div className="space-y-2 px-4 pb-4 sm:px-5">
      {answers.map((a, i) => (
        <p key={a.label ?? i}>
          {a.label && <span className="font-semibold">{a.label}: </span>}
          <FactText fact={a.fact} />
        </p>
      ))}
      {open && <p className="text-slate">This is not set yet. We will answer it here once it is.</p>}
      {example && <p className="text-slate">This is a sample answer, not a set term yet.</p>}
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
