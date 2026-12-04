"use client";

import { useRef, type ReactNode } from "react";

/**
 * A sideways strip you can drag with the mouse (3 Dec 2026): press, hold and drag left or right; on release it
 * glides a little and settles on the nearest card. Touch screens keep their native swipe (only mouse pointers are
 * handled here), and the keyboard keeps arrow-key scrolling (the region is focusable).
 * Scroll snapping is paused while dragging so the strip follows the mouse, then restored so it settles on a card.
 */
export function DragScroll({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, startLeft: 0, lastX: 0, lastT: 0, velocity: 0, moved: false });
  const glide = useRef(0);

  const settle = (el: HTMLDivElement) => {
    el.classList.remove("is-dragging");
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
    cancelAnimationFrame(glide.current);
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

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    const d = drag.current;
    if (!el || !d.active) return;
    d.active = false;
    if (!d.moved) return; // a plain click: let it reach the card's link
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let v = reduce ? 0 : -d.velocity * 16; // px per frame
    const step = () => {
      if (Math.abs(v) < 0.5) {
        settle(el);
        return;
      }
      el.scrollLeft += v;
      v *= 0.92;
      glide.current = requestAnimationFrame(step);
    };
    step();
  };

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
      onClickCapture={onClickCapture}
      className={`drag-scroll ${className}`}
    >
      {children}
    </div>
  );
}
