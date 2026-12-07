import type { CabinType } from "@/content/cabins";
import { cormorant } from "@/lib/displayType";
import { FloorPlan } from "./FloorPlan";

/**
 * Inside the cabin (owner, 7 Dec 2026), on every cabin type: one screen, no scrolling on a desktop, in the order the
 * owner asked for: the estimated floor plan first, then the measurements, then the details. The plan (with what sets
 * the type apart under it) takes the left 7 of 12 columns; the measurements (2 × 2) and what is inside, in the plan's
 * own order from the bed end to the tow bar, take the right. The plan shrinks to the screen's height, so the whole
 * section fits under the header. On a large screen it uses the full width (owner, 7 Dec: "so much space, fill it"):
 * the column grows to 110rem and the plan, figures and text grow with it. Plain information: no plan animation, nothing that looks clickable. Every value
 * comes from the type's data in src/content/cabins.ts (samples for now).
 */
type Line = { label: string; value: string };

/** The cabin's highlight that names a feature, if one does ("bench", "table", "daybed", "loft"). */
const find = (cabin: CabinType, word: RegExp) => cabin.highlights.find((h) => word.test(h));

function lines(cabin: CabinType): Line[] {
  const out: Line[] = [];
  for (const z of cabin.plan.zones) {
    if (z.kind === "bed") out.push({ label: "Bed", value: cabin.beds });
    if (z.kind === "living") {
      const word = z.item === "bench" ? /bench/i : z.item === "table" ? /table/i : /daybed/i;
      out.push({ label: z.label, value: find(cabin, word) ?? z.label });
    }
    if (z.kind === "kitchen") out.push({ label: "Kitchen", value: cabin.kitchen });
    if (z.kind === "bath") out.push({ label: "Bathroom", value: cabin.bathroom });
  }
  if (cabin.plan.loft) out.splice(1, 0, { label: "Loft", value: find(cabin, /loft/i) ?? "Sleeping loft above the bed" });
  return out;
}

export function CabinInside({ cabin }: { cabin: CabinType }) {
  const measurements = [
    { label: "Floor area", value: `${cabin.areaSqm} m²` },
    { label: "Length × width", value: `${cabin.lengthM.toFixed(1)} × ${Number(cabin.widthM.toFixed(2))} m` },
    { label: "Sleeps", value: cabin.guests, note: cabin.sleeps !== cabin.guests ? cabin.sleeps : undefined },
    { label: "Cooling", value: cabin.cooling },
  ];

  return (
    <section
      id="floor-plan"
      aria-labelledby="inside-title"
      className="scroll-mt-16 bg-shell text-basalt lg:flex lg:min-h-[calc(100svh-65px)] lg:items-center"
    >
      <div className="mx-auto w-full max-w-[110rem] px-4 py-12 sm:px-6 lg:px-10 lg:py-8 2xl:px-16">
        <h2 id="inside-title" className="text-3xl sm:text-4xl 2xl:text-5xl" data-reveal>
          Inside
        </h2>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12 2xl:mt-8 2xl:gap-16">
          {/* 1. The estimated floor plan, sized to the screen; what sets the type apart under it. */}
          <div className="flex min-w-0 flex-col gap-5">
            <figure className="m-0 rounded-2xl border border-slate/25 bg-white p-4 shadow-[0_24px_60px_-40px_rgba(28,43,48,0.5)] sm:p-5 2xl:p-7" data-reveal>
              <p className="label-caps text-terrace">Estimated floor plan</p>
              <div className="mt-2 [&>svg]:mx-auto [&>svg]:max-h-[calc(100svh-21rem)]">
                <FloorPlan cabin={cabin} />
              </div>
              <figcaption className="mt-2 text-sm text-slate">
                Drawn to scale from our planned layout. The final layout will follow the maker&rsquo;s drawings.
              </figcaption>
            </figure>
            <div data-reveal data-reveal-delay="short">
              <p className="label-caps text-terrace">What makes the {cabin.name} special</p>
              <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2 2xl:text-lg">
                {cabin.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <span aria-hidden="true" className="text-lagoon">
                      &#10003;
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6 2xl:gap-10" data-reveal data-reveal-delay="short">
            {/* 2. The measurements. */}
            <div>
              <p className="label-caps text-terrace">Measurements</p>
              <dl className="mt-2 grid grid-cols-2 border-t border-slate/25">
                {measurements.map((m, i) => (
                  <div key={m.label} className={`flex flex-col gap-0.5 border-b border-slate/25 py-3 2xl:py-5 ${i % 2 === 1 ? "border-l pl-4 2xl:pl-6" : "pr-4"}`}>
                    <dt className="label-caps order-2 text-slate">{m.label}</dt>
                    <dd className="order-1 m-0 text-lagoon" style={{ ...cormorant, fontSize: "clamp(1.6rem, 2.1vw, 2.5rem)", lineHeight: 1.1 }}>
                      {m.value}
                    </dd>
                    {m.note && <dd className="order-3 m-0 text-sm text-slate">{m.note}</dd>}
                  </div>
                ))}
              </dl>
            </div>

            {/* 3. The details, from the bed end to the tow bar. */}
            <div>
              <p className="label-caps text-terrace">Details, from the bed end to the tow bar</p>
              <dl className="mt-2 divide-y divide-slate/20 border-y border-slate/20">
                {lines(cabin).map((it) => (
                  <div key={it.label} className="grid gap-x-4 py-2.5 sm:grid-cols-[7.5rem_minmax(0,1fr)] 2xl:grid-cols-[9rem_minmax(0,1fr)] 2xl:py-4">
                    <dt className="font-serif text-lg 2xl:text-2xl">{it.label}</dt>
                    <dd className="m-0 text-basalt 2xl:text-lg">{it.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
