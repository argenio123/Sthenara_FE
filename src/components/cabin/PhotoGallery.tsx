"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

export type GallerySlide = {
  label: string;
  node: ReactNode;
};

const pad = (n: number) => String(n).padStart(2, "0");

const arrow =
  "absolute top-1/2 z-10 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-shell/90 text-2xl text-basalt shadow-lg shadow-basalt/30 backdrop-blur transition-colors hover:bg-white";

/**
 * One large photo at a time (3 Dec 2026 layout): full width, with Previous and Next arrows
 * on the photo, a "03 / 04" counter in one corner and a dot per photo in the other to jump
 * straight to it. Everything sits on the one image; no thumbnail row, no duplicate buttons.
 * Arrow keys, Home and End move between photos while focus is inside the gallery; the
 * counter is announced.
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
    <div role="region" aria-roledescription="carousel" aria-label={label} onKeyDown={onKeyDown} className="min-w-0">
      <div className="relative">
        {slides.map((slide, k) => (
          <div
            key={slide.label}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} of ${count}: ${slide.label}`}
            hidden={k !== index}
            className="fade-up"
          >
            {slide.node}
          </div>
        ))}

        <p
          aria-live="polite"
          aria-atomic="true"
          className="absolute left-3 top-3 z-10 rounded-full bg-basalt/80 px-3 py-1 font-serif text-lg tabular-nums text-shell"
        >
          <span aria-hidden="true">
            {pad(index + 1)} / {pad(count)}
          </span>
          <span className="sr-only">
            Photo {index + 1} of {count}: {slides[index].label}
          </span>
        </p>

        <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`${arrow} left-3`}>
          <span aria-hidden="true">&larr;</span>
        </button>
        <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`${arrow} right-3`}>
          <span aria-hidden="true">&rarr;</span>
        </button>
        {/* Jump to a photo: one dot per photo, each a 44 px tap target. */}
        <ul className="absolute right-2 top-2 z-10 flex rounded-full bg-basalt/70" aria-label="All photos">
          {slides.map((slide, k) => (
            <li key={slide.label}>
              <button
                type="button"
                onClick={() => go(k)}
                aria-current={k === index ? "true" : undefined}
                aria-label={`Show photo ${k + 1}: ${slide.label}`}
                className="group inline-flex h-11 w-9 items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className={`block h-2.5 rounded-full transition-all ${
                    k === index ? "w-6 bg-shell" : "w-2.5 bg-shell/50 group-hover:bg-shell/80"
                  }`}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
}
