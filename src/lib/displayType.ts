import type { CSSProperties } from "react";

/**
 * The logo's typeface (Cormorant Garamond SemiBold) for large display figures and headlines, with lining figures:
 * Cormorant's default old-style 1 looks like a capital I (owner, 4 Dec 2026). Set inline, because the base h1-h3
 * rule in globals.css would override classes.
 */
export const cormorant: CSSProperties = {
  fontFamily: "var(--font-cormorant), Georgia, serif",
  fontWeight: 600,
  fontVariantNumeric: "lining-nums tabular-nums",
};
