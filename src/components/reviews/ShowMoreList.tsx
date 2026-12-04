"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/**
 * A list that shows its first `initial` items and a "Show more" button for the rest (4 Dec 2026: 30 example reviews
 * made the review column very long). When the rest appear, focus moves to the first new item, so keyboard and
 * screen-reader users carry on from where the new ones start. The items are <li> elements.
 */
export function ShowMoreList({
  items,
  initial = 6,
  noun = "reviews",
  className = "",
}: {
  items: ReactNode[];
  initial?: number;
  noun?: string;
  className?: string;
}) {
  const [all, setAll] = useState(false);
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!all || !moved.current) return;
    moved.current = false;
    // The first newly shown item takes focus; tabindex -1 makes it focusable by script without adding a Tab stop.
    const first = listRef.current?.children[initial] as HTMLElement | undefined;
    first?.setAttribute("tabindex", "-1");
    first?.focus();
  }, [all, initial]);

  const shown = all ? items : items.slice(0, initial);
  const rest = items.length - initial;

  return (
    <div className="flex flex-col gap-4">
      <ul id={listId} ref={listRef} className={className}>
        {shown}
      </ul>
      {!all && rest > 0 && (
        <div>
          <button
            type="button"
            aria-controls={listId}
            onClick={() => {
              moved.current = true;
              setAll(true);
            }}
            className="inline-flex min-h-11 items-center rounded-md border border-lagoon px-5 font-semibold text-lagoon transition-colors hover:bg-tide"
          >
            Show {rest} more {noun}
          </button>
        </div>
      )}
    </div>
  );
}
