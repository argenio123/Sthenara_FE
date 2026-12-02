"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

export type GallerySlide = { label: string; node: ReactNode };

const pad = (n: number) => String(n).padStart(2, "0");
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const outlineButton =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-lagoon px-4 font-medium text-lagoon hover:bg-tide";

/**
 * One photo at a time with a position counter ("01 / 04"), Previous and Next buttons,
 * and a button per photo (benchmark "Visual design" slideshow). Arrow keys, Home and
 * End move between photos while focus is inside the gallery; the counter is announced.
 * Every slide stays in the page (hidden when not shown), so each keeps its own caption.
 */
export function PhotoGallery({ slides, label }: { slides: GallerySlide[]; label: string }) {
  const [index, setIndex] = useState(0);
  const count = slides.length;
  if (count === 0) return null;

  const wrap = (to: number) => ((to % count) + count) % count;
  const go = (to: number) => setIndex(wrap(to));
  const step = (by: number) => setIndex((current) => wrap(current + by));

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, () => void> = {
      ArrowRight: () => step(1),
      ArrowLeft: () => step(-1),
      Home: () => go(0),
      End: () => go(count - 1),
    };
    if (e.key in keys) {
      e.preventDefault();
      keys[e.key]();
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="grid min-w-0 gap-5 lg:grid-cols-[28rem_minmax(0,1fr)] lg:items-start lg:gap-8"
    >
      <div className="w-full min-w-0 max-w-md">
        {slides.map((slide, k) => (
          <div
            key={slide.label}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} of ${count}: ${slide.label}`}
            hidden={k !== index}
          >
            {slide.node}
          </div>
        ))}
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <p aria-live="polite" aria-atomic="true" className="font-serif text-3xl tabular-nums">
          <span aria-hidden="true">
            {pad(index + 1)} / {pad(count)}
          </span>
          <span className="sr-only">
            Photo {index + 1} of {count}: {slides[index].label}
          </span>
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={outlineButton}>
            <span aria-hidden="true">&larr;</span> Previous
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next photo" className={outlineButton}>
            Next <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
        <ul className="flex flex-wrap gap-2" aria-label="All photos">
          {slides.map((slide, k) => (
            <li key={slide.label}>
              <button
                type="button"
                onClick={() => go(k)}
                aria-current={k === index ? "true" : undefined}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-left text-sm ${
                  k === index
                    ? "border-basalt bg-basalt text-shell"
                    : "border-slate/40 bg-white text-basalt hover:bg-tide"
                }`}
              >
                <span className="tabular-nums" aria-hidden="true">
                  {pad(k + 1)}
                </span>
                {capitalize(slide.label)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
