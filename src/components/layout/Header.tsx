"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { KeyboardEvent, MouseEvent } from "react";
import { site } from "@/content/site";
import { isKnown } from "@/content/types";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/brand/Logo";
import { nav } from "./nav";

const cell = "flex min-h-14 items-center justify-center text-sm font-semibold";

/**
 * Second phone cell: "Call" with tel: once the owner confirms the number (decision 6).
 * A link is never built from the sample number, so until then the cell is "Ask",
 * which opens the Book page's enquiry form: a real action, not a dead button.
 */
function ContactCell() {
  const phone = site.contact.phone;
  if (isKnown(phone)) {
    return (
      <a href={`tel:${phone.value}`} className={`${cell} border-r border-slate/25`}>
        Call
      </a>
    );
  }
  return (
    <Link href="/book" className={`${cell} border-r border-slate/25`}>
      Ask
      <span className="sr-only"> about a stay</span>
    </Link>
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
 * The logo goes home. On the home page itself a link to "/" did nothing useful (owner, 9 Dec 2026: clicking the
 * logo from the reviews did not go back up): the router treats it as the same page and keeps the scroll. So there it
 * jumps straight back to the top instead, with no scrolling animation (owner, 9 Dec 2026), and drops any #hash.
 * A click with Ctrl, Cmd, Shift or Alt, or with another button, keeps the browser's own behaviour (new tab, etc.).
 */
function useHomeClick() {
  const pathname = usePathname();
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== "/" || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    // Straight to the hero, with no scrolling animation (owner, 9 Dec 2026).
    window.scrollTo({ top: 0, behavior: "instant" });
    if (window.location.hash) window.history.replaceState(window.history.state, "", "/");
  };
}

/**
 * Desktop: wordmark, five plain menu words, one "Book" button; sticky.
 * Phone: four equal cells [Menu] [Ask or Call] [Sthenara] [Book]; sticky (01-brand-kit U1).
 */
export function Header() {
  const onHomeClick = useHomeClick();
  return (
    <header className="sticky top-0 z-40 border-b border-slate/25 bg-shell/95 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-white focus:p-2">
        Skip to content
      </a>

      {/* Desktop */}
      <div className="mx-auto hidden h-16 max-w-6xl items-center justify-between px-6 md:flex">
        <Link href="/" onClick={onHomeClick} className="flex items-center" aria-label="Sthenara, home">
          <Logo variant="horizontal" height={20} />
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
      <div className="grid grid-cols-[1fr_1fr_1.7fr_1fr] md:hidden">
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
        <ContactCell />
        <Link href="/" onClick={onHomeClick} className={`${cell} border-r border-slate/25`} aria-label="Sthenara, home">
          <Logo variant="horizontal" height={13} />
        </Link>
        <Link href="/book" className={`${cell} bg-lagoon text-white`}>
          Book
        </Link>
      </div>
    </header>
  );
}
