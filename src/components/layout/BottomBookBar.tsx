import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Phone-only booking bar on location pages (01-brand-kit U8). Sticky, not fixed,
 * so it stays at the bottom of the screen while the page scrolls but never covers
 * the footer. Render it as the last child of the page content.
 */
export function BottomBookBar({ siteName, slug }: { siteName: ReactNode; slug: string }) {
  return (
    <div data-bottom-bar className="sticky inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-slate/25 bg-shell px-4 py-2 md:hidden">
      <span className="min-w-0 truncate text-sm font-semibold">{siteName}</span>
      <Link
        href={`/book?site=${slug}`}
        className="inline-flex min-h-11 shrink-0 items-center rounded-md bg-lagoon px-5 font-semibold text-white"
      >
        Book
      </Link>
    </div>
  );
}
