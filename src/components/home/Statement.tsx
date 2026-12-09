import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { towableConcepts } from "@/content/images";
import { settingFor } from "@/content/settings";
import type { ConceptSetting } from "@/content/images";
import { CROP, photoFocusStyle } from "@/lib/photoStyle";

/**
 * What Sthenara is, in BaseCamp's home-page layout (4 Dec 2026): a big centred headline in capitals, one line per
 * row, and one short centred line in italics. Set in the logo's typeface, Cormorant Garamond SemiBold, widely
 * spaced like the STHENARA wordmark (owner, 4 Dec). Placed right after the hero, before the cabin types ("The stay in short" was removed, owner, 4 Dec)
 * (owner, 4 Dec). Each row stays on one line: the size scales with the screen so the longest row
 * ("across the Philippines") fits, as BaseCamp sizes its headline.
 */
const ROWS = ["A new way to stay", "in cabins on wheels", "across the Philippines"];

/**
 * Four settings under the statement, as BaseCamp puts its three pillars under its headline (owner, 9 Dec 2026: "so
 * much space, find the way to cover up the spaces"). Each is a tall concept photo with the setting's name in the
 * logo's typeface; on hover or focus the photo darkens and zooms and the setting's short line rises in, as BaseCamp's
 * pillars do. Each opens its page (/places/<setting>). Portrait photos that no other home-page block shows.
 *
 * Bigger photos, all on one screen (owner, 9 Dec 2026): on desktop the row runs wider than the text column (up to
 * 120rem) and the cards drop their fixed 4:5 shape to fill the height left under the headline, so the headline, the
 * line and the four photos fit the screen with no scrolling. The labels keep their type, size and place. On a very
 * short screen the cards keep at least 16rem and the section grows instead. Phones and tablets keep the 2 by 2 grid.
 */
const PILLARS: { key: ConceptSetting; photo: string }[] = [
  { key: "highland", photo: "02" },
  { key: "coast", photo: "05" },
  { key: "farm", photo: "10" },
  { key: "forest", photo: "23" },
];

function SettingPillars() {
  return (
    <ul
      className="mx-auto mt-10 grid w-full max-w-[120rem] grid-cols-2 gap-3 sm:mt-14 sm:gap-4 lg:mt-10 lg:min-h-[16rem] lg:flex-1 lg:grid-cols-4"
      data-reveal="stagger"
    >
      {PILLARS.map(({ key, photo }, i) => {
        const s = settingFor(key);
        const img = towableConcepts.find((c) => c.id === photo);
        if (!s || !img) return null;
        return (
          <li key={key} style={{ "--i": i } as CSSProperties}>
            <Link
              href={`/places/${s.slug}`}
              className={`group relative isolate block ${CROP.tile} overflow-hidden lg:aspect-auto lg:h-full rounded-2xl bg-basalt text-shell shadow-[0_18px_44px_-24px_rgba(28,43,48,0.55)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-lagoon`}
            >
              <Image
                src={img.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="-z-10 object-cover transition-[transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07] group-hover:brightness-[0.6] group-focus-visible:scale-[1.07] group-focus-visible:brightness-[0.6]"
                style={photoFocusStyle(img.src, "tile")}
              />
              <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-basalt/0 via-basalt/10 to-basalt/85" />
              <span aria-hidden="true" className="absolute left-3 top-3 rounded bg-basalt/80 px-2 py-0.5 text-xs">Concept</span>
              <span className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 p-4 text-center sm:p-6">
                <span
                  className="uppercase text-mango"
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif", fontWeight: 600, letterSpacing: "0.08em", lineHeight: 1, fontSize: "clamp(1.15rem, 2.2vw, 1.85rem)" }}
                >
                  {s.title}
                </span>
                <span className="hidden max-h-0 overflow-hidden text-sm leading-snug text-shell/90 opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100 group-focus-visible:max-h-24 group-focus-visible:opacity-100 sm:block">
                  {s.short}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function Statement() {
  return (
    // The curtain over the pinned hero (HeroCurtain, 9 Dec 2026): above it (z-index 1), with its own background and a
    // soft shadow along its top edge, a full screen tall so it covers the whole hero, as on the BaseCamp home page.
    <section
      aria-labelledby="sthenara-statement"
      data-curtain
      className="relative z-[1] flex min-h-[calc(100svh-3.5rem)] flex-col justify-center bg-shell text-basalt shadow-[0_-24px_48px_-24px_rgba(28,43,48,0.45)] md:min-h-[calc(100svh-4rem)]"
    >
      {/* The text keeps its 72rem column; the photo row under it may run wider (SettingPillars). On desktop this box
          fills the section's height so the photo row can take the height that is left. */}
      <div className="flex w-full flex-col px-4 py-12 sm:px-6 sm:py-16 lg:flex-1 lg:py-10">
        <div className="mx-auto w-full max-w-6xl">
          <h2
            id="sthenara-statement"
            className="text-center uppercase"
            // Set here, not as classes: the base h1-h3 rule in globals.css (serif, 1.15, balance) would override them.
            style={{
              fontFamily: "var(--font-cormorant), Georgia, serif",
              fontWeight: 600,
              letterSpacing: "0.08em",
              lineHeight: 1,
              textWrap: "nowrap",
              // Longest row measures 13.79 em in Cormorant Garamond SemiBold at 0.08em tracking; /14.5 keeps it inside
              // the gutters on phones, and 4.75rem caps it inside the 1104 px column on desktop.
              fontSize: "min(4.75rem, calc((100vw - 2rem) / 14.5))",
            }}
            data-reveal="stagger"
          >
            {ROWS.map((row) => (
              <span key={row} className="block whitespace-nowrap">
                {row}
              </span>
            ))}
          </h2>
          <p
            className="mx-auto mt-6 max-w-3xl text-center text-xl italic leading-snug text-slate sm:text-2xl"
            // The logo's typeface in italic, like the headline above (owner, 4 Dec).
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif", fontWeight: 500 }}
            data-reveal
            data-reveal-delay="short"
          >
            Sthenara places timber cabins on wheels at chosen sites across the Philippines: highland ridges, coast, farms
            and forest. Pick your dates; we look after the rest.
          </p>
        </div>
        <SettingPillars />
      </div>
    </section>
  );
}
