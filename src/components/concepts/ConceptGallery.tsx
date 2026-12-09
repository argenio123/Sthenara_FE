"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { conceptSettings, towableConcepts, type ConceptSetting } from "@/content/images";
import { CROP, photoFocusStyle } from "@/lib/photoStyle";

type Filter = "all" | ConceptSetting;

const settingLabel = Object.fromEntries(conceptSettings.map((s) => [s.key, s.label])) as Record<ConceptSetting, string>;

const chip = (on: boolean) =>
  `inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
    on ? "border-basalt bg-basalt text-shell" : "border-slate/40 bg-white text-basalt hover:bg-tide"
  }`;

const navButton =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-shell/50 px-4 font-medium text-shell hover:bg-shell/10";

/**
 * All 30 towable concept images (3 Dec 2026): filter by setting, an even grid of 4:5 tiles (9 Dec 2026), and a
 * full-screen viewer with Previous / Next, arrow keys and Esc
 * (native <dialog>, so focus is trapped and returned by the browser).
 * Every tile and the viewer say "Concept": these are not the Sthenara cabin or a site.
 */
export function ConceptGallery() {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const shown = filter === "all" ? towableConcepts : towableConcepts.filter((c) => c.setting === filter);
  const count = shown.length;
  const current = open === null ? null : shown[open];

  const show = (i: number) => {
    setOpen(i);
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  };
  const step = (by: number) => setOpen((i) => (i === null ? i : (((i + by) % count) + count) % count));
  const close = () => dialogRef.current?.close();

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  const counts = Object.fromEntries(
    conceptSettings.map((s) => [s.key, towableConcepts.filter((c) => c.setting === s.key).length]),
  ) as Record<ConceptSetting, number>;

  return (
    <div className="flex flex-col gap-6">
      <div role="group" aria-label="Filter by setting" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")} className={chip(filter === "all")}>
          All <span className="tabular-nums text-xs opacity-75">{towableConcepts.length}</span>
        </button>
        {conceptSettings.map((s) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={filter === s.key}
            onClick={() => setFilter(s.key)}
            className={chip(filter === s.key)}
          >
            {s.label} <span className="tabular-nums text-xs opacity-75">{counts[s.key]}</span>
          </button>
        ))}
      </div>

      <p aria-live="polite" className="sr-only">
        Showing {count} concept images{filter === "all" ? "" : `: ${settingLabel[filter]}`}.
      </p>

      {/* Every image is the site-wide upright tile, 4:5 (src/lib/photoStyle.ts), in an even grid (9 Dec 2026); the
          viewer below shows the whole picture. */}
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4" data-reveal="stagger">
        {shown.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => show(i)}
              aria-label={`Open concept image ${c.id}: ${c.caption}`}
              className={`lift zoom-img group relative block ${CROP.tile} w-full overflow-hidden rounded-lg bg-tide text-left`}
            >
              <Image
                src={c.src}
                alt={c.alt}
                fill
                sizes="(min-width: 1024px) 280px, (min-width: 768px) 33vw, 50vw"
                className="object-cover"
                style={photoFocusStyle(c.src, "tile")}
              />
              <span className="absolute left-2 top-2 rounded bg-basalt/80 px-2 py-0.5 text-xs text-shell">Concept</span>
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-basalt/85 to-basalt/0 p-3 pt-8 text-sm text-shell">
                <span className="block text-xs uppercase tracking-wider text-mango">{settingLabel[c.setting]}</span>
                {c.caption}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Concept image viewer"
        onKeyDown={onKeyDown}
        onClose={() => setOpen(null)}
        className="lightbox m-auto h-[min(92svh,60rem)] w-[min(96vw,80rem)] max-w-none overflow-hidden rounded-xl bg-basalt p-0 text-shell"
      >
        {current && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              {/* No visible "07 / 30" counter (owner, 7 Dec 2026); screen readers still hear which image shows. */}
              <p aria-live="polite" aria-atomic="true">
                <span className="sr-only">
                  Image {(open ?? 0) + 1} of {count}: {current.caption}
                </span>
              </p>
              <button type="button" onClick={close} className={navButton} aria-label="Close viewer">
                Close <span aria-hidden="true">&times;</span>
              </button>
            </div>
            <figure className="relative m-0 min-h-0 flex-1">
              <Image key={current.id} src={current.src} alt={current.alt} fill sizes="96vw" className="fade-up object-contain" />
            </figure>
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <p className="text-sm">
                <span className="mr-2 rounded bg-shell px-2 py-0.5 text-xs font-semibold text-basalt">Concept image</span>
                <span className="label-caps mr-2 text-mango">{settingLabel[current.setting]}</span>
                {current.caption}. Not the Sthenara cabin or a Sthenara site.
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => step(-1)} className={navButton} aria-label="Previous image">
                  <span aria-hidden="true">&larr;</span> Previous
                </button>
                <button type="button" onClick={() => step(1)} className={navButton} aria-label="Next image">
                  Next <span aria-hidden="true">&rarr;</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
