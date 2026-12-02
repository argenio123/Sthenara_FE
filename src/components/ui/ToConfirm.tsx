import type { ReactNode } from "react";
import { isKnown, type Fact, type Pending } from "@/content/types";

/** Shows a fact the owner has not set yet. Hidden when NEXT_PUBLIC_HIDE_PENDING=1. */
export function ToConfirm({ item }: { item: Pending }) {
  if (process.env.NEXT_PUBLIC_HIDE_PENDING === "1") return null;
  return (
    <span className="to-confirm" data-decision={item.decision}>
      To confirm: {item.confirm}
      <span className="sr-only"> (owner decision {item.decision})</span>
      <span aria-hidden="true">· #{item.decision}</span>
    </span>
  );
}

/** Renders a known fact (optionally formatted) or its To-confirm slot. */
export function FactText<T>({ fact, format }: { fact: Fact<T>; format?: (v: T) => ReactNode }) {
  if (isKnown(fact)) return <>{format ? format(fact.value) : String(fact.value)}</>;
  return <ToConfirm item={fact} />;
}
