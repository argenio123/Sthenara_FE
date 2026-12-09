import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { DragScroll } from "@/components/ui/DragScroll";
import { towableConcepts } from "@/content/images";
import { settingFor } from "@/content/settings";
import { CROP, photoFocusStyle } from "@/lib/photoStyle";

/** Concept images that no other home-page card shows (cabin cards: cabins.ts; site cards: areas.ts). */
const picks = ["18", "28", "03", "21", "17", "20", "12", "06"];

/** One short line per card (4 Dec 2026): what the picture shows about the setting. */
const blurbs: Record<string, string> = {
  "18": "Dark volcanic ground, cool air and a mountain in the distance.",
  "28": "A calm lake a few steps from the door.",
  "03": "Shade from coconut trees and a breeze from the fields.",
  "21": "A sunny open spot with forest all around.",
  "17": "On its trailer behind a pickup, on the way to the next site.",
  "20": "Banana plants, rain on the roof and a puddle full of light.",
  "12": "Fruit trees in warm evening light.",
  "06": "Cacao trees after the rain.",
};

/**
 * "Places a cabin on wheels can go": a sideways strip of concept images (3 Dec 2026). Since 4 Dec each card has a
 * short line and opens its setting's page (/places/<setting>). (A row of setting buttons was removed, owner, 4 Dec.)
 * The strip drags with the mouse and swipes on touch (DragScroll); a drag never counts as a click. Every picture
 * says "Concept": none is a Sthenara site.
 */
export function SceneryStrip() {
  const items = picks
    .map((id) => towableConcepts.find((c) => c.id === id))
    .filter((c): c is (typeof towableConcepts)[number] => Boolean(c));

  return (
    <section aria-labelledby="scenery-title" className="overflow-hidden bg-basalt text-shell">
      {/* 9 Dec 2026 (owner: "so much space, expand this so that it covers the space"): the heading and the strip run the
          full width of the screen, not the page's centre column, with the same side margin. */}
      <div className="px-4 pt-12 sm:px-6 sm:pt-16 lg:px-10" data-reveal>
        <p className="label-caps text-mango">Why on wheels</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h2 id="scenery-title" className="max-w-2xl text-3xl sm:text-4xl">
            Places a cabin on wheels can go
          </h2>
          <Link
            href="/about#concepts"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-shell/50 px-4 font-medium hover:bg-shell/10"
          >
            See all 30 concept images <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
        <p className="mt-4 max-w-2xl text-shell/85">
          Concept images, made to show the idea: mountain ridges, coast, farms and rivers. The cabin designs vary. These
          are not photos of the Sthenara cabin or of a Sthenara site.
        </p>
      </div>

      {/* Drag with the mouse, swipe on touch, arrow keys on the keyboard (DragScroll). */}
      <DragScroll
        label="Concept images by setting: drag or swipe sideways"
        className="snap-strip mt-6 scroll-px-4 overflow-x-auto px-4 pt-2 pb-12 sm:scroll-px-6 sm:px-6 sm:pb-16 lg:scroll-px-10 lg:px-10"
      >
        {/* 7 Dec 2026 (owner: "the image is too small"): every photo is the same height (22rem on a phone, 30rem on a
            desktop, taller on wide screens: 34rem from 1280 px, 38rem from 1536 px), about twice the size it was. 9 Dec 2026: every photo is also the site-wide card crop, 3:2
            (src/lib/photoStyle.ts), so the cards are all one size. The text sits under the photo; the photo wipes open
            as the strip appears. The light sweep on hover was removed (owner, 9 Dec 2026). */}
        <ul className="flex w-max items-start gap-5 [--h:22rem] sm:[--h:30rem] xl:[--h:34rem] 2xl:[--h:38rem]" data-reveal="stagger">
          {items.map((c, i) => {
            const s = settingFor(c.setting);
            return (
              <li
                key={c.id}
                className="lift zoom-img w-[min(calc(var(--h)*1.5),86vw)] shrink-0 overflow-hidden rounded-2xl bg-shell/5 ring-1 ring-shell/10"
              >
                <Link href={s ? `/places/${s.slug}` : "/about#concepts"} draggable={false} className="group flex h-full flex-col">
                  <span
                    className={`img-wipe relative block ${CROP.card} overflow-hidden`}
                    style={{ "--i": i } as CSSProperties}
                  >
                    <span className="img-wipe-inner absolute inset-0">
                      <Image
                        src={c.src}
                        alt={c.alt}
                        fill
                        sizes="(min-width: 1536px) 912px, (min-width: 1280px) 816px, (min-width: 640px) 720px, 86vw"
                        className="object-cover"
                        style={photoFocusStyle(c.src, "card")}
                      />
                    </span>
                    <span className="absolute left-3 top-3 z-[2] rounded bg-basalt/80 px-2 py-0.5 text-xs">Concept</span>
                    <span className="absolute right-3 top-3 z-[2] rounded-full bg-mango px-3 py-1 text-xs font-semibold text-basalt">
                      {s?.title}
                    </span>
                  </span>
                  <span className="flex flex-1 items-end justify-between gap-4 p-5">
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="font-serif text-2xl">{c.caption}</span>
                      <span className="text-shell/80">{blurbs[c.id]}</span>
                      <span className="mt-1 text-sm font-semibold text-mango">Explore {s?.title.toLowerCase()}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="arrow-pill grid size-11 shrink-0 place-items-center rounded-full border border-mango text-mango group-hover:bg-mango group-hover:text-basalt"
                    >
                      &rarr;
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </DragScroll>
    </section>
  );
}
