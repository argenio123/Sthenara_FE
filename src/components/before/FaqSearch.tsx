"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A search box over the questions (7 Dec 2026). The leading sites' FAQs are long lists you scroll or a help centre
 * you leave the page for; here you type a word ("dog", "typhoon", "deposit") and only the matching questions stay,
 * opened, with their topic headings. The questions are rendered on the server inside `children`; this only shows,
 * hides and opens them, so without JavaScript every question is still there.
 */
export function FaqSearch({ topics, children }: { topics: { id: string; label: string }[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [count, setCount] = useState<number | null>(null);
  const [allOpen, setAllOpen] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = query.trim().toLowerCase();
    const items = [...el.querySelectorAll<HTMLDetailsElement>("[data-faq-item]")];
    let shown = 0;
    for (const d of items) {
      const hit = !q || (d.textContent ?? "").toLowerCase().includes(q);
      d.hidden = !hit;
      if (hit) shown++;
      if (q.length >= 3) {
        if (hit && !d.open) {
          d.open = true;
          d.dataset.searchOpened = "1";
        }
      } else if (d.dataset.searchOpened) {
        d.open = false;
        delete d.dataset.searchOpened;
      }
    }
    for (const g of el.querySelectorAll<HTMLElement>("[data-faq-group]")) {
      g.hidden = !g.querySelector("[data-faq-item]:not([hidden])");
    }
    setCount(q ? shown : null);
  }, [query]);

  const toggleAll = () => {
    const next = !allOpen;
    root.current?.querySelectorAll<HTMLDetailsElement>("[data-faq-item]:not([hidden])").forEach((d) => (d.open = next));
    setAllOpen(next);
  };

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-lg bg-tide p-4 sm:flex-row sm:items-end sm:p-5">
        <label className="flex flex-1 flex-col gap-1">
          <span className="label-caps text-terrace">Search the questions</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try dog, typhoon or deposit"
            className="min-h-12 rounded-md border border-slate/40 bg-white px-4 text-base"
          />
        </label>
        <button
          type="button"
          onClick={toggleAll}
          aria-pressed={allOpen}
          className="min-h-12 rounded-md border border-basalt px-4 font-semibold hover:bg-white"
        >
          {allOpen ? "Close all" : "Open all"}
        </button>
      </div>
      <nav aria-label="Question topics" className="mt-4 flex flex-wrap gap-2">
        {topics.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className="flex min-h-10 items-center rounded-full border border-slate/40 bg-white px-3 text-sm font-semibold hover:border-lagoon"
          >
            {t.label}
          </a>
        ))}
      </nav>
      <p aria-live="polite" className="mt-4 min-h-6 text-sm text-slate">
        {count === null ? "" : count === 0 ? "No question matches that. Try another word, or ask us when you book." : `${count} ${count === 1 ? "question matches" : "questions match"}.`}
      </p>
      <div ref={root} className="mt-2">
        {children}
      </div>
    </div>
  );
}
