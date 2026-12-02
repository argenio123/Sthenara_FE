"use client";

import Link from "next/link";
import type { KeyboardEvent, MouseEvent } from "react";
import { site } from "@/content/site";
import { isKnown } from "@/content/types";
import { Button } from "@/components/ui/Button";
import { nav } from "./nav";

const cell = "flex min-h-14 items-center justify-center text-sm font-semibold";

function CallCell() {
  const phone = site.contact.phone;
  if (isKnown(phone)) {
    return (
      <a href={`tel:${phone.value}`} className={`${cell} border-r border-slate/25`}>
        Call
      </a>
    );
  }
  return (
    <span
      aria-disabled="true"
      title={`Phone to confirm (decision ${phone.decision})`}
      className={`${cell} cursor-not-allowed border-r border-slate/25 text-slate`}
    >
      Call
      <span className="sr-only"> (phone number to confirm, owner decision {phone.decision})</span>
    </span>
  );
}

/** Phone menu: the header stays mounted across page changes, so close the menu when a link is chosen, and on Escape. */
function closeOnLink(ev: MouseEvent<HTMLDetailsElement>) {
  if ((ev.target as Element).closest("a")) ev.currentTarget.open = false;
}
function closeOnEscape(ev: KeyboardEvent<HTMLDetailsElement>) {
  if (ev.key !== "Escape" || !ev.currentTarget.open) return;
  ev.currentTarget.open = false;
  ev.currentTarget.querySelector("summary")?.focus();
}

/**
 * Desktop: wordmark, five plain menu words, one "Book" button; sticky.
 * Phone: four equal cells [Menu] [Call] [Sthenara] [Book]; sticky (01-brand-kit U1).
 */
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate/25 bg-shell/95 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-white focus:p-2">
        Skip to content
      </a>

      {/* Desktop */}
      <div className="mx-auto hidden h-16 max-w-6xl items-center justify-between px-6 md:flex">
        <Link href="/" className="font-serif text-2xl">
          Sthenara
        </Link>
        <nav aria-label="Main">
          <ul className="flex items-center gap-6">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="font-medium hover:text-lagoon">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Button href="/book">Book</Button>
      </div>

      {/* Phone */}
      <div className="grid grid-cols-4 md:hidden">
        <details onClick={closeOnLink} onKeyDown={closeOnEscape} className="group relative border-r border-slate/25">
          <summary className={`${cell} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>Menu</summary>
          <nav aria-label="Main" className="absolute left-0 top-full w-[100vw] border-b border-slate/25 bg-shell shadow-lg">
            <ul>
              {nav.map((n) => (
                <li key={n.href} className="border-t border-slate/15">
                  <Link href={n.href} className="flex min-h-12 items-center px-4 font-medium">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </details>
        <CallCell />
        <Link href="/" className={`${cell} border-r border-slate/25 font-serif text-lg font-normal`}>
          Sthenara
        </Link>
        <Link href="/book" className={`${cell} bg-lagoon text-white`}>
          Book
        </Link>
      </div>
    </header>
  );
}
