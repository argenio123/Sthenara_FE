"use client";

import { useEffect } from "react";

/**
 * Copy protection on every page (owner, 3 Dec 2026). Mounted once in the root layout, like SiteReveal.
 *
 * Blocks copying and cutting page text (keyboard shortcuts and the right-click "Copy"), and dragging images out.
 * The CSS in globals.css stops text selection and the phone long-press callout.
 *
 * Still allowed, because visitors need them:
 *   - every form field (input, textarea, select, contenteditable): type, select, copy, cut and paste;
 *   - anything inside an element marked `data-allow-copy` (the inquiry reference, the booking message, the
 *     contact details).
 * The site's own "Copy message" buttons use the Clipboard API, which these listeners do not touch.
 *
 * This deters casual copying only: page text is still in the HTML and can be read by anyone who wants it.
 */
const EDITABLE = "input, textarea, select, [contenteditable=''], [contenteditable='true'], [data-allow-copy]";

const inAllowed = (node: Node | null) => {
  const el = node instanceof Element ? node : node?.parentElement;
  return Boolean(el?.closest(EDITABLE));
};

export function CopyGuard() {
  useEffect(() => {
    const blockCopy = (e: ClipboardEvent) => {
      const selection = window.getSelection();
      // Allowed when the copy comes from a form field, or the whole selection sits in an allowed area.
      if (inAllowed(e.target as Node) || (selection && inAllowed(selection.anchorNode) && inAllowed(selection.focusNode))) return;
      e.preventDefault();
    };
    const blockDrag = (e: DragEvent) => {
      if (e.target instanceof HTMLImageElement && !inAllowed(e.target)) e.preventDefault();
    };

    document.addEventListener("copy", blockCopy);
    document.addEventListener("cut", blockCopy);
    document.addEventListener("dragstart", blockDrag);
    return () => {
      document.removeEventListener("copy", blockCopy);
      document.removeEventListener("cut", blockCopy);
      document.removeEventListener("dragstart", blockDrag);
    };
  }, []);

  return null;
}
