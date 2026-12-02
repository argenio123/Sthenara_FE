# Targets round (2 Dec 2026): shared brief for every agent

Goal: make every dimension in the "Sthenara Site Build" report reach its target, by doing the actions on its improvement card (`../soldoc/benchmark/build-improve.json`, key `d` = dimension index) and the verified audit fixes (`../soldoc/benchmark/build-audit.json`). The owner approved all of them on 2 Dec 2026.

## Rules (every agent)

- Repo: `c:\code\project_september_2026_to_present\Sthenara_code\Sthenara_FE` (Next.js 16.4.6, React 19, Tailwind 4, TypeScript). Read `AGENTS.md`; check `node_modules/next/dist/docs/` before using a Next API you have not used here.
- **Edit only the files your brief lists.** If you need a change elsewhere, say so in your report. Do not commit.
- Facts: every fact comes from `src/content/site.ts`. New sample facts were added on 2 Dec (nearby, food, pickup, directions, seasonDates, outdoorCooking, inventory, limitDetails, promo, rateTypes, minStay, children, smoking, quietHours, fires, packageList, leadTime, businessName, ownerStory, benefits, contact.replyTime). Do not edit `site.ts`; if a fact is missing, report it.
- Samples: an owner decision (2 Dec) lets unknown facts show realistic **sample** values, always with a visible "Sample" tag. Render single values with `<FactText fact={…} />` (`src/components/ui/ToConfirm.tsx`); for list/object facts use `shownValue(fact)` from `src/content/types.ts` and add `<SampleTag decision={fact.decision} />` once next to the list when `isSample(fact)`. **Never build a link (tel:, m.me, viber:, mailto:, map) from a sample.** Never invent a fact that is not in `site.ts`.
- **No fake reviews, testimonials, ratings, guest names or awards**, not even as samples. A section for reviews may exist with an honest empty state.
- Images: only the files in `public/images/concept/` (keys in `src/content/images.ts`), always captioned "Concept image: …" with neutral labels that never call the picture a Sthenara site. New drawings you make (SVG) must be labelled "Sample" or "Approximate".
- Copy: `../soldoc/brand/brand-brain/02-voice-rules.md` (plain, specific, warm second person, no superlatives, American spelling, Oxford comma, "₱5,000" format, "2 PM" times) and `04-the-sthenara-system.md` §6. Never use a name from `../soldoc/brand/brand-brain/brain.json` → `never_print` (the build fails).
- The only primary-colour button label is "Book" (the Book page's own submit buttons may say "Send inquiry", "Continue").
- Phone first: no horizontal scroll at 390 px; tap targets ≥ 44 px; one h1 per page.
- Done when `npm run check` and `npm run build` pass. If the build fails only because of another agent's in-progress file, say so. Report: files changed, what each card action/fix became, anything not done and why.
