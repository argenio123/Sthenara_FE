"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { conceptImages, towableConcepts } from "@/content/images";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { CROP, photoFocusStyle } from "@/lib/photoStyle";

/**
 * Sthenara's own role (04-the-sthenara-system §2): it chooses the sites, places the cabins
 * and looks after the guest. The cabin is bought in; the maker is never named (04 §3).
 * 7 Dec 2026: laid out as a "how we do it" tab strip, the pattern of a leading city-hotel brand page (one-word tabs, each
 * with a photo, a short heading and two or three sentences): the three roles as tabs, each opening a concept photo
 * beside its text. ARIA tabs: click, or arrow keys, Home and End. The copy is unchanged.
 */
const bySetting = (id: string) => towableConcepts.find((c) => c.id === id)!;

type Role = { title: string; image: { src: string; alt: string; label: string }; body: ReactNode };

const roles: Role[] = [
  {
    title: "We choose the sites",
    image: { ...bySetting("04"), label: bySetting("04").caption.toLowerCase() },
    body: (
      <>
        <p className="text-lg">Every site is one we picked ourselves.</p>
        <p className="mt-3 text-sm text-slate">
          Whose land the cabins stand on: <FactText fact={site.land} />
        </p>
      </>
    ),
  },
  {
    title: "We place the cabins",
    image: { ...bySetting("17"), label: bySetting("17").caption.toLowerCase() },
    body: <p className="text-lg">We decide where each cabin stands on a site.</p>,
  },
  {
    title: "We look after you",
    image: { ...conceptImages.interior, label: "a bed by the window, rain outside" },
    body: (
      <p className="text-lg">
        Questions before and during your stay come to us. What to expect is on{" "}
        <Link href="/before-you-go" className="font-semibold text-lagoon underline underline-offset-4">
          Before you go
        </Link>
        .
      </p>
    ),
  },
];

export function WhatWeDo() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = roles.length - 1;
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? active === last ? 0 : active + 1
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? active === 0 ? last : active - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  const role = roles[active];

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-6 md:grid-cols-[5fr_7fr] md:gap-10">
        <div role="tablist" aria-label="What we do ourselves" aria-orientation="vertical" className="flex flex-col">
          {roles.map((r, i) => {
            const on = i === active;
            return (
              <button
                key={r.title}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`role-tab-${i}`}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls="role-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={onKey}
                className={`flex min-h-16 items-center gap-5 border-l-4 px-5 py-4 text-left transition-colors ${
                  on ? "border-lagoon bg-white" : "border-slate/25 hover:border-lagoon/50 hover:bg-white/60"
                }`}
              >
                <span className="font-serif text-xl sm:text-2xl">{r.title}</span>
              </button>
            );
          })}
        </div>

        <div id="role-panel" role="tabpanel" aria-labelledby={`role-tab-${active}`} className="min-w-0">
          <figure className={`relative ${CROP.card} overflow-hidden rounded-lg bg-tide`}>
            <Image
              key={role.image.src}
              src={role.image.src}
              alt={role.image.alt}
              fill
              sizes="(min-width: 1152px) 640px, (min-width: 768px) 56vw, 100vw"
              className="fade-up object-cover"
              style={photoFocusStyle(role.image.src, "card")}
            />
            <figcaption className="absolute bottom-2 left-2 rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
              Concept image: {role.image.label}
            </figcaption>
          </figure>
          <div className="mt-5">
            <h3 className="text-2xl">{role.title}</h3>
            <div className="mt-2">{role.body}</div>
          </div>
        </div>
      </div>
      <p className="max-w-2xl border-l-4 border-lagoon pl-4 text-lg italic">
        The cabin itself is made by a cabin builder we work with.
      </p>
    </div>
  );
}
