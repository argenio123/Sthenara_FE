import type { ReactNode } from "react";
import { isPending, type Fact } from "@/content/types";
import { FactText } from "@/components/ui/ToConfirm";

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
