"use client";

import { useCallback, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { usePopover } from "./usePopover";

export type SelectOption = {
  value: string;
  label: string;
  /** A short note on the right of the option, e.g. "10 sites". */
  detail?: string;
};

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** Classes for the closed box (the button). */
  className?: string;
  /** Text shown after the chosen label in the closed box, e.g. "(10)". */
  suffix?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-labelledby"?: string;
};

/**
 * A dropdown in the Sthenara look (owner, 9 Dec 2026: the browser's own list, with its blue highlight and system
 * font, did not match the site). The closed box is a button; the open list is drawn by the site: white, rounded,
 * Lagoon tick on the chosen option, Tide on the one under the pointer or the arrow keys.
 *
 * It follows the WAI-ARIA "select-only combobox" pattern, so it reads and works like a native select: the button has
 * role="combobox" and keeps focus; the list is a listbox whose active option is pointed to by aria-activedescendant.
 * Keys: Enter, Space, Alt+Down or the arrows open it; Up, Down, Home, End, Page Up and Page Down move; typing jumps to
 * an option by its first letters; Enter or Space chooses; Escape closes without choosing; Tab chooses and moves on.
 * A click outside closes it.
 *
 * The list is drawn in a layer over the page (usePopover), so a parent with overflow hidden never cuts it off, and it
 * opens upwards when there is more room above. It lines up with the nearest parent marked data-select-anchor (a whole
 * filter cell), or with the button itself. An option's `detail` shows on its right (the site counts were removed from
 * the /locations lists, owner, 9 Dec 2026).
 */
export function Select({ id, value, onChange, options, className = "", suffix, ...aria }: Props) {
  const uid = useId();
  const listId = `${uid}-list`;
  const optionId = (i: number) => `${uid}-opt-${i}`;
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const typed = useRef({ text: "", at: 0 });

  const selected = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const current = options[selected];

  const close = useCallback(() => setOpen(false), []);
  const { style } = usePopover({ open, onClose: close, buttonRef, panelRef: listRef, minWidth: 220, height: Math.min(320, options.length * 48 + 12) });

  const show = (at: number) => {
    setActive(at);
    setOpen(true);
  };
  const choose = (i: number) => {
    const o = options[i];
    if (o && o.value !== value) onChange(o.value);
    setOpen(false);
  };

  // Keep the active option in view inside the list.
  useLayoutEffect(() => {
    if (!open) return;
    document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
    // optionId depends only on uid
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active, style]);

  const jump = (key: string) => {
    const now = Date.now();
    typed.current.text = now - typed.current.at > 600 ? key : typed.current.text + key;
    typed.current.at = now;
    const text = typed.current.text.toLowerCase();
    const from = open ? active : selected;
    const order = [...options.keys()].map((k) => (from + 1 + k) % options.length);
    // A repeated single letter cycles through the options that start with it.
    const hit =
      order.find((i) => options[i].label.toLowerCase().startsWith(text)) ??
      (text.length > 1 ? order.find((i) => options[i].label.toLowerCase().startsWith(text[0])) : undefined);
    return hit;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show(selected);
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        show(e.key === "Home" ? 0 : last);
      } else if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const hit = jump(e.key);
        if (hit !== undefined) show(hit);
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => Math.min(last, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (e.altKey) choose(active);
        else setActive((a) => Math.max(0, a - 1));
        break;
      case "Home":
      case "End":
        e.preventDefault();
        setActive(e.key === "Home" ? 0 : last);
        break;
      case "PageDown":
      case "PageUp":
        e.preventDefault();
        setActive((a) => (e.key === "PageDown" ? Math.min(last, a + 10) : Math.max(0, a - 10)));
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        choose(active);
        break;
      default:
        if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const hit = jump(e.key);
          if (hit !== undefined) setActive(hit);
        }
    }
  };

  return (
    <>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? optionId(active) : undefined}
        aria-labelledby={aria["aria-labelledby"]}
        aria-describedby={aria["aria-describedby"]}
        aria-invalid={aria["aria-invalid"]}
        onClick={() => (open ? close() : show(selected))}
        onKeyDown={onKeyDown}
        className={`flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 text-left ${className}`}
      >
        <span className="min-w-0 truncate">
          {current?.label}
          {suffix && <span className="font-normal text-slate"> {suffix}</span>}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`h-5 w-5 shrink-0 text-basalt transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open &&
        style &&
        createPortal(
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={aria["aria-labelledby"] ?? id}
            tabIndex={-1}
            style={{ ...style, maxHeight: Math.min(320, Number(style.maxHeight)) }}
            className="z-[60] overflow-y-auto overscroll-contain rounded-xl border border-slate/25 bg-white p-1.5 text-basalt shadow-[0_18px_40px_-18px_rgba(28,43,48,0.5)]"
          >
            {options.map((o, i) => {
              const isSelected = i === selected;
              return (
                <li
                  key={o.value}
                  id={optionId(i)}
                  role="option"
                  aria-selected={isSelected}
                  onPointerMove={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(i)}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-base transition-colors ${
                    i === active ? "bg-tide" : ""
                  } ${isSelected ? "font-semibold text-lagoon" : ""}`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className={`h-4 w-4 shrink-0 ${isSelected ? "text-lagoon" : "text-transparent"}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M4.5 10.5l3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="min-w-0 flex-1">{o.label}</span>
                  {o.detail && <span className={`shrink-0 text-sm ${isSelected ? "text-lagoon" : "text-slate"} font-normal`}>{o.detail}</span>}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </>
  );
}
