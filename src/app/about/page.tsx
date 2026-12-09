import type { Metadata } from "next";
import { site } from "@/content/site";
import { towableConcepts } from "@/content/images";
import { areas, regions } from "@/content/areas";
import { cabinTypes } from "@/content/cabins";
import { OwnerNote } from "@/components/about/OwnerNote";
import { WhatWeDo } from "@/components/about/WhatWeDo";
import { ConceptGallery } from "@/components/concepts/ConceptGallery";
import Image from "next/image";
import type { ReactNode } from "react";
import { PhotoSlot } from "@/components/ui/Slots";
import { FactText } from "@/components/ui/ToConfirm";
import { cormorant } from "@/lib/displayType";
import { CROP, photoFocusStyle } from "@/lib/photoStyle";
import { PageHero, heroPhoto } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "About",
  description: "Who runs Sthenara and why, what makes it different, and what we do ourselves.",
};

/** The photo behind chapter 02 (a headland above the sea, 1600×900). */
const BAND = towableConcepts.find((c) => c.id === "22")!;
/** The photo beside the letter (green hills, a glass corner, 1536×1024). */
const LETTER = towableConcepts.find((c) => c.id === "11")!;

/** Small line icons for the introduction (24 px grid, drawn in Lagoon). */
const icon = {
  cabin: "M3 11.5 9.5 6l6.5 5.5M4.5 10.5V16h10v-5.5M14.5 14.5H21M7.5 18.5a1.5 1.5 0 1 0 0 .01M11.5 18.5a1.5 1.5 0 1 0 0 .01",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  care: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
  team: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 20a6 6 0 0 1 12 0M17 11.5a2.5 2.5 0 1 0 0-5M16 14.3a5 5 0 0 1 5 4.7",
  land: "M3 19 9 10l4 6 3-4 5 7ZM16.5 7.5a1.5 1.5 0 1 0 0-.01",
  name: "M5 5h10a4 4 0 0 1 4 4v10H9a4 4 0 0 1-4-4ZM9 9.5h6M9 13h4",
} as const;

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Sthenara in brief: what it is, who runs it, whose land, and the name. */
const brief: { label: string; icon: string; value: ReactNode }[] = [
  { label: "What it is", icon: icon.cabin, value: "Stays in wooden cabins on road trailers, at quiet sites picked for the view." },
  { label: "Who runs it", icon: icon.team, value: <FactText fact={site.brand.whoRunsIt} /> },
  { label: "The land", icon: icon.land, value: <FactText fact={site.land} /> },
  { label: "The name", icon: icon.name, value: <FactText fact={site.brand.nameMeaning} /> },
];

/** The three things Sthenara does, taken from the brief sentence (7 Dec 2026: "we need to introduce Sthenara"). */
const steps: { title: string; line: string; icon: string }[] = [
  { title: "We choose the site", line: "Quiet places in the Philippines, picked for the view.", icon: icon.pin },
  { title: "We place the cabin", line: "Each cabin is towed in on its own road trailer.", icon: icon.cabin },
  { title: "We look after you", line: "From booking to check-out, while you stay.", icon: icon.care },
];

/** Counts read from the content files, so they stay right when an area or a cabin type is added. */
const glance = [
  { value: areas.length, label: "areas on the map" },
  { value: regions.length, label: "island groups" },
  { value: cabinTypes.length, label: "cabin types" },
];

/** The two concept photos in the introduction (a ridge above the clouds, 1536×1024; a cabin under a tree, 1122×1402). */
const INTRO_MAIN = towableConcepts.find((c) => c.id === "01")!;
const INTRO_SIDE = towableConcepts.find((c) => c.id === "27")!;

/** The page's chapters, numbered, for the index under the opening and each chapter's heading. */
const chapters = [
  { id: "why", title: "Why we started Sthenara" },
  { id: "apart", title: "What makes Sthenara different" },
  { id: "ourselves", title: "What we do ourselves" },
  { id: "wheels", title: "Our cabins are on wheels" },
  { id: "concepts", title: "Where a cabin on wheels can go" },
] as const;
type ChapterId = (typeof chapters)[number]["id"];

const titleOf = (id: ChapterId) => chapters.find((c) => c.id === id)!.title;

const tones = { shell: "bg-shell text-basalt", tide: "bg-tide text-basalt", basalt: "bg-basalt text-shell" } as const;

/** A chapter's optional small label and its heading (no chapter numbers: owner, 7 Dec 2026). */
function ChapterHead({ id, eyebrow, dark = false, center = false }: { id: ChapterId; eyebrow?: string; dark?: boolean; center?: boolean }) {
  return (
    <div className={center ? "text-center" : ""} data-reveal>
      {eyebrow && <p className={`label-caps mb-3 ${dark ? "text-mango" : "text-terrace"}`}>{eyebrow}</p>}
      <h2 id={`${id}-title`} className="text-3xl sm:text-4xl">
        {titleOf(id)}
      </h2>
    </div>
  );
}

/**
 * A large photo with the text on a white card overlapping its edge (owner, 7 Dec 2026: "follow the design" of the
 * cabins-on-wheels chapter). `side` is where the card sits; the photo takes the other two thirds. On a phone the
 * card overlaps the photo's bottom edge.
 */
function Overlap({ photo, side, children }: { photo: ReactNode; side: "left" | "right"; children: ReactNode }) {
  const right = side === "right";
  return (
    <div className="grid items-center md:grid-cols-12">
      <div className={`min-w-0 md:col-span-8 md:row-start-1 ${right ? "md:col-start-1" : "md:col-start-5"}`}>{photo}</div>
      <div
        className={`relative z-10 mx-4 -mt-16 flex min-w-0 flex-col gap-6 rounded-lg bg-white p-6 shadow-[0_24px_60px_-30px_rgba(28,43,48,0.5)] sm:mx-10 sm:p-8 md:col-span-5 md:row-start-1 md:mx-0 md:mt-0 ${
          right ? "md:col-start-8" : "md:col-start-1"
        }`}
        data-reveal
        data-reveal-delay="short"
      >
        {children}
      </div>
    </div>
  );
}

function Chapter({ id, tone = "shell", children }: { id: ChapterId; tone?: keyof typeof tones; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${tones[tone]} scroll-mt-16`}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">{children}</div>
    </section>
  );
}

/**
 * About, re-laid out 7 Dec 2026 (layout only: every line of copy is unchanged), in chapters (no chapter numbers, owner 7 Dec), opening with
 * Sthenara in brief (introduction, photos, counts and four facts). Chapters 01-04 each take a layout from a leading site's About or brand
 * page (owner, 7 Dec: "apply the 3-4 design layout", hero, header and footer unchanged): 01 a signed founders'
 * letter on a card over a photo, 02 the statement over a full-width photo (hotel brand pages), 03 a "how we do it" tab strip with a photo
 * per tab (a city-hotel brand page), 04 a large photo with an overlapping text card. Then the concept gallery and
 * the name over an outlined wordmark (the Reviews chapter was removed, owner 7 Dec 2026). Copy is PROPOSED (02-voice-rules; 04-the-sthenara-system §2-§3).
 * Facts come from site.ts only.
 */
export default function AboutPage() {
  return (
    <>
      {/* Hero (7 Dec 2026): a full-width photo with the headline; the figures strip along its bottom was removed (owner, 7 Dec). */}
      <PageHero
        variant="full"
        id="about-title"
        eyebrow="About"
        title="Built to move"
        photo={{ ...heroPhoto("coast"), caption: "a cabin behind a Philippine beach" }}
        intro={
          <>
            <p
              className="text-mango"
              style={{ ...cormorant, fontWeight: 500, fontStyle: "italic", fontSize: "clamp(1.6rem, 2.8vw, 2.25rem)", lineHeight: 1.15 }}
            >
              A new way to stay, in cabins on wheels across the Philippines.
            </p>
          </>
        }
      />

      {/* Sthenara in brief (owner, 7 Dec 2026: "add more design layout ... we need to introduce Sthenara"). Row one: the
          introduction on the left (the sentence, then the three things Sthenara does, each with a line icon) and, on the
          right, two concept photos overlapping, with a white card of counts (read from the content files) on the top edge. Row two: the
          four facts in one white card, four across on a large screen, each with an icon. */}
      <section aria-labelledby="brief-title" className="overflow-hidden bg-shell text-basalt">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5" data-reveal>
              <span aria-hidden="true" className="block h-0.5 w-12 bg-lagoon" />
              <p className="label-caps mt-4 text-terrace">Sthenara in brief</p>
              <h2 id="brief-title" className="mt-4" style={{ ...cormorant, fontWeight: 500, fontSize: "clamp(1.6rem, 2.6vw, 2.2rem)", lineHeight: 1.25 }}>
                Sthenara offers stays in cabins in the Philippines. We choose the sites, place the cabins, and look after you while you stay.
              </h2>
              <ol className="mt-8 flex flex-col border-t border-slate/20" data-reveal="stagger">
                {steps.map((st) => (
                  <li key={st.title} className="flex items-start gap-4 border-b border-slate/20 py-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-tide text-lagoon">
                      <Icon d={st.icon} />
                    </span>
                    <span className="flex flex-col">
                      <span className="font-semibold">{st.title}</span>
                      <span className="text-slate">{st.line}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="relative lg:col-span-7" data-reveal data-reveal-delay="short">
              <figure className={`relative ml-auto ${CROP.card} w-full overflow-hidden rounded-2xl bg-tide sm:w-[88%]`}>
                <Image
                  src={INTRO_MAIN.src}
                  alt={INTRO_MAIN.alt}
                  fill
                  sizes="(min-width: 1152px) 600px, (min-width: 640px) 88vw, 100vw"
                  className="object-cover"
                  style={photoFocusStyle(INTRO_MAIN.src, "card")}
                />
                <span className="absolute left-3 top-3 rounded bg-basalt/80 px-2 py-0.5 text-xs text-shell">Concept</span>
              </figure>
              <figure className={`absolute -bottom-10 left-0 hidden ${CROP.tile} w-[34%] overflow-hidden rounded-2xl border-4 border-shell bg-tide shadow-[0_24px_60px_-30px_rgba(28,43,48,0.6)] sm:block`}>
                <Image
                  src={INTRO_SIDE.src}
                  alt={INTRO_SIDE.alt}
                  fill
                  sizes="(min-width: 1152px) 240px, 34vw"
                  className="object-cover"
                  style={photoFocusStyle(INTRO_SIDE.src, "tile")}
                />
                <span className="absolute left-2 top-2 rounded bg-basalt/80 px-2 py-0.5 text-xs text-shell">Concept</span>
              </figure>
              <dl className="relative z-10 -mt-8 ml-auto flex w-fit divide-x divide-slate/15 rounded-2xl bg-white px-2 py-4 shadow-[0_24px_60px_-30px_rgba(28,43,48,0.5)] sm:absolute sm:-top-8 sm:right-6 sm:mt-0">
                {glance.map((g) => (
                  <div key={g.label} className="flex flex-col-reverse items-center px-4 text-center sm:px-6">
                    <dt className="text-xs text-slate">{g.label}</dt>
                    <dd className="m-0 text-lagoon" style={{ ...cormorant, fontSize: "2.25rem", lineHeight: 1 }}>
                      {g.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <dl
            className="mt-16 grid overflow-hidden rounded-2xl border border-slate/20 bg-white shadow-[0_24px_60px_-40px_rgba(28,43,48,0.45)] sm:mt-24 sm:grid-cols-2 lg:grid-cols-4"
            data-reveal="stagger"
          >
            {brief.map((b, i) => (
              <div
                key={b.label}
                className={`flex flex-col gap-3 p-6 sm:p-7 ${i > 0 ? "border-t border-slate/15" : ""} ${i === 1 ? "sm:border-t-0" : ""} ${
                  i % 2 === 1 ? "sm:border-l sm:border-slate/15" : ""
                } ${i >= 2 ? "lg:border-t-0 lg:border-l lg:border-slate/15" : ""}`}
              >
                <dt className="label-caps flex flex-col gap-3 text-terrace">
                  <span className="text-lagoon">
                    <Icon d={b.icon} />
                  </span>
                  {b.label}
                </dt>
                <dd className="m-0 text-lg leading-snug">{b.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Why we started: the signed letter on a card over a photo (card on the left). */}
      <Chapter id="why" tone="tide">
        <Overlap
          side="left"
          photo={
            <figure className={`zoom-img relative ${CROP.card} overflow-hidden rounded-lg bg-tide`}>
              <Image
                src={LETTER.src}
                alt={LETTER.alt}
                fill
                sizes="(min-width: 1152px) 730px, (min-width: 768px) 66vw, 100vw"
                className="object-cover"
                style={photoFocusStyle(LETTER.src, "card")}
              />
              <figcaption className="absolute bottom-2 right-2 rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
                Concept image: {LETTER.caption.toLowerCase()}
              </figcaption>
            </figure>
          }
        >
          <ChapterHead id="why" />
          <OwnerNote />
        </Overlap>
      </Chapter>

      {/* What sets Sthenara apart: the statement over a full-width photo, as the hotel brand pages open their story. */}
      <section id="apart" aria-labelledby="apart-title" className="relative isolate flex min-h-[34rem] scroll-mt-16 items-end overflow-hidden bg-basalt text-shell md:min-h-[42rem]">
        <Image src={BAND.src} alt={BAND.alt} fill sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-basalt via-basalt/70 to-basalt/10" />
        <span className="absolute right-3 top-3 rounded bg-basalt/80 px-2 py-0.5 text-xs text-shell/90">
          Concept image: {BAND.caption.toLowerCase()}
        </span>
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <ChapterHead id="apart" dark />
            <p
              className="mt-6 text-shell"
              style={{ ...cormorant, fontWeight: 500, fontSize: "clamp(1.9rem, 4vw, 3.25rem)", lineHeight: 1.15, textWrap: "balance" }}
              data-reveal
              data-reveal-delay="short"
            >
              <FactText fact={site.guest.difference} />.
            </p>
          </div>
        </div>
      </section>

      {/* What we do ourselves: a "how we do it" tab strip, from a city-hotel brand page. */}
      <Chapter id="ourselves">
        <ChapterHead id="ourselves" />
        <div className="mt-10" data-reveal data-reveal-delay="short">
          <WhatWeDo />
        </div>
      </Chapter>

      {/* Our cabins are on wheels: a large photo with the text on a card overlapping its edge (card on the right). */}
      <Chapter id="wheels" tone="tide">
        <Overlap
          side="right"
          photo={
            <PhotoSlot
              label="a cabin on its trailer, hooked up and ready to move"
              shape="card"
              image="towable"
              sizes="(min-width: 1152px) 730px, (min-width: 768px) 66vw, 100vw"
            />
          }
        >
          <ChapterHead id="wheels" />
          <div className="flex flex-col gap-4 text-lg">
            <p>
              <FactText fact={site.cabin.towable} />
            </p>
            <p className="border-l-4 border-lagoon pl-4 text-base">
              How often cabins move, and how we tell you: <FactText fact={site.policies.moves} />
            </p>
          </div>
        </Overlap>
      </Chapter>

      <Chapter id="concepts">
        <div className="grid gap-6 md:grid-cols-[5fr_7fr] md:items-end md:gap-14">
          <ChapterHead id="concepts" eyebrow="Concept images" />
          <div className="max-w-2xl text-lg" data-reveal data-reveal-delay="short">
            <p>
              Thirty concept images, made to show the idea of a small cabin on a trailer in places around the Philippines.
              The cabin design changes from picture to picture. None of them shows the Sthenara cabin or a Sthenara site.
              Real photos will replace them once the first site opens.
            </p>
          </div>
        </div>
        <div className="mt-10" data-reveal data-reveal-delay="medium">
          <ConceptGallery />
        </div>
      </Chapter>
    </>
  );
}
