import type { ReactNode } from "react";
import { isKnown, isSample, type Fact, type Pending } from "@/content/types";

/** Owner decision numbers are for the owner's review only: hidden when NEXT_PUBLIC_HIDE_PENDING=1. */
const showDecisions = process.env.NEXT_PUBLIC_HIDE_PENDING !== "1";

/** Shows a fact the owner has not set yet. Hidden when NEXT_PUBLIC_HIDE_PENDING=1. */
export function ToConfirm({ item }: { item: Pending }) {
  if (!showDecisions) return null;
  return (
    <span className="to-confirm" data-decision={item.decision}>
      To confirm: {item.confirm}
      <span className="sr-only"> (owner decision {item.decision})</span>
      <span aria-hidden="true">· #{item.decision}</span>
    </span>
  );
}

/**
 * Owner decision, 2 Dec 2026: the "Sample" chips and sample notes are hidden on the pages.
 * Set NEXT_PUBLIC_SHOW_SAMPLE_TAGS=1 to show them again for a review. Hidden or not, a sample
 * is never treated as known (no link, call or hand-off is built from it), robots.txt keeps
 * the site out of search engines, and every sample must be replaced before launch.
 */
export const showSampleMarks = process.env.NEXT_PUBLIC_SHOW_SAMPLE_TAGS === "1";

/**
 * The "Sample" tag that follows a sample value, shown only when showSampleMarks is on.
 * Screen readers then hear "(sample value)"; the decision number stays out of the text.
 */
export function SampleTag({ decision }: { decision: number }) {
  if (!showSampleMarks) return null;
  return (
    <>
      {" "}
      <span className="sample-tag" data-decision={showDecisions ? decision : undefined}>
        Sample
      </span>
      <span className="sr-only"> (sample value)</span>
    </>
  );
}

/**
 * Renders a known fact (optionally formatted), a sample value with its "Sample" tag,
 * or the To-confirm slot. Never pass a format that builds a link: a sample must stay
 * display-only, so link-building callers check isKnown first.
 */
export function FactText<T>({ fact, format }: { fact: Fact<T>; format?: (v: T) => ReactNode }) {
  if (isKnown(fact)) return <>{format ? format(fact.value) : String(fact.value)}</>;
  if (isSample(fact))
    return (
      <>
        {format ? format(fact.sample) : String(fact.sample)}
        <SampleTag decision={fact.decision} />
      </>
    );
  return <ToConfirm item={fact} />;
}
