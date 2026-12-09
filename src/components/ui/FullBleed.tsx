"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * Lets a block inside a centred page column run the full width of the window, edge to edge (the /locations map, 9 Dec
 * 2026). It measures instead of using 100vw, which counts the scroll bar and would push the page sideways on Windows.
 * Before the measure (server render), it simply fills its column.
 */
export function FullBleed({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    const fit = () => {
      const left = parent.getBoundingClientRect().left + parent.clientLeft;
      el.style.marginLeft = `${-Math.round(left)}px`;
      el.style.width = `${document.documentElement.clientWidth}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(parent);
    observer.observe(document.documentElement);
    // The scroll-reveal wrapper scales its content slightly while it fades in; measure again once that settles.
    document.addEventListener("transitionend", fit, true);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      document.removeEventListener("transitionend", fit, true);
      window.removeEventListener("resize", fit);
    };
  }, []);

  return (
    <div ref={ref} className={`max-w-none ${className}`}>
      {children}
    </div>
  );
}
