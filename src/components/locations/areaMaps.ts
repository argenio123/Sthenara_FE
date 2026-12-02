/**
 * Approximate-area maps (benchmark card "Location and getting there", decision 8).
 * Each is a hand-drawn SVG in public/images/maps/: a shaded area, no pin and no exact
 * point. The first one is drawn around the sample area (near Tanay, Rizal), so it is
 * a sample too and MapSlot labels it "Sample map". Redraw it when the owner confirms
 * the real area; never draw the exact spot (we send that before the stay).
 */
export type AreaMap = {
  src: string;
  alt: string;
  /** Intrinsic size of the drawing. */
  width: number;
  height: number;
};

export const areaMaps: Record<string, AreaMap> = {
  "first-site": {
    src: "/images/maps/first-site-area.svg",
    alt: "Sample sketch map, not to scale: Manila on the left by Manila Bay, Marcos Highway and Manila East Road running east into Rizal, Laguna de Bay to the south, and a shaded circle over the hills above Tanay marking the approximate area. No pin or exact spot is shown.",
    width: 1000,
    height: 720,
  },
};
