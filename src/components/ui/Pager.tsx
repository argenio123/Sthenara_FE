import Link from "next/link";
import type { PagerSide } from "@/lib/pager";

/** One side of the bar: an arrow, a small label and a large title, as a white card. */
function Side({ s }: { s: PagerSide }) {
  const prev = s.direction === "previous";
  return (
    <Link
      href={s.href}
      rel={s.rel}
      className={`lift group flex min-h-20 items-center gap-4 rounded-xl border border-slate/30 bg-white px-5 py-4 transition-colors hover:border-lagoon ${
        prev ? "" : "flex-row-reverse text-right"
      }`}
    >
      <span
        aria-hidden="true"
        className={`text-2xl text-lagoon transition-transform ${prev ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"}`}
      >
        {prev ? "←" : "→"}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="label-caps text-terrace">{s.label}</span>
        <span className="font-serif text-2xl text-basalt">{s.title}</span>
      </span>
    </Link>
  );
}

/**
 * Previous / next bar (owner, 4 Dec 2026), used on the cabin type pages and the location pages (lib/cabinNav.ts).
 * At either end the missing side is "View all …".
 */
export function Pager({ previous, next, label, className = "" }: { previous: PagerSide; next: PagerSide; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={`grid gap-4 sm:grid-cols-2 ${className}`}>
      <Side s={previous} />
      <Side s={next} />
    </nav>
  );
}
