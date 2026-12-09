"use client";

import { useRef, type ReactNode } from "react";

/**
 * A sideways strip you can drag with the mouse (3 Dec 2026): press, hold and drag left or right; on release it
 * slides on to the next card in the direction of the drag (further if flung) and settles there (9 Dec 2026). Touch screens keep their native swipe (only mouse pointers are
 * handled here), and the keyboard keeps arrow-key scrolling (the region is focusable).
 * Scroll snapping is paused while dragging so the strip follows the mouse, then restored so it settles on a card.
 */
export function DragScroll({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, startLeft: 0, lastX: 0, lastT: 0, velocity: 0, moved: false });
  const glide = useRef(0);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
    cancelAnimationFrame(glide.current);
    el.classList.remove("is-gliding");
    // Only note where the press started. Capturing the pointer or switching off clicks here would swallow a plain
    // click on a card's link (bug fixed 4 Dec 2026): dragging starts in onPointerMove, after a few pixels.
    drag.current = { active: true, startX: e.clientX, startLeft: el.scrollLeft, lastX: e.clientX, lastT: e.timeStamp, velocity: 0, moved: false };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    const d = drag.current;
    if (!el || !d.active) return;
    const dx = e.clientX - d.startX;
    if (!d.moved) {
      if (Math.abs(dx) <= 4) return; // still a click, not a drag
      d.moved = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
    }
    el.scrollLeft = d.startLeft - dx;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.velocity = (e.clientX - d.lastX) / dt; // px per ms
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
  };

  /**
   * Where each card starts, as a scroll position: the strip snaps a card's left edge to its own left edge
   * (scroll-snap-align: start), so these are the positions it can rest at.
   */
  const cardStops = (el: HTMLDivElement) => {
    const box = el.getBoundingClientRect();
    const max = el.scrollWidth - el.clientWidth;
    const items = el.querySelectorAll<HTMLElement>("li");
    return [...items].map((li) => Math.min(max, Math.max(0, el.scrollLeft + li.getBoundingClientRect().left - box.left)));
  };

  /**
   * On release (owner, 9 Dec 2026: the strip must not stop where the mouse lets go): the strip slides on to the next
   * card in the direction it was dragged, or further if it was flung, and settles with that card's edge lined up, as
   * a carousel does. It never rests half-way across a card.
   */
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    const d = drag.current;
    if (!el || !d.active) return;
    d.active = false;
    if (!d.moved) return; // a plain click: let it reach the card's link
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);

    const now = el.scrollLeft;
    const forward = now > d.startLeft; // dragged left: the strip moves on to later cards
    // Where a fling would carry it: the release speed over about a quarter of a second.
    const projected = now - d.velocity * 250;
    const stops = cardStops(el);
    const ahead = stops.filter((s) => (forward ? s > d.startLeft + 2 : s < d.startLeft - 2));
    const max = el.scrollWidth - el.clientWidth;
    const target = ahead.length
      ? ahead.reduce((best, s) => (Math.abs(s - projected) < Math.abs(best - projected) ? s : best))
      : forward
        ? max
        : stops.length
          ? Math.min(...stops)
          : 0;

    el.classList.remove("is-dragging");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(target - now) < 1) {
      el.scrollLeft = target;
      return;
    }
    // Animate with snapping paused (it would fight the animation), then hand back to snapping on the card.
    el.classList.add("is-gliding");
    const from = now;
    const distance = target - from;
    const duration = Math.min(700, 320 + Math.abs(distance) * 0.35);
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      const ease = 1 - (1 - k) ** 3; // ease-out
      el.scrollLeft = from + distance * ease;
      if (k < 1) glide.current = requestAnimationFrame(step);
      else el.classList.remove("is-gliding");
    };
    glide.current = requestAnimationFrame(step);
  };

  // Fixed 9 Dec 2026 (owner: the drag stopped part-way and had to be grabbed again). Pressing on a photo or on text
  // let the browser start its own drag-and-drop of the image or link, which cancels the pointer and ended our drag.
  // Stopping the mouse press's default action keeps the browser from starting that drag (a click still goes
  // through to the card's link), and any drag that starts anyway is refused.
  const onMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) e.preventDefault();
  };
  const onDragStart = (e: React.DragEvent) => e.preventDefault();

  // A drag should not count as a click on anything inside the strip.
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onMouseDown={onMouseDown}
      onDragStart={onDragStart}
      onClickCapture={onClickCapture}
      className={`drag-scroll ${className}`}
    >
      {children}
    </div>
  );
}
