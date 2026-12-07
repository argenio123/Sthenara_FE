import type { ReactNode } from "react";
import { isPending, isSample, shownValue, type Fact } from "@/content/types";
import { FactText, SampleTag } from "@/components/ui/ToConfirm";

/** True when To-confirm chips are hidden for screenshots shared outside the team. */
export const pendingHidden = process.env.NEXT_PUBLIC_HIDE_PENDING === "1";

/**
 * "Label: value" on its own line. When the fact is pending (not a sample) and chips are hidden,
 * the whole line goes, so no label is left standing with nothing after it.
 */
export function FactLine<T>({
  label,
  fact,
  format,
  className,
}: {
  label: string;
  fact: Fact<T>;
  format?: (v: T) => ReactNode;
  className?: string;
}) {
  if (isPending(fact) && pendingHidden) return null;
  return (
    <p className={className}>
      {label}: <FactText fact={fact} format={format} />
    </p>
  );
}

/**
 * A short version of a fact for a page that needs few words (owner, 7 Dec 2026: "too much words, make it simplified").
 * The short words show only while the fact still says exactly what they were written from (`from`); once the fact
 * changes, the full new wording shows instead, so the page can never say something the fact no longer says.
 */
export function ShortFact<T>({ fact, from, short, format }: { fact: Fact<T>; from: string; short: ReactNode; format?: (v: T) => ReactNode }) {
  const v = shownValue(fact);
  if (v !== undefined && v !== null && String(v) === from) {
    return (
      <>
        {short}
        {isSample(fact) && <SampleTag decision={fact.decision} />}
      </>
    );
  }
  return <FactText fact={fact} format={format} />;
}
