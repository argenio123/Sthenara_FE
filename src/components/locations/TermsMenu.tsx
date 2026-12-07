"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/**
 * The short terms behind one small "Terms" button in the location page's sticky bar (owner, 7 Dec 2026: the bar's
 * second and third rows of terms got in the way). The panel opens below the button and closes on Escape, on a click
 * outside it, or on the button again; focus goes back to the button when Escape closes it.
 */
export function TermsMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 font-semibold text-lagoon underline-offset-4 hover:underline"
      >
        Terms
        <svg aria-hidden="true" viewBox="0 0 20 20" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div
        id={id}
        hidden={!open}
        className="absolute right-0 top-full z-40 mt-2 w-[22rem] rounded-xl border border-slate/25 bg-white p-5 text-basalt shadow-[0_24px_60px_-30px_rgba(28,43,48,0.55)]"
      >
        {children}
        <Link
          href="/before-you-go#terms"
          onClick={() => setOpen(false)}
          className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-lagoon underline underline-offset-4"
        >
          All terms
        </Link>
      </div>
    </div>
  );
}
