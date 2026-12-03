import Image from "next/image";
import Link from "next/link";
import { DragScroll } from "@/components/ui/DragScroll";
import { conceptSettings, towableConcepts } from "@/content/images";

/** Concept images that no other home-page card shows (cabin cards: cabins.ts; site cards: areas.ts). */
const picks = ["18", "28", "03", "21", "17", "20", "12", "06"];

const settingLabel = Object.fromEntries(conceptSettings.map((s) => [s.key, s.label]));

/**
 * "Places a cabin on wheels can go": a horizontal, snap-scrolling strip of concept images
 * (3 Dec 2026). It sells the idea behind towable cabins in Philippine settings without
 * claiming any picture is a Sthenara site: the intro and every card say "Concept".
 * Cards lift and their photos zoom on hover (globals.css .lift / .zoom-img).
 */
export function SceneryStrip() {
  const items = picks
    .map((id) => towableConcepts.find((c) => c.id === id))
    .filter((c): c is (typeof towableConcepts)[number] => Boolean(c));

  return (
    <section aria-labelledby="scenery-title" className="overflow-hidden bg-basalt text-shell">
      <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16" data-reveal>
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
          Concept images, made to show the idea: highland ridges, coast, farms and rivers. The cabin designs vary; these
          are not photos of the Sthenara cabin or of a Sthenara site.
        </p>
        <p className="mt-3 flex items-center gap-2 text-sm text-shell/70">
          <span aria-hidden="true">&larr; &rarr;</span>
          <span className="hidden sm:inline">Hold and drag to see more</span>
          <span className="sm:hidden">Swipe to see more</span>
        </p>
      </div>

      {/* Drag with the mouse, swipe on touch, arrow keys on the keyboard (DragScroll). */}
      <DragScroll
        label="Concept images by setting: drag or swipe sideways"
        className="snap-strip mx-auto mt-6 max-w-6xl overflow-x-auto px-4 pt-2 pb-12 sm:px-6 sm:pb-16"
      >
        <ul className="flex w-max gap-4" data-reveal="stagger">
          {items.map((c) => (
            <li key={c.id} className="lift zoom-img w-72 shrink-0 overflow-hidden rounded-lg bg-shell/5 sm:w-80">
              <figure className="m-0">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image src={c.src} alt={c.alt} fill sizes="320px" className="object-cover" />
                  <span className="absolute left-2 top-2 rounded bg-basalt/80 px-2 py-0.5 text-xs">Concept</span>
                </div>
                <figcaption className="flex flex-col gap-1 p-4">
                  <span className="label-caps text-mango">{settingLabel[c.setting]}</span>
                  <span className="font-serif text-xl">{c.caption}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </DragScroll>
    </section>
  );
}
