import Link from "next/link";
import type { ReactNode } from "react";
import type { Fact } from "@/content/types";
import { formatPeso } from "@/lib/format";
import { FactText } from "@/components/ui/ToConfirm";
import { ShortTerms } from "@/components/locations/ShortTerms";

/**
 * Phone-only booking bar on location pages (01-brand-kit U8): site name, the from-price
 * and Book, so the price and the button sit together ("From ₱5,000 · Book"). Sticky, not
 * fixed, so it stays at the bottom of the screen while the page scrolls but never covers
 * the footer. Just above it (not sticky) sit the short terms: deposit, rebooking, weather.
 * Render it as the last child of the page content.
 */
export function BottomBookBar({ siteName, slug, fromRate }: { siteName: ReactNode; slug: string; fromRate: Fact<number> }) {
  return (
    <>
      <ShortTerms variant="block" />
      <div
        data-bottom-bar
        className="sticky inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-slate/25 bg-shell px-4 py-2 md:hidden"
      >
        <div className="min-w-0 text-sm leading-snug">
          <p className="truncate font-semibold">{siteName}</p>
          <p>
            From <FactText fact={fromRate} format={formatPeso} /> per night for 2
          </p>
        </div>
        <Link
          href={`/book?site=${slug}`}
          className="inline-flex min-h-11 shrink-0 items-center rounded-md bg-lagoon px-5 font-semibold text-white"
        >
          Book
        </Link>
      </div>
    </>
  );
}
