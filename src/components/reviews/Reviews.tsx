import Image from "next/image";
import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { FactText } from "@/components/ui/ToConfirm";
import { areas } from "@/content/areas";
import { cabinTypes } from "@/content/cabins";
import { reviewsOrExamples, summarize, type Review, type ReviewScope } from "@/content/reviews";
import { site } from "@/content/site";
import { waitingNotesFor, type WaitingNote } from "@/content/waiting";
import { formatMonth } from "@/lib/review";
import { ReviewForm } from "./ReviewForm";
import { ReviewRail } from "./ReviewRail";
import { ShowMoreList } from "./ShowMoreList";
import { Stars } from "./Stars";

// Lining figures: Cormorant's default old-style 1 looks like a capital I (owner, 4 Dec).
const cormorant = { fontFamily: "var(--font-cormorant), Georgia, serif", fontWeight: 600, fontVariantNumeric: "lining-nums" } as const;

const siteName = (slug: string) => areas.find((a) => a.slug === slug)?.name ?? slug;
const cabinName = (slug: string) => cabinTypes.find((c) => c.slug === slug)?.name ?? slug;

/** Shown wherever example reviews stand in for real ones. Never hidden, whatever the sample-tag setting. */
export const EXAMPLE_NOTE =
  "These are examples, to show how reviews will look. They are not from real guests, and their photos are AI images; real reviews replace them after the first stays.";

function ExampleChip() {
  return (
    <span className="ml-2 inline-block rounded-full border border-slate/60 px-2 py-0.5 align-middle text-xs font-semibold text-slate">
      Example
    </span>
  );
}

/** Average, stars, count and the 5-to-1 breakdown; or "No reviews yet". */
function SummaryCard({ list, examples, emptyLine }: { list: Review[]; examples: boolean; emptyLine: string }) {
  const { count, average, byStars } = summarize(list);
  if (count === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate/50 bg-white p-6 text-basalt">
        <p className="text-4xl leading-tight" style={cormorant}>
          No reviews yet
        </p>
        <Stars rating={0} className="mt-3 h-6 w-6" />
        <p className="mt-3 text-slate">{emptyLine}</p>
      </div>
    );
  }
  return (
    <div className="rounded-xl bg-white p-6 text-basalt">
      <p className="flex flex-wrap items-end gap-x-3 gap-y-1">
        <span className="text-6xl leading-none" style={cormorant}>
          {average.toFixed(1)}
        </span>
        <span className="pb-1 text-slate">out of 5</span>
        {examples && <ExampleChip />}
      </p>
      <Stars rating={average} className="mt-3 h-6 w-6" />
      <p className="mt-2 font-semibold">
        {count} {examples ? (count === 1 ? "example review" : "example reviews") : count === 1 ? "review" : "reviews"}
      </p>
      <dl className="mt-4 flex flex-col gap-1.5 text-sm">
        {byStars.map((n, i) => (
          <div key={i} className="grid grid-cols-[4.5rem_1fr_2rem] items-center gap-2">
            <dt>{5 - i} stars</dt>
            <dd className="h-2 overflow-hidden rounded-full bg-tide" aria-hidden="true">
              <span className="block h-full rounded-full bg-terrace" style={{ width: `${(n / count) * 100}%` }} />
            </dd>
            <dd className="text-right tabular-nums">{n}</dd>
          </div>
        ))}
      </dl>
      {examples && <p className="mt-4 rounded-lg bg-tide p-3 text-sm">{EXAMPLE_NOTE}</p>}
    </div>
  );
}

function ReviewCard({ review: r, example }: { review: Review; example: boolean }) {
  return (
    // Order (owner, 9 Dec): picture and name, where they stayed, stars, then the words.
    <li className="flex h-full flex-col rounded-xl bg-white p-5 text-basalt">
      <div className="flex items-center gap-3">
        {r.photo && (
          // The reviewer's picture (7 Dec 2026). Example portraits are AI images and say so on the picture.
          <span className="relative shrink-0">
            <Image src={r.photo} alt={example ? `AI image standing in for ${r.name}` : r.name} width={48} height={48} className="size-12 rounded-full object-cover" />
            {example && (
              <span className="absolute -bottom-1 -right-1 rounded-full bg-basalt px-1.5 text-[10px] font-bold leading-4 text-shell" title="AI-generated image">
                AI
              </span>
            )}
          </span>
        )}
        <p className="min-w-0">
          <span className="block font-semibold">{r.name}</span>
          <span className="block text-sm text-slate">
            Stayed in the {cabinName(r.cabin)} at {siteName(r.site)}, {formatMonth(r.stayed)}
          </span>
        </p>
      </div>
      <p className="mt-4 flex items-center">
        <Stars rating={r.rating} />
        {example && <ExampleChip />}
      </p>
      <blockquote className="mt-3 text-lg">{r.text}</blockquote>
      {r.reply && (
        <div className="mt-4 border-l-2 border-lagoon pl-4 text-sm">
          <p className="label-caps text-lagoon">Reply from Sthenara</p>
          <p className="mt-1">{r.reply}</p>
        </div>
      )}
    </li>
  );
}

function Policy({ dark = false }: { dark?: boolean }) {
  return (
    <p className={`mt-4 text-sm ${dark ? "text-shell/80" : "text-slate"}`}>
      <span className={`label-caps mb-1 block ${dark ? "text-mango" : "text-terrace"}`}>How reviews work</span>
      <FactText fact={site.policies.reviews} />
    </p>
  );
}

/**
 * Reviews (4 Dec 2026) for a location page ({ site }) or a cabin type page ({ cabin }): the published reviews from
 * content/reviews.ts, or, until there are any, the labelled examples (open site and its cabins only), or "No reviews
 * yet". "Write a review" is offered only where a stay is possible: an open site, or a cabin that stands at one.
 * Full width since 9 Dec 2026 (owner: "same with this"), with the reviews two to a row on a large screen so each one
 * stays easy to read; the same for the home page reviews and the waiting notes of a planned area.
 */
export function Reviews({ scope, tone = "shell" }: { scope: ReviewScope; tone?: "shell" | "tide" }) {
  const { list, examples } = reviewsOrExamples(scope);

  const openSites = areas.filter((a) => a.status === "open");
  const forSite = "site" in scope;
  const sites = (
    forSite
      ? openSites.filter((a) => a.slug === scope.site)
      : openSites.filter((a) => cabinTypes.find((c) => c.slug === scope.cabin)?.sites.includes(a.slug))
  ).map((a) => ({ slug: a.slug, name: a.name }));
  const cabins = cabinTypes
    .filter((c) => (forSite ? c.sites.includes(scope.site) : c.slug === scope.cabin))
    .filter((c) => sites.some((s) => c.sites.includes(s.slug)))
    .map((c) => ({ slug: c.slug, name: c.name, sites: c.sites }));
  const canReview = sites.length > 0 && cabins.length > 0;

  const subject = forSite ? siteName(scope.site) : `the ${cabinName(scope.cabin)}`;
  const emptyLine = canReview
    ? `No one has reviewed ${subject} yet. After your stay, tell other guests how it was.`
    : forSite
      ? `${subject} is not open yet. Reviews appear here after the first stays.`
      : `${subject.charAt(0).toUpperCase()}${subject.slice(1)} is not at an open site yet. Reviews appear here after the first stays.`;

  const waiting = "site" in scope && !canReview && list.length === 0 ? waitingNotesFor(scope.site) : [];
  if (waiting.length > 0 && "site" in scope) return <WaitingNotes site={siteName(scope.site)} notes={waiting} tone={tone} />;

  return (
    <Section id="reviews" tone={tone} wide title="Reviews">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div data-reveal>
          <SummaryCard list={list} examples={examples} emptyLine={emptyLine} />
          <Policy />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          {list.length > 0 && (
            <ShowMoreList
              className="grid gap-4 xl:grid-cols-2"
              items={list.map((r) => (
                <ReviewCard key={r.id} review={r} example={examples} />
              ))}
            />
          )}
          {canReview && (
            <div data-reveal>
              <ReviewForm sites={sites} cabins={cabins} />
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

/**
 * Home page reviews (4 Dec 2026), on a dark band before "Before you go": the summary across every site and the newest
 * reviews (or the labelled examples until there are real ones) on a moving belt since 9 Dec, with links to read more
 * and write one.
 */
export function HomeReviews() {
  const { list, examples } = reviewsOrExamples("all");
  const first = areas.find((a) => a.status === "open");
  const href = first ? `/locations/${first.slug}#reviews` : "/locations";
  return (
    <Section
      id="reviews"
      tone="basalt"
      wide
      eyebrow="Reviews"
      title="Guest reviews"
      intro={
        <p>
          {examples
            ? "These are examples for now. Real guest reviews will replace them after the first stays."
            : "Every review comes from a guest who stayed, and we show the good and the bad."}
        </p>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div data-reveal>
          <SummaryCard list={list} examples={examples} emptyLine="After the first stays, guests' reviews appear here." />
          <Policy dark />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          {/* 9 Dec 2026 (owner): the twelve newest drift past on an endless belt that keeps moving under the mouse
              (ReviewRail); with fewer than three, they sit still in a grid. */}
          {list.length >= 3 && (
            <div data-reveal>
              <ReviewRail
                label="Guest reviews, moving sideways. Focus here and use the arrow keys to move them."
                cards={list.slice(0, 12).map((r) => (
                  <ReviewCard key={r.id} review={r} example={examples} />
                ))}
              />
            </div>
          )}
          {list.length > 0 && list.length < 3 && (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" data-reveal="stagger">
              {list.slice(0, 3).map((r) => (
                <ReviewCard key={r.id} review={r} example={examples} />
              ))}
            </ul>
          )}
          <p className="flex flex-wrap gap-x-6 gap-y-3" data-reveal>
            <Link
              href={href}
              className="inline-flex min-h-11 items-center rounded-lg border border-shell/70 px-5 font-semibold text-shell transition-colors hover:bg-shell hover:text-basalt"
            >
              Write a review
            </Link>
            {first && (
              <Link href={href} className="inline-flex min-h-11 items-center font-semibold text-mango underline-offset-4 hover:underline">
                Read the reviews &rarr;
              </Link>
            )}
          </p>
        </div>
      </div>
    </Section>
  );
}

/** Shown wherever example waiting notes stand in for real ones. Never hidden. */
export const WAITING_EXAMPLE_NOTE =
  "These are examples, to show how this space will look. They are not from real people, and their photos are AI images. A planned area has no reviews until the first guests stay.";

/**
 * A planned area's reviews block (owner, 7 Dec 2026): no one has stayed yet, so instead of reviews it shows notes from
 * people waiting for the area to open (content/waiting.ts, 25 per area), labelled as examples, with a way to ask about
 * the area now.
 */
function WaitingNotes({ site: name, notes, tone }: { site: string; notes: WaitingNote[]; tone: "shell" | "tide" }) {
  return (
    <Section id="reviews" tone={tone} wide title="Reviews">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div data-reveal>
          <div className="rounded-xl bg-white p-6 text-basalt">
            <p className="flex flex-wrap items-end gap-x-3 gap-y-1">
              <span className="text-6xl leading-none" style={cormorant}>
                {notes.length}
              </span>
              <span className="pb-1 text-slate">waiting</span>
              <ExampleChip />
            </p>
            <p className="mt-3 font-semibold">People waiting for {name} to open</p>
            <p className="mt-2 text-slate">{name} is not open yet, so there are no reviews. Reviews appear here after the first stays.</p>
            <p className="mt-4 rounded-lg bg-tide p-3 text-sm">{WAITING_EXAMPLE_NOTE}</p>
            <Link
              href="/book"
              className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-lagoon underline underline-offset-4"
            >
              Ask about this area <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
        <div className="min-w-0">
          <ShowMoreList
            className="grid gap-4 xl:grid-cols-2"
            items={notes.map((n) => (
              <li key={n.id} className="flex h-full flex-col rounded-xl bg-white p-5 text-basalt">
                <p className="flex items-center">
                  <span className="label-caps text-terrace">Waiting to open</span>
                  <ExampleChip />
                </p>
                <blockquote className="mt-3 text-lg">{n.text}</blockquote>
                <div className="mt-4 flex items-center gap-3">
                  {/* An AI portrait, marked as one (7 Dec 2026), as on the example reviews. */}
                  <span className="relative shrink-0">
                    <Image src={n.photo} alt={`AI image standing in for ${n.name}`} width={48} height={48} className="size-12 rounded-full object-cover" />
                    <span className="absolute -bottom-1 -right-1 rounded-full bg-basalt px-1.5 text-[10px] font-bold leading-4 text-shell" title="AI-generated image">
                      AI
                    </span>
                  </span>
                  <p className="text-sm">
                    <span className="font-semibold">{n.name}</span>
                    <span className="text-slate">
                      {" "}
                      &middot; {n.from}, {formatMonth(n.posted)}
                    </span>
                  </p>
                </div>
              </li>
            ))}
          />
        </div>
      </div>
    </Section>
  );
}
