import type { CSSProperties } from "react";
import photoFocus from "@/content/photoFocus.json";

/**
 * One photo style for every concept image (owner, 9 Dec 2026).
 *
 * The colour: one grade, baked into every file under public/images/concept by scripts/grade-photos.mjs (the untouched
 * originals are in assets/concept-originals).
 *
 * The shape: one crop per kind of slot, so every card on the site has the same proportions and every tile the same.
 * - card: 3:2, every card and every photo set beside text (cabin cards, site cards, place cards, the about photos).
 * - tile: 4:5, the upright tiles (the home setting tiles, the image galleries, the small about photo).
 * - Heroes, bands and the full-screen cabin gallery fill their space and are not one of these.
 * A gallery's lightbox still shows the whole picture.
 */
export type PhotoShape = "card" | "tile";

export const CROP: Record<PhotoShape, string> = {
  card: "aspect-[3/2]",
  tile: "aspect-[4/5]",
};

const focus: Record<string, Record<PhotoShape, string>> = photoFocus;

/**
 * Where a photo sits in its crop, so a wide photo cut to a tall tile keeps its cabin in view (the positions are
 * written by scripts/grade-photos.mjs). Pass it as the image's style.
 */
export function photoFocusStyle(src: string, shape: PhotoShape): CSSProperties {
  return { objectPosition: focus[src]?.[shape] ?? "50% 50%" };
}
