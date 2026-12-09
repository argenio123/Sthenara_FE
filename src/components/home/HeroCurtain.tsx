"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The home hero and the statement after it, as on the BaseCamp home page (owner, 9 Dec 2026: "apply the scroll up and
 * down animation between hero landing homepage and" the statement "same with basecamp"). The hero is pinned under
 * the header (sticky, in Hero.tsx) and the statement, on its own Shell background, slides up over it like a curtain
 * as you scroll down; scrolling back up draws the curtain down and uncovers the hero again. The statement's words
 * rise in on the way down and drop in on the way up (data-reveal, SiteReveal).
 *
 * When the hero is uncovered again after being mostly covered, its words replay their fade-up entrance, as BaseCamp
 * replays its hero copy. Nothing replays for visitors who ask for reduced motion (the .fade-up animation is off for
 * them in globals.css, and this effect does not run).
 */
export function HeroCurtain({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hero = root.querySelector<HTMLElement>("[data-curtain-hero]");
    const curtain = root.querySelector<HTMLElement>("[data-curtain]");
    if (!hero || !curtain) return;

    let covered = false;
    let frame = 0;
    const replay = () => {
      const words = [...hero.querySelectorAll<HTMLElement>(".fade-up")];
      words.forEach((el) => (el.style.animation = "none"));
      void hero.offsetWidth; // let the browser see the animation removed before it is restored
      words.forEach((el) => (el.style.animation = ""));
    };
    const check = () => {
      frame = 0;
      const top = curtain.getBoundingClientRect().top;
      const height = window.innerHeight;
      if (top < height * 0.35) covered = true; // the statement covers most of the hero
      else if (covered && top > height * 0.85) {
        covered = false; // the hero is in full view again: replay its words
        replay();
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      {children}
    </div>
  );
}
