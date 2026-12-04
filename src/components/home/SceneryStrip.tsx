import Image from "next/image";
import Link from "next/link";
import { DragScroll } from "@/components/ui/DragScroll";
import { towableConcepts } from "@/content/images";
import { settingFor } from "@/content/settings";

/** Concept images that no other home-page card shows (cabin cards: cabins.ts; site cards: areas.ts). */
const picks = ["18", "28", "03", "21", "17", "20", "12", "06"];

/** One short line per card (4 Dec 2026): what the picture shows about the setting. */
const blurbs: Record<string, string> = {
  "18": "Dark volcanic ground, cool air and a peak on the horizon.",
  "28": "A calm lake a few steps from the door.",
  "03": "Shade from a coconut grove and a breeze off the fields.",
  "21": "A sunlit clearing with the forest all around.",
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
          <span className="hidden sm:inline">Hold and drag to see more; click a card to open its setting</span>
          <span className="sm:hidden">Swipe to see more; tap a card to open its setting</span>
        </p>
      </div>

      {/* Drag with the mouse, swipe on touch, arrow keys on the keyboard (DragScroll). */}
      <DragScroll
        label="Concept images by setting: drag or swipe sideways"
        className="snap-strip mx-auto mt-6 max-w-6xl overflow-x-auto px-4 pt-2 pb-12 sm:px-6 sm:pb-16"
      >
        <ul className="flex w-max gap-4" data-reveal="stagger">
          {items.map((c) => {
            const s = settingFor(c.setting);
            return (
              <li key={c.id} className="lift zoom-img w-72 shrink-0 overflow-hidden rounded-lg bg-shell/5 sm:w-80">
                <Link href={s ? `/places/${s.slug}` : "/about#concepts"} draggable={false} className="group flex h-full flex-col">
                  <span className="relative block aspect-[4/5] overflow-hidden">
                    <Image src={c.src} alt={c.alt} fill sizes="320px" className="object-cover" />
                    <span className="absolute left-2 top-2 rounded bg-basalt/80 px-2 py-0.5 text-xs">Concept</span>
                  </span>
                  <span className="flex flex-1 flex-col gap-1 p-4">
                    <span className="label-caps text-mango">{s?.title}</span>
                    <span className="font-serif text-xl">{c.caption}</span>
                    <span className="text-sm text-shell/80">{blurbs[c.id]}</span>
                    <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-mango">
                      Explore {s?.title.toLowerCase()}
                      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                        &rarr;
                      </span>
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
