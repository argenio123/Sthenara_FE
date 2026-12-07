"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * The location page's site bar, shown only once the hero is scrolled past (owner, 7 Dec 2026: the bar above the hero
 * pushed the full-screen hero down and cut off its bottom). It is fixed under the header, so it takes no room in the
 * page: hidden (and out of the tab order) on the hero, it slides down into view below it, and away again on the way
 * back up. Desktop only, as before; phones have the bottom Book bar.
 */
export function ShowAfterHero({ label, children }: { label: string; children: ReactNode }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const check = () => setShown(window.scrollY > window.innerHeight - 160);
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  return (
    <nav
      aria-label={label}
      className={`fixed inset-x-0 top-[65px] z-30 hidden border-b border-slate/25 bg-shell/95 backdrop-blur transition-[transform,opacity,visibility] duration-300 motion-reduce:transition-none md:block ${
        shown ? "visible translate-y-0 opacity-100" : "invisible pointer-events-none -translate-y-full opacity-0"
      }`}
    >
      {children}
    </nav>
  );
}
