"use client";

import { useMemo, useSyncExternalStore } from "react";

type Group = { title: string; items: string[] };
type Saved = { who: number; ticked: string[] };

const KEY = "sth-packing-v1";
const EMPTY = JSON.stringify({ who: 0, ticked: [] } satisfies Saved);

/**
 * The saved ticks, as a tiny external store over localStorage. If storage is blocked (a private window), the ticks
 * live in memory for the visit and the list still works.
 */
let memory = EMPTY;
const listeners = new Set<() => void>();
function read(): string {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}
function write(saved: Saved) {
  memory = JSON.stringify(saved);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    /* kept in memory only */
  }
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function parse(raw: string, groups: number): Saved {
  try {
    const v = JSON.parse(raw) as Partial<Saved>;
    const who = typeof v.who === "number" && v.who >= 0 && v.who < groups ? v.who : 0;
    return { who, ticked: Array.isArray(v.ticked) ? v.ticked.filter((t) => typeof t === "string") : [] };
  } catch {
    return { who: 0, ticked: [] };
  }
}

/**
 * The packing list as a checklist you can tick off while you pack (7 Dec 2026). The leading cabin sites give a list
 * in an FAQ answer or a guide sent after booking; none lets you tick it off. Choose who is travelling, tick items as
 * they go in the bag, and the ticks stay on this device (localStorage) until you clear them. Nothing is sent anywhere.
 */
export function PackingChecklist({ everyone, groups }: { everyone: string[]; groups: Group[] }) {
  const raw = useSyncExternalStore(subscribe, read, () => EMPTY);
  const saved = useMemo(() => parse(raw, groups.length), [raw, groups.length]);
  const who = saved.who;
  const ticked = useMemo(() => new Set(saved.ticked), [saved]);

  const toggle = (item: string) => {
    const next = new Set(ticked);
    if (next.has(item)) next.delete(item);
    else next.add(item);
    write({ who, ticked: [...next] });
  };
  const choose = (i: number) => write({ who: i, ticked: [...ticked] });
  const clear = () => write({ who, ticked: [] });

  const list = [...everyone, ...groups[who].items];
  const done = list.filter((i) => ticked.has(i)).length;
  const pct = list.length ? Math.round((done / list.length) * 100) : 0;

  return (
    <div className="rounded-lg border border-slate/30 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <fieldset>
          <legend className="label-caps text-terrace">Who is travelling?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {groups.map((g, i) => (
              <button
                key={g.title}
                type="button"
                aria-pressed={who === i}
                onClick={() => choose(i)}
                className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${
                  who === i ? "border-basalt bg-basalt text-shell" : "border-slate/40 bg-white text-basalt hover:border-lagoon"
                }`}
              >
                {g.title}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="min-w-48 flex-1 sm:max-w-64">
          <p className="flex justify-between text-sm" aria-live="polite">
            <span className="font-semibold">
              {done} of {list.length} packed
            </span>
            <span className="text-slate">{pct}%</span>
          </p>
          <div aria-hidden="true" className="mt-1 h-2 overflow-hidden rounded-full bg-tide">
            <div className="h-full rounded-full bg-lagoon transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 border-t border-slate/25 pt-5 md:grid-cols-2">
        <Column title="For everyone" items={everyone} ticked={ticked} onToggle={toggle} />
        <Column title={`For ${groups[who].title.toLowerCase()}`} items={groups[who].items} ticked={ticked} onToggle={toggle} />
      </div>

      {done > 0 && (
        <button
          type="button"
          onClick={clear}
          className="mt-5 min-h-11 text-sm font-semibold text-lagoon underline underline-offset-4"
        >
          Clear the ticks
        </button>
      )}
    </div>
  );
}

function Column({
  title,
  items,
  ticked,
  onToggle,
}: {
  title: string;
  items: string[];
  ticked: Set<string>;
  onToggle: (item: string) => void;
}) {
  return (
    <div>
      <h3 className="text-xl">{title}</h3>
      <ul className="mt-3 space-y-1">
        {items.map((item) => {
          const on = ticked.has(item);
          return (
            <li key={item}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-tide/60">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => onToggle(item)}
                  className="size-5 shrink-0 accent-lagoon"
                />
                <span className={on ? "text-slate line-through" : ""}>{item}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
