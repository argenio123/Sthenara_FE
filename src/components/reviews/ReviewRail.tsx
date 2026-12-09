"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

/** Enough cards in the belt to cover a wide screen, so the loop never shows a gap. */
const MIN_CARDS = 6;
/** Drift speed: one card every this many seconds. */
const SECONDS_PER_CARD = 6;

/**
 * The home page reviews as an endless sideways belt (owner, 9 Dec 2026, as on the BaseCamp home page's social row).
 * It drifts on its own; there is no hold-and-drag and no pause button (both removed at the owner's request, 9 Dec
 * 2026), and it does not stop when the mouse is over it. It stops for keyboard focus on the belt (arrow keys then move
 * it a card at a time) and the reduced-motion setting. The edges are clean: no fade, which turned the white cards grey
 * against the dark section.
 *
 * It runs out to the right edge of the screen (owner, 9 Dec 2026: "expand this to the right"), past the page's content
 * column. The gap is measured, not worked out from 100vw, so it ends exactly at the edge with no sideways scrolling.
 *
 * The belt holds copies of the cards; only the first copy is read out, the rest are hidden from screen readers and
 * keyboards. Moving the offset by one copy's width is seamless.
 */
export function ReviewRail({ cards, label }: { cards: ReactNode[]; label: string }) {
  const copies = cards.length >= MIN_CARDS ? 2 : 1 + Math.ceil(MIN_CARDS / Math.max(cards.length, 1));
  const beltRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLUListElement | null>(null);
  const motion = useRef({ offset: 0, fling: 0, focus: false });
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);

  // Stretch the belt from its column to the right edge of the screen (clientWidth leaves out the scrollbar).
  useEffect(() => {
    const wrap = wrapRef.current;
    const rail = railRef.current;
    if (!wrap || !rail) return;
    const fit = () => {
      const gap = document.documentElement.clientWidth - wrap.getBoundingClientRect().right;
      rail.style.marginRight = `${-Math.max(0, Math.floor(gap))}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(document.documentElement);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const belt = beltRef.current;
    const copy = copyRef.current;
    if (!belt || !copy) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      const width = copy.offsetWidth;
      const m = motion.current;
      if (width > 0) {
        const still = m.focus || media.matches;
        const speed = still ? 0 : width / (cards.length * SECONDS_PER_CARD);
        m.offset += (speed + m.fling) * dt;
        m.fling *= Math.pow(0.05, dt); // a fling fades out over about a second
        if (Math.abs(m.fling) < 15) m.fling = 0;
      }
      if (width > 0) m.offset = ((m.offset % width) + width) % width;
      belt.style.transform = `translate3d(${-m.offset}px, 0, 0)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [cards.length]);

  // Arrow keys move about one card (a fling of v travels about v / 3 pixels).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const card = copyRef.current?.firstElementChild as HTMLElement | null;
    const step = (card?.offsetWidth ?? 320) + 16;
    motion.current.fling = (e.key === "ArrowRight" ? 1 : -1) * step * 3;
  };

  return (
    <div ref={wrapRef} className="flex min-w-0 flex-col gap-3">
      <div
        ref={railRef}
        role="region"
        aria-label={label}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) motion.current.focus = true;
        }}
        onBlur={() => {
          motion.current.focus = false;
        }}
        className="overflow-hidden rounded-l-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mango"
      >
        <div ref={beltRef} className="flex w-max will-change-transform">
          {Array.from({ length: copies }, (_, i) => (
            <ul
              key={i}
              ref={i === 0 ? copyRef : undefined}
              aria-hidden={i > 0 ? true : undefined}
              inert={i > 0}
              className="flex items-stretch gap-4 pr-4 [&>li]:w-[19rem] [&>li]:shrink-0 sm:[&>li]:w-[21rem]"
            >
              {cards}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
