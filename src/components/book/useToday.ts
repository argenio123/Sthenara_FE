"use client";

import { useSyncExternalStore } from "react";
import { todayInManila } from "@/lib/enquiry";

const subscribe = () => () => {};

/**
 * Today in Manila as "YYYY-MM-DD" for the date boxes' min. Empty while prerendering
 * and during hydration, so the static HTML and the first client render match.
 */
export function useToday(): string {
  return useSyncExternalStore(subscribe, todayInManila, () => "");
}
