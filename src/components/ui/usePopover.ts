"use client";

import { useCallback, useEffect, useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

type Place = { top: number; left: number; width: number; maxHeight: number; above: boolean };

/**
 * Where a floating panel (the Select list, the date picker) sits while it is open (9 Dec 2026). It is drawn in a
 * layer over the page with fixed position, so a parent with overflow hidden never cuts it off. It lines up with the
 * nearest parent of the button marked data-select-anchor (a whole filter cell), or with the button itself; it opens
 * upwards when there is more room above, follows the page as it scrolls or resizes, and closes on a press outside.
 * With `makeRoom` (the date picker, which is tall) it first scrolls the page up when the panel fits neither below nor
 * above, so a short phone shows the whole calendar instead of a scrolling slice of it.
 */
export function usePopover({
  open,
  onClose,
  buttonRef,
  panelRef,
  minWidth,
  height,
  makeRoom = false,
}: {
  open: boolean;
  onClose: () => void;
  buttonRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLElement | null>;
  /** Narrowest the panel may be; it is never narrower than its anchor. */
  minWidth: number;
  /** About how tall the panel wants to be, to choose between below and above. */
  height: number;
  makeRoom?: boolean;
}) {
  const [place, setPlace] = useState<Place | null>(null);

  const measure = useCallback(() => {
    const button = buttonRef.current;
    if (!button) return;
    const anchor = (button.closest("[data-select-anchor]") as HTMLElement | null) ?? button;
    const r = anchor.getBoundingClientRect();
    const gap = 6;
    const margin = 12;
    const below = window.innerHeight - r.bottom - gap - margin;
    const above = r.top - gap - margin;
    const up = below < height && above > below;
    const width = Math.min(Math.max(r.width, minWidth), document.documentElement.clientWidth - 2 * margin);
    const left = Math.max(margin, Math.min(r.left, document.documentElement.clientWidth - margin - width));
    setPlace({
      top: up ? r.top - gap : r.bottom + gap,
      left,
      width,
      maxHeight: Math.max(160, up ? above : below),
      above: up,
    });
  }, [buttonRef, minWidth, height]);

  useLayoutEffect(() => {
    if (!open) return;
    const button = buttonRef.current;
    if (makeRoom && button) {
      const anchor = (button.closest("[data-select-anchor]") as HTMLElement | null) ?? button;
      const r = anchor.getBoundingClientRect();
      const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const room = window.innerHeight - r.bottom - 18;
      // Scroll just enough for the panel to fit below, without hiding the field under the sticky header.
      if (room < height && r.top - header - 18 < height) window.scrollBy({ top: Math.min(height - room, r.top - header - 8), behavior: "instant" });
    }
    measure();
  }, [open, measure, makeRoom, height, buttonRef]);

  useEffect(() => {
    if (!open) return;
    const onMove = () => measure();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (buttonRef.current?.contains(t) || panelRef.current?.contains(t)) return;
      onClose();
    };
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, measure, onClose, buttonRef, panelRef]);

  const style: CSSProperties | undefined = place
    ? {
        position: "fixed",
        left: place.left,
        width: place.width,
        maxHeight: place.maxHeight,
        ...(place.above ? { bottom: window.innerHeight - place.top } : { top: place.top }),
      }
    : undefined;

  return { style };
}
