import type { CabinType } from "@/content/cabins";

/**
 * A cabin type's statement under its hero (owner, 7 Dec 2026: "follow the font type and size" of the home page's
 * statement, components/home/Statement.tsx): three rows in capitals, one per line, in the logo's typeface (Cormorant
 * Garamond SemiBold, widely spaced like the STHENARA wordmark), then one short line in italics, all centred. Each row
 * stays on one line: the size scales with the screen so the longest row fits, as on the home page (Cormorant at
 * 0.08em tracking measures about 0.627em per character), capped at the home page's 4.75rem.
 */
export function CabinStatement({ cabin }: { cabin: CabinType }) {
  const { rows, line } = cabin.statement;
  const longest = Math.max(...rows.map((r) => r.length));
  const per = (longest * 0.627 + 0.7).toFixed(2);
  return (
    <section aria-labelledby={`${cabin.slug}-statement`} className="bg-shell text-basalt">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <h2
          id={`${cabin.slug}-statement`}
          className="text-center uppercase"
          // Set here, not as classes: the base h1-h3 rule in globals.css (serif, 1.15, balance) would override them.
          style={{
            fontFamily: "var(--font-cormorant), Georgia, serif",
            fontWeight: 600,
            letterSpacing: "0.08em",
            lineHeight: 1,
            textWrap: "nowrap",
            fontSize: `min(4.75rem, calc((100vw - 2rem) / ${per}))`,
          }}
          data-reveal="stagger"
        >
          {rows.map((row) => (
            <span key={row} className="block whitespace-nowrap">
              {row}
            </span>
          ))}
        </h2>
        <p
          className="mx-auto mt-6 max-w-3xl text-center text-xl italic leading-snug text-slate sm:text-2xl"
          style={{ fontFamily: "var(--font-cormorant), Georgia, serif", fontWeight: 500 }}
          data-reveal
          data-reveal-delay="short"
        >
          {line}
        </p>
      </div>
    </section>
  );
}
