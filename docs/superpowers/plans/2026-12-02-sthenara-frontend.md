# Sthenara Front End Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first Sthenara website (benchmark tiers 1 and 2) in `Sthenara_FE`, with every unknown fact shown as a visible "To confirm" slot, then re-rate it against the benchmark and update the brand brain.

**Architecture:** Next.js 16 App Router, static-friendly, no API. One typed content file (`src/content/site.ts`) holds every fact as known or pending. Shared components carry the brand-kit patterns; each page is assembled from them. The Book flow is a client-side enquiry form that hands off to Messenger, Viber or email.

**Tech Stack:** Next.js 16.4.6, React 19, TypeScript 5, Tailwind CSS 4, Vitest, ESLint 9, Node 24, npm.

**Spec:** `docs/superpowers/specs/2026-12-02-sthenara-frontend-design.md`

## Global Constraints

- Brand-brain sources (read before writing copy): `../soldoc/brand/brand-brain/04-the-sthenara-system.md` (read first), `01-brand-kit.md`, `02-voice-rules.md`, `03-brand-dna.md`, `05-postcard-cabins-design-reference.md`, `06-marriott-brands-layout-reference.md`. Benchmark: `../soldoc/benchmark/report-data.json`.
- Never invent a fact. Rates, sizes, amenities, places, drive times, guest counts, terms, contact details and reviews come from `src/content/site.ts` only; unknowns render through `<FactText>` / `<ToConfirm>`.
- Never print any name in `../soldoc/brand/brand-brain/brain.json` → `never_print` in `src/` or `public/`. `npm run check:never-print` enforces it.
- Never write these words in copy: eco-friendly, sustainable, off-grid, zero impact, carbon neutral, luxury, world-class, best, hidden gem, Instagrammable, once-in-a-lifetime, getaway, unplug, disconnect, official partner, dealer. Never say Sthenara sells cabins.
- The main button label is exactly `Book` everywhere.
- Every form field has a visible `<label>` above the box. Placeholders only show an example.
- Prices format as `₱5,000` (peso sign, comma thousands, no decimals) and are quoted per night for a stated number of guests.
- Colours and fonts only from the theme tokens in `src/app/globals.css`. Mango (`--color-mango`) only on Basalt backgrounds.
- Phone first. No horizontal scroll at 390 px. Tap targets at least 44 px.
- Do not edit files owned by another task. If you need a shared change, say so in your final report instead.
- Commit on branch `dev` only. Never push.

---

## File Structure

```
Sthenara_FE/
  package.json, tsconfig.json, next.config.ts, eslint.config.mjs, postcss.config.mjs, vitest.config.ts
  scripts/check-never-print.mjs            never-print guard (Task 1)
  src/app/globals.css                       theme tokens, base styles, .to-confirm (Task 1)
  src/app/layout.tsx                        fonts, Header, Footer (Task 1)
  src/app/page.tsx                          home (Task 2)
  src/app/the-cabin/page.tsx                (Task 3)
  src/app/locations/page.tsx                (Task 4)
  src/app/locations/[site]/page.tsx         (Task 4)
  src/app/book/page.tsx                     (Task 5)
  src/app/before-you-go/page.tsx            (Task 6)
  src/app/groups/page.tsx, src/app/about/page.tsx   (Task 7)
  src/content/types.ts                      Fact / Known / Pending (Task 1)
  src/content/site.ts                       every fact (Task 1)
  src/lib/format.ts, src/lib/enquiry.ts     pure helpers (Task 1)
  src/lib/*.test.ts                         Vitest tests (Task 1)
  src/components/ui/*.tsx                   shared components (Task 1)
  src/components/layout/*.tsx               Header, Footer, BottomBookBar (Task 1)
  src/components/<page>/*.tsx               page-only components (Tasks 2-7)
```

---

### Task 1: Foundation (lead, sequential)

**Files:**
- Create: everything under "Task 1" in the file structure.
- Test: `src/lib/format.test.ts`, `src/lib/enquiry.test.ts`, `src/content/site.test.ts`

**Interfaces:**
- Produces (exact):
  - `src/content/types.ts`: `type Known<T> = { value: T }`, `type Pending = { confirm: string; decision: number }`, `type Fact<T> = Known<T> | Pending`, `known<T>(value: T): Known<T>`, `pending(confirm: string, decision: number): Pending`, `isKnown<T>(f: Fact<T>): f is Known<T>`.
  - `src/content/site.ts`: `export const site` (shape below), `export type Location`, `export function getLocation(slug: string): Location | undefined`.
  - `src/lib/format.ts`: `formatPeso(n: number): string`, `formatNights(n: number): string`.
  - `src/lib/enquiry.ts`: `type Enquiry`, `nightsBetween(checkIn: string, checkOut: string): number`, `validateEnquiry(e: Partial<Enquiry>): EnquiryErrors`, `buildEnquiryMessage(e: Enquiry, siteName: string): string`, `handoffs(message: string): Handoff[]`.
  - Components: `Button`, `ToConfirm`, `FactText`, `Field`, `Section`, `PhotoSlot`, `MapSlot`, `LocationCard`, `StatLine`, `FactStrip`, `IncludedRow`, `SpecTable`, `Steps`, `Header`, `Footer`, `BottomBookBar` (props below).

- [ ] **Step 1: Scaffold Next.js into the existing repo**

Run in a temp folder, then move into `Sthenara_FE` (the repo already has `.git`, `README.md`, `docs/`):
```bash
npx --yes create-next-app@16.4.6 sthenara-tmp --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --no-agent-feedback --yes
```
Copy everything except `README.md` and `.git` into `Sthenara_FE`, then `npm install`. Read `node_modules/next/dist/docs/` for anything about App Router `params` and `next/font` before writing pages (Next 16 may differ from older versions).

- [ ] **Step 2: Add Vitest and scripts**

```bash
npm i -D vitest@3
```
`package.json` scripts:
```json
"dev": "next dev",
"build": "next build",
"start": "next start",
"lint": "eslint .",
"typecheck": "tsc --noEmit",
"test": "vitest run",
"check:never-print": "node scripts/check-never-print.mjs",
"check": "npm run typecheck && npm run lint && npm test && npm run check:never-print"
```
`vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import path from "node:path";
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: { include: ["src/**/*.test.ts"] },
});
```

- [ ] **Step 3: Write failing tests for format and enquiry**

`src/lib/format.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { formatNights, formatPeso } from "./format";

describe("formatPeso", () => {
  it("adds the peso sign and comma thousands", () => expect(formatPeso(5000)).toBe("₱5,000"));
  it("drops decimals", () => expect(formatPeso(12000.4)).toBe("₱12,000"));
});
describe("formatNights", () => {
  it("singular", () => expect(formatNights(1)).toBe("1 night"));
  it("plural", () => expect(formatNights(3)).toBe("3 nights"));
});
```
`src/lib/enquiry.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { buildEnquiryMessage, handoffs, nightsBetween, validateEnquiry } from "./enquiry";

const ok = { site: "first-site", checkIn: "2027-01-08", checkOut: "2027-01-10", guests: 2, name: "Ana", contact: "0917 000 0000" };

describe("nightsBetween", () => {
  it("counts nights", () => expect(nightsBetween("2027-01-08", "2027-01-10")).toBe(2));
  it("is 0 when check-out is not after check-in", () => expect(nightsBetween("2027-01-10", "2027-01-10")).toBe(0));
});
describe("validateEnquiry", () => {
  it("accepts a complete enquiry", () => expect(validateEnquiry(ok)).toEqual({}));
  it("asks for check-out after check-in", () =>
    expect(validateEnquiry({ ...ok, checkOut: "2027-01-07" }).checkOut).toBe("Pick a check-out date after check-in."));
  it("asks for a name", () => expect(validateEnquiry({ ...ok, name: " " }).name).toBe("Tell us your name."));
  it("asks for at least one guest", () => expect(validateEnquiry({ ...ok, guests: 0 }).guests).toBe("Add at least 1 guest."));
});
describe("buildEnquiryMessage", () => {
  it("lists the stay in plain lines", () => {
    const m = buildEnquiryMessage(ok, "First site");
    expect(m).toContain("Site: First site");
    expect(m).toContain("Dates: 2027-01-08 to 2027-01-10 (2 nights)");
    expect(m).toContain("Guests: 2");
    expect(m).toContain("Name: Ana");
  });
});
describe("handoffs", () => {
  it("returns three channels, disabled while contact details are pending", () => {
    const h = handoffs("hello");
    expect(h.map((x) => x.channel)).toEqual(["messenger", "viber", "email"]);
    expect(h.every((x) => x.href === null && x.pendingDecision === 6)).toBe(true);
  });
});
```
Run: `npm test` — Expected: FAIL (modules not found).

- [ ] **Step 4: Implement types, format and enquiry**

`src/content/types.ts`:
```ts
export type Known<T> = { value: T };
export type Pending = { confirm: string; decision: number };
export type Fact<T> = Known<T> | Pending;
export const known = <T,>(value: T): Known<T> => ({ value });
export const pending = (confirm: string, decision: number): Pending => ({ confirm, decision });
export function isKnown<T>(f: Fact<T>): f is Known<T> {
  return "value" in f;
}
```
`src/lib/format.ts`:
```ts
export function formatPeso(n: number): string {
  return "₱" + Math.round(n).toLocaleString("en-US");
}
export function formatNights(n: number): string {
  return `${n} ${n === 1 ? "night" : "nights"}`;
}
```
`src/lib/enquiry.ts`:
```ts
import { site } from "@/content/site";
import { isKnown } from "@/content/types";
import { formatNights } from "./format";

export type Enquiry = { site: string; checkIn: string; checkOut: string; guests: number; name: string; contact: string; message?: string };
export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;
export type Handoff = { channel: "messenger" | "viber" | "email"; label: string; href: string | null; pendingDecision: number | null };

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = Date.parse(checkIn), b = Date.parse(checkOut);
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return 0;
  return Math.round((b - a) / 86_400_000);
}

export function validateEnquiry(e: Partial<Enquiry>): EnquiryErrors {
  const err: EnquiryErrors = {};
  if (!e.site) err.site = "Pick a site.";
  if (!e.checkIn) err.checkIn = "Pick a check-in date.";
  if (!e.checkOut) err.checkOut = "Pick a check-out date.";
  else if (e.checkIn && nightsBetween(e.checkIn, e.checkOut) === 0) err.checkOut = "Pick a check-out date after check-in.";
  if (!e.guests || e.guests < 1) err.guests = "Add at least 1 guest.";
  if (!e.name || !e.name.trim()) err.name = "Tell us your name.";
  if (!e.contact || !e.contact.trim()) err.contact = "Add a mobile number or email so we can reply.";
  return err;
}

export function buildEnquiryMessage(e: Enquiry, siteName: string): string {
  const lines = [
    "Hi Sthenara, I'd like to ask about a stay.",
    `Site: ${siteName}`,
    `Dates: ${e.checkIn} to ${e.checkOut} (${formatNights(nightsBetween(e.checkIn, e.checkOut))})`,
    `Guests: ${e.guests}`,
    `Name: ${e.name.trim()}`,
    `Contact: ${e.contact.trim()}`,
  ];
  if (e.message?.trim()) lines.push(`Message: ${e.message.trim()}`);
  return lines.join("\n");
}

export function handoffs(message: string): Handoff[] {
  const c = site.contact;
  const text = encodeURIComponent(message);
  return [
    { channel: "messenger", label: "Send on Messenger",
      href: isKnown(c.messengerPage) ? `https://m.me/${c.messengerPage.value}` : null,
      pendingDecision: isKnown(c.messengerPage) ? null : c.messengerPage.decision },
    { channel: "viber", label: "Send on Viber",
      href: isKnown(c.viberNumber) ? `viber://chat?number=${encodeURIComponent(c.viberNumber.value)}&draft=${text}` : null,
      pendingDecision: isKnown(c.viberNumber) ? null : c.viberNumber.decision },
    { channel: "email", label: "Send by email",
      href: isKnown(c.email) ? `mailto:${c.email.value}?subject=${encodeURIComponent("Stay enquiry")}&body=${text}` : null,
      pendingDecision: isKnown(c.email) ? null : c.email.decision },
  ];
}
```
(Messenger cannot prefill text reliably; the Book page also offers "Copy message".)

- [ ] **Step 5: Write `src/content/site.ts` and its test**

Decision numbers match the benchmark report and the brain README open items 1-10; 11 is the brand-name meaning (README item 11).
```ts
import { known, pending, type Fact } from "./types";

export type Location = {
  slug: string;
  name: Fact<string>;
  area: Fact<string>;            // province / area label
  driveFromManila: Fact<string>; // e.g. "3 hrs from Manila"
  cabins: Fact<number>;
  weather: Fact<string>;
  sentence: Fact<string>;
  lastMile: Fact<string>;
  parking: Fact<string>;
  publicTransport: Fact<string>;
  mapArea: Fact<string>;         // approximate area description
};

export const site = {
  brand: { name: "Sthenara", nameMeaning: pending("what the name Sthenara means", 11) },
  contact: {
    phone: pending("phone number", 6) as Fact<string>,
    messengerPage: pending("Messenger page", 6) as Fact<string>,
    viberNumber: pending("Viber number", 6) as Fact<string>,
    email: pending("email address", 6) as Fact<string>,
  },
  guest: { main: pending("main guest", 1) as Fact<string> },
  cabin: {
    name: known("The Sthenara cabin") as Fact<string>,
    sleeps: pending("how many guests the cabin sleeps", 4) as Fact<string>,
    areaSqm: pending("floor area in sqm", 4) as Fact<number>,
    beds: pending("bed sizes", 4) as Fact<string>,
    bathroom: pending("bathroom", 4) as Fact<string>,
    kitchen: pending("kitchen", 4) as Fact<string>,
    cooling: pending("aircon or fan", 4) as Fact<string>,
    power: pending("power", 4) as Fact<string>,
    water: pending("water", 4) as Fact<string>,
    signal: pending("Wi-Fi and phone signal", 4) as Fact<string>,
    limits: pending("what the cabin does not have", 4) as Fact<string>,
    towable: known("The cabin sits on wheels and can be towed to a new site.") as Fact<string>,
  },
  rates: {
    nightlyFor2: pending("nightly rate for 2 guests", 5) as Fact<number>,
    extraGuest: pending("extra-guest fee per night", 5) as Fact<number>,
    weekend: pending("weekend and holiday rate", 5) as Fact<number>,
    breakfast: pending("whether breakfast is included", 5) as Fact<string>,
  },
  policies: {
    checkIn: pending("check-in time", 7) as Fact<string>,
    checkOut: pending("check-out time", 7) as Fact<string>,
    deposit: pending("deposit amount and how to pay", 7) as Fact<string>,
    cancellation: pending("cancellation and rebooking window", 7) as Fact<string>,
    weather: pending("bad-weather rebooking rule", 7) as Fact<string>,
    pets: pending("pet rule", 7) as Fact<string>,
    payment: pending("payment methods (GCash, bank transfer)", 6) as Fact<string>,
    exactLocation: pending("whether the exact location is shown before booking", 8) as Fact<string>,
    moves: pending("how often cabins move and how guests are told", 9) as Fact<string>,
  },
  groups: {
    maxGuests: pending("most guests per site", 4) as Fact<number>,
    buyout: pending("whole-site booking rules", 7) as Fact<string>,
  },
  locations: [
    {
      slug: "first-site",
      name: pending("name of the first site", 2),
      area: pending("province or area", 2),
      driveFromManila: pending("drive time from Manila", 2),
      cabins: pending("number of cabins", 2),
      weather: pending("typical weather", 2),
      sentence: pending("one line about the site", 2),
      lastMile: pending("last-mile road condition", 2),
      parking: pending("walk from parking", 2),
      publicTransport: pending("nearest public transport drop-off", 2),
      mapArea: pending("approximate area shown on the map", 8),
    },
  ] as Location[],
} as const;

export function getLocation(slug: string): Location | undefined {
  return site.locations.find((l) => l.slug === slug);
}
```
`src/content/site.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { getLocation, site } from "./site";

describe("site content", () => {
  it("finds the placeholder location", () => expect(getLocation("first-site")?.slug).toBe("first-site"));
  it("returns undefined for an unknown slug", () => expect(getLocation("nope")).toBeUndefined());
  it("never states a rate that the owner has not set", () => expect("value" in site.rates.nightlyFor2).toBe(false));
});
```
Run: `npm test` — Expected: PASS (all).

- [ ] **Step 6: Theme tokens and base styles** — `src/app/globals.css`:
```css
@import "tailwindcss";

@theme {
  --color-basalt: #1c2b30;
  --color-lagoon: #0f5c63;
  --color-lagoon-deep: #0a464c;
  --color-mango: #f0a93b;
  --color-shell: #f7f6f2;
  --color-tide: #dcebe8;
  --color-terrace: #4f6b2e;
  --color-slate: #56636a;
  --font-serif: var(--font-newsreader), Georgia, serif;
  --font-sans: var(--font-figtree), system-ui, sans-serif;
}

html { background: var(--color-shell); color: var(--color-basalt); }
body { font-family: var(--font-sans); }
h1, h2, h3 { font-family: var(--font-serif); }
:focus-visible { outline: 3px solid var(--color-lagoon); outline-offset: 2px; }
.to-confirm {
  display: inline-flex; align-items: center; gap: .35em;
  border: 1.5px dashed var(--color-slate); border-radius: 6px;
  padding: .05em .45em; font-size: .85em; color: var(--color-slate); background: #fff;
}
```

- [ ] **Step 7: Shared components** (`src/components/ui/`). Props, exactly:
  - `Button({ href, children, variant = "primary" | "secondary", className? })` — primary: `bg-lagoon text-white hover:bg-lagoon-deep`, min-h-11, rounded-md, px-5, font-semibold. Renders `next/link`.
  - `ToConfirm({ item }: { item: Pending })` — returns `null` when `process.env.NEXT_PUBLIC_HIDE_PENDING === "1"`; else `<span className="to-confirm" data-decision={item.decision}>To confirm: {item.confirm} <span className="sr-only">(owner decision {item.decision})</span><span aria-hidden>· #{item.decision}</span></span>`.
  - `FactText<T>({ fact, format }: { fact: Fact<T>; format?: (v: T) => ReactNode })` — known → formatted value; pending → `<ToConfirm item={fact} />`.
  - `Field({ id, label, hint?, error?, children })` — `<label htmlFor={id}>` above, the control, then `hint` (slate) and `error` (`role="alert"`, text-red-800) below; wires `aria-describedby`.
  - `Section({ id?, eyebrow?, title, intro?, tone = "shell" | "tide" | "basalt", children })` — max-w-6xl, px-4 sm:px-6, py-14.
  - `PhotoSlot({ label, ratio = "16/9" })` — a Tide box with the given aspect ratio and the text "Photo to come: {label}". No `<img>`.
  - `MapSlot({ area }: { area: Fact<string> })` — a bordered box: "Approximate area" + `<FactText fact={area} />` + "The exact spot is sent after you book." (wording PROPOSED in 02-voice-rules).
  - `StatLine({ cabins, from, sleeps })` (Facts) — "N cabins | From ₱X | Sleeps …" with `FactText` in each slot.
  - `LocationCard({ location }: { location: Location })` — order: area label (Terrace, small caps) → name (serif) → drive time → `StatLine` → sentence → `Button href={"/locations/"+slug}` "See the site".
  - `FactStrip({ items }: { items: { label: string; fact: Fact<string | number> }[] })` — one band, 2 cols on phone, 4 on desktop.
  - `IncludedRow({ items }: { items: { label: string; fact: Fact<string> }[] })` — icon-less row of short labels (no icon set dependency).
  - `SpecTable({ rows }: { rows: { label: string; fact: Fact<string | number>; format?: (v: never) => string }[] })` — two-column `<table>` with `<th scope="row">`.
  - `Steps({ steps }: { steps: { title: string; text: ReactNode }[] })` — ordered list, numbered.

- [ ] **Step 8: Layout** (`src/components/layout/`, `src/app/layout.tsx`):
  - Fonts: `Newsreader` and `Figtree` from `next/font/google`, variables `--font-newsreader`, `--font-figtree`.
  - `Header` (sticky top-0, Shell bg, bottom border): desktop (≥ md) logo wordmark "Sthenara" (serif) left; nav `The cabin` `/the-cabin`, `Locations` `/locations`, `Before you go` `/before-you-go`, `Groups` `/groups`, `About` `/about`; `Book` button right. Phone (< md): four equal cells `[Menu] [Call] [Sthenara] [Book]`; Menu toggles a `<details>`-based panel (no client JS needed) listing the nav; Call is a link to `tel:` when `site.contact.phone` is known, otherwise a disabled cell with `aria-disabled` and title "Phone to confirm (decision 6)".
  - `Footer`: contact (each contact Fact via `FactText`), links to policies (`/before-you-go`), groups, about; line "Sthenara offers stays in cabins in the Philippines."
  - `BottomBookBar({ siteName, slug })`: phone-only fixed bottom bar with site name and `Book` linking to `/book?site=<slug>`; pages that use it add bottom padding.
  - `metadata`: title template `%s · Sthenara`, default "Sthenara: cabin stays in the Philippines", description from 04 §1 wording.

- [ ] **Step 9: Never-print guard** — `scripts/check-never-print.mjs`:
```js
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
const brain = JSON.parse(readFileSync(new URL("../../soldoc/brand/brand-brain/brain.json", import.meta.url), "utf8"));
const names = brain.never_print;
const roots = ["src", "public"];
const exts = new Set([".ts", ".tsx", ".js", ".mjs", ".css", ".md", ".json", ".svg", ".txt", ".html"]);
const hits = [];
function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (exts.has(extname(p))) scan(p);
  }
}
function scan(p) {
  const lines = readFileSync(p, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const n of names) {
      const esc = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`\\b${esc}\\b`, n === n.toUpperCase() ? "" : "i");
      if (re.test(line)) hits.push(`${p}:${i + 1}: ${n}`);
    }
  });
}
for (const r of roots) { try { walk(r); } catch {} }
if (hits.length) { console.error("Never-print names found:\n" + hits.join("\n")); process.exit(1); }
console.log(`never-print: clean (${names.length} names checked)`);
```
Exclude `*.test.ts` only if a test needs a name (none should).

- [ ] **Step 10: Placeholder home and verify**

`src/app/page.tsx`: a minimal page with `<h1>Sthenara</h1>` so the build passes (Task 2 replaces it).
Run: `npm run check && npm run build` — Expected: all pass.

- [ ] **Step 11: Commit**
```bash
git add -A && git commit -m "feat: scaffold Sthenara front end with content model, theme and shared components"
```

---

Tasks 2-7 run **in parallel** after Task 1. Each agent: read the Global Constraints, the spec, `src/content/site.ts`, `src/components/ui/*`, the brand-brain files listed, and the matching improvement card and page entry in `../soldoc/benchmark/report-data.json` (`improve`, `pages.items`). Write only the files listed. Write copy from `02-voice-rules.md` (PROPOSED); facts only from `site`. Finish with `npm run typecheck && npm run lint && npm run check:never-print` passing for your files, then report: files created, any shared change you need, copy lines you wrote. **Do not commit**; the lead commits after integration.

### Task 2: Home (`/`)

**Files:** Modify `src/app/page.tsx`; Create `src/components/home/*`.
**Interfaces:** Consumes `site`, `Section`, `PhotoSlot`, `Button`, `FactText`, `Steps`, `LocationCard`, `formatPeso`.
- [ ] First screen: `PhotoSlot label="the Sthenara cabin on its site, first light"`, `<h1>` naming the stay (PROPOSED line from 02), one line with `FactText fact={site.locations[0].driveFromManila}`, one `Button href="/book"` "Book". Nothing else above the fold.
- [ ] Row of three: Where (area + drive time), What (cabin, sleeps), From (rate via `FactText format={formatPeso}` + "per night for 2").
- [ ] "How a stay works" `Steps` (3): pick dates and send an enquiry; get the details before you go; arrive and stay. Each step names its pending facts through `FactText` (decisions 6, 7, 8).
- [ ] "The cabin" teaser linking `/the-cabin`; one `LocationCard` for `site.locations[0]`; link to `/before-you-go`.
- [ ] `export const metadata` with title "Cabin stays in the Philippines".

### Task 3: The cabin (`/the-cabin`)

**Files:** Create `src/app/the-cabin/page.tsx`, `src/components/cabin/*`.
- [ ] Headline facts in one line: sleeps · sqm · beds (all `FactText`), then `Button href="/book"` "Book".
- [ ] Labelled photo slots: bed, bathroom, kitchen, outside (`PhotoSlot` x4, 4/5 ratio on phone).
- [ ] "What's included" `IncludedRow` (sleeps, bathroom, kitchen, cooling).
- [ ] Full `SpecTable`: bed, bathroom, kitchen, cooling, power, water, Wi-Fi and signal, floor area.
- [ ] "What it does not have" block from `site.cabin.limits` (honest limits, Under Canvas pattern).
- [ ] Rate card: nightly for 2, extra guest, weekend, breakfast — `FactText` + `formatPeso`.
- [ ] "It moves" note from `site.cabin.towable` + `site.policies.moves`.
- [ ] Floor plan: `PhotoSlot label="floor plan"`.

### Task 4: Locations (`/locations`, `/locations/[site]`)

**Files:** Create `src/app/locations/page.tsx`, `src/app/locations/[site]/page.tsx`, `src/components/locations/*`.
- [ ] Index: intro; filter chips by departure city with only "From Manila" active (others not shown until there are sites); grid of `LocationCard` for every `site.locations`; `MapSlot` for the overview.
- [ ] Detail: `generateStaticParams` from `site.locations`; `notFound()` for unknown slugs (check how Next 16 passes `params` in `node_modules/next/dist/docs/`).
- [ ] Detail layout: area label → name `<h1>` → `FactStrip` (area, cabins, drive from Manila, weather) → `PhotoSlot` → sentence → `MapSlot` → "Getting there" (`SpecTable`: by car, last mile, parking, public transport) → "This cabin can move" note (`site.policies.moves`) → link to `/the-cabin` → `BottomBookBar` on phone and a desktop sticky bar: name, "View map" (anchor to `#map`), Call (`FactText` phone), `Book` → `/book?site=<slug>`.

### Task 5: Book (`/book`)

**Files:** Create `src/app/book/page.tsx` (server, reads `searchParams.site`), `src/components/book/EnquiryForm.tsx` (`"use client"`).
**Interfaces:** Consumes `validateEnquiry`, `nightsBetween`, `buildEnquiryMessage`, `handoffs`, `Field`, `FactText`, `formatNights`.
- [ ] Step 1 form fields, each in `Field` with labels exactly: `LOCATION` (select of `site.locations`, label text from `FactText` of name; pre-select `?site=`), `CHECK-IN`, `CHECK-OUT` (date inputs; the label reads `DATES (N NIGHTS)` once both are valid), `GUESTS` (number, min 1), `YOUR NAME`, `MOBILE OR EMAIL`, `MESSAGE (OPTIONAL)`. Labels styled small caps.
- [ ] On submit: `validateEnquiry`; show errors next to fields, focus the first invalid field.
- [ ] Step 2 summary: the details, nights, plus pending price items (`site.rates.nightlyFor2`, `site.policies.deposit`) as `FactText`. "Edit" returns to the form with values kept.
- [ ] Step 3 hand-off: three buttons from `handoffs(message)`; when `href` is null render a disabled button with text "Not set up yet" and "(decision 6)"; always show "Copy message" (clipboard) and the message in a read-only `<textarea>` with a label.
- [ ] Beside the form: short terms box (deposit, rebooking, weather) from `site.policies` via `FactText`.

### Task 6: Before you go (`/before-you-go`)

**Files:** Create `src/app/before-you-go/page.tsx`, `src/components/before/*`.
- [ ] Policies `SpecTable`: check-in, check-out, deposit, payment, cancellation and rebooking, bad weather, pets, extra guests (`site.rates.extraGuest` with `formatPeso`).
- [ ] "Arriving" `Steps` (3): before you leave you get the address and directions (`site.policies.exactLocation`); on the road (`site.locations[0].lastMile`); at the cabin (`site.policies.checkIn`).
- [ ] Packing list (PROPOSED from 05/market.md, Philippines): insect repellent, rain jacket in the wet season, power bank, slippers, flashlight; mark the list "Suggested" and add a pending line for site-specific items.
- [ ] FAQ (`<details>`): Is there aircon? Is there Wi-Fi or signal? Can I bring my dog? What if it rains? Can the cabin move? — each answer `FactText` only, no invented answers.

### Task 7: Groups and About (`/groups`, `/about`)

**Files:** Create `src/app/groups/page.tsx`, `src/app/about/page.tsx`, `src/components/groups/*`.
- [ ] Groups: who it is for (barkada, families, small teams — PROPOSED); facts: most guests per site, cabins per site, buyout rules (`FactText`); a short form (dates, headcount, name, contact) reusing `Field` and `handoffs` + `buildEnquiryMessage` with message prefix "Group enquiry".
- [ ] About: who runs Sthenara (pending, decision 11 — use `pending("who runs Sthenara", 11)` locally); why towable cabins (from 04 §3, PROPOSED wording, no engineering claims); what Sthenara does itself (chooses sites, places cabins, looks after guests) and that the cabin comes from "a specialist cabin maker we work with" (04 §3); the name meaning (`site.brand.nameMeaning`).

---

### Task 8: Integration (lead)

- [ ] Run `npm run check && npm run build`; fix any errors.
- [ ] Screenshot every route at 1440 and 390 wide (headless Chrome via a 390 px iframe wrapper, as headless Chrome has a minimum window width); check: one `Book` label, labels above fields, no horizontal scroll, To-confirm chips visible and readable.
- [ ] Commit: `git add -A && git commit -m "feat: add tier 1 and 2 pages"`.

### Tasks 9-12: Reviews (parallel)

- **Task 9 Copy review:** every visible string vs `02-voice-rules.md` and `04` §6; banned words; never-print; invented facts. Return exact edits (file, old, new, why).
- **Task 10 Accessibility and mobile:** labels, headings order, focus, contrast (tokens only), tap targets, 390 px layout, `aria` on disabled hand-offs. Return exact edits.
- **Task 11 Benchmark re-rate:** score the code (not deployed) on the 16 dimensions with the same anchors as `../soldoc/benchmark/research/_brief.md`; list each moved dimension with old score, new score and one-line reason; next three moves. Return JSON for `summary.rerate` and the new code scores.
- **Task 12 Brand-brain update:** add `Sthenara_FE/src` to the source register as written copy (PROPOSED, not live), quote 6-10 lines from the site as candidate gold-standard lines in 02 §7 (marked PROPOSED), add a dated changelog line, run `brain_audit.py`. Edit only the brain files.

### Task 13: Finish (lead)

- [ ] Apply review edits; `npm run check && npm run build`; re-screenshot changed pages.
- [ ] Update `../soldoc/benchmark/make_report_data.py` with a dated "Re-rated" box (code score vs live score 16), rebuild with `build.sh`, republish the artifact to the same URL.
- [ ] Rebuild the brain PDF; run the brain audit.
- [ ] Commit in `Sthenara_FE` (dev) and report what is not committed in `soldoc`.
