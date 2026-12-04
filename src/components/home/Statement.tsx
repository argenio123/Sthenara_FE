/**
 * What Sthenara is, in BaseCamp's home-page layout (4 Dec 2026): a big centred headline in capitals, one line per
 * row, and one short centred line in italics. Set in the logo's typeface, Cormorant Garamond SemiBold, widely
 * spaced like the STHENARA wordmark (owner, 4 Dec). Placed right after the hero, before the cabin types ("The stay in short" was removed, owner, 4 Dec)
 * (owner, 4 Dec). Each row stays on one line: the size scales with the screen so the longest row
 * ("across the Philippines") fits, as BaseCamp sizes its headline.
 */
const ROWS = ["A new way to stay", "in cabins on wheels", "across the Philippines"];

export function Statement() {
  return (
    <section aria-labelledby="sthenara-statement" className="bg-shell text-basalt">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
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
    </section>
  );
}
