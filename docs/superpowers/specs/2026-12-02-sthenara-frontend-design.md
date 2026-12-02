# Sthenara front end: design

Date: 2026-12-02. Approved by the owner in chat on 2026-12-02 ("yes, proceed").

## Goal

Build the first Sthenara website in `Sthenara_FE` from the brand brain (`../soldoc/brand/brand-brain/`) and the benchmark report (`../soldoc/benchmark/report-data.json`, published at https://claude.ai/artifact/N514bcDKzk3ddWpTHpRcDf). Then re-rate the code against the benchmark and update the brand brain.

Sthenara rents stays in towable cabins (on wheels, bought from a supplier) in the Philippines. Most facts are undecided: rates, region, drive time, cabin spec, booking method, terms. The site must never invent them.

## Owner decisions (2026-12-02)

| Topic | Decision |
|---|---|
| Stack | Next.js 16 App Router + React 19 + Tailwind 4 + TypeScript (same as the owner's other sites) |
| Unknown facts | ~~Visible "To confirm" slots~~ superseded later on 2 Dec: realistic **sample values, each tagged "Sample"**, all from `src/content/site.ts` (drawn from the Philippine market research). Samples are never treated as known: no links, calls or hand-offs are built from them |
| Sample marks | Owner, later on 2 Dec: hide the "Sample" chips and sample notes on every page (`NEXT_PUBLIC_SHOW_SAMPLE_TAGS=1` shows them again). Samples stay non-linkable in code, robots.txt keeps the site out of search engines, and every sample must be replaced before launch |
| Images | Concept images generated in Canva from the brand-kit briefs (not Higgsfield), saved in `public/images/concept/`, each captioned "Concept image"; a hand-drawn sample floor plan matching the sample spec |
| Book flow | Enquiry form → summary → hand-off to Messenger / Viber / email |
| Scope | Benchmark tiers 1 and 2 |
| Git | Commit on `dev`; no push unless asked |

## Architecture

- Static-friendly Next.js site; no server or API. `Sthenara_BE` is untouched.
- `src/content/site.ts` is the single source of every fact. A value is either known (`{ value }`) or unknown (`{ confirm: "<what>", decision: <n> }`), where `n` is the decision number in the benchmark report and the README's open items.
- `<ToConfirm>` renders an unknown as a dashed chip: "To confirm: nightly rate (decision 5)". `NEXT_PUBLIC_HIDE_PENDING=1` hides chips and the blocks that only hold them (for screenshots shared outside the team).
- Copy comes from `02-voice-rules.md` (PROPOSED). Never-print names (`brain.json` → `never_print`) never appear in `src/` or `public/`.

## Design system (from `01-brand-kit.md`, PROPOSED)

- Colours: Basalt `#1C2B30` (text), Lagoon `#0F5C63` (Book button, links), Lagoon Deep `#0A464C` (hover), Mango `#F0A93B` (accent on dark only), Shell `#F7F6F2` (background), Tide `#DCEBE8` (bands), Terrace `#4F6B2E` (location labels), Slate `#56636A` (muted text). Defined as Tailwind 4 `@theme` tokens.
- Fonts: Newsreader (headings), Figtree (body) via `next/font/google`.
- Header: one label, "Book", everywhere. Desktop sticky header. Phone: four-cell sticky header [Menu] [Call] [Logo] [Book].
- Location pages: sticky bar (site name, View map, Call, Book); on phones a full-width bottom bar.
- Shared components: `Button`, `ToConfirm`, `Field` (label above the box, error text below), `LocationCard` (area label → name → drive time → sentence → action, with a stat line "N cabins | From ₱X | Sleeps 2–4"), `FactStrip`, `IncludedRow`, `SpecTable`, `Section`, `Header`, `Footer`, `BottomBookBar`.

## Pages

| Tier | Route | Holds | Copies |
|---|---|---|---|
| 1 | `/` | Cabin photo slot, headline, one line, Book; where / what / from-price row; how a stay works in 3 steps | Unyoked home; Postcard brand page |
| 1 | `/the-cabin` | Guests, sqm, bed sizes in one line; labelled photo slots; full spec; honest limits; rate card | Huttopia cabin page; Unplugged about-the-cabins |
| 1 | `/locations/[site]` | Fact strip; approximate-area map slot; getting there and last mile; "a cabin may move" note; sticky bar | CABN location; Unplugged cabin page; Huttopia itinerary |
| 1 | `/book` | Enquiry form; summary; hand-off | Ritz-Carlton booking panel; Unplugged results |
| 1 | `/before-you-go` | Check-in/out, deposit, cancellation, weather rebooking, pets, extra guests; arrival in 3 steps; packing list; honest-limits FAQ | Postcard FAQ; Trailborn FAQ; Under Canvas FAQ |
| 2 | `/locations` | Cards by departure city; map slot | Unyoked "Escape From"; Postcard locations |
| 2 | `/groups` | Headcount packages; buyout rules; short enquiry form | Under Canvas events; Di Bella packages |
| 2 | `/about` | Who runs it; why towable cabins; name meaning slot | Unyoked; St. Regis history |

One placeholder location (`/locations/first-site`) stands in until the owner names the first site (decision 2).

## Book flow

1. Form: Location (pre-selected from `?site=`), Dates (check-in, check-out; label shows night count), Guests, Name, Mobile or email, Message (optional). Labels above every field; errors in plain words next to the field; check-out must be after check-in.
2. Summary: the details plus the To-confirm items that affect price (rate, deposit).
3. Hand-off: "Send on Messenger", "Send on Viber", "Send by email", each with a prefilled message. While the contact details are unknown, each button is disabled and shows "Not set up yet (decision 6)".

The message builder is a pure function with unit tests.

## Checks

- `npm run typecheck`, `npm run lint`, `npm run build`.
- `npm test` (Vitest): content helpers, enquiry message builder, date validation.
- `npm run check:never-print`: fails if any name in `../soldoc/brand/brand-brain/brain.json` → `never_print` appears in `src/` or `public/` (case-insensitive, whole-word).
- Screenshots of every page at 1440 and 390 wide (headless Chrome) before reporting done.

## Agent plan

1. Lead: scaffold, tokens, content file, shared components, layout, check scripts.
2. Six page agents in parallel: home; the cabin; locations index + location page; book; before you go; groups + about.
3. Four review agents in parallel: copy vs voice rules and never-print; accessibility and mobile; benchmark re-rate (code score; live stays 16 until deployed); brand-brain update (add `Sthenara_FE` as written copy, audit).
4. Lead: apply fixes, build, screenshots, republish the report with a dated "Re-rated" box, rebuild the brain PDF.

## Out of scope

Tier 3 pages (Host a cabin, Gift a stay), a real booking engine, payments, the back end, deployment, real photos and logo files.
