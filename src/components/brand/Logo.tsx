import Image from "next/image";

/**
 * Sthenara logo (PROPOSED, 3 Dec 2026 "hotel crest" redesign; source files and the
 * generator make_logo.py in soldoc/brand/assets/logo).
 * - "horizontal": the STHENARA wordmark, for the desktop and phone header.
 * - "stacked": the wordmark over "CABIN STAYS · PHILIPPINES" between hairlines, for the footer and other roomy
 *   places.
 * - "mark": the crest alone, kept for the favicon only.
 * The crest was removed from the header and footer logos at the owner's request on 3 Dec 2026.
 * tone "dark" is Basalt for light backgrounds; "light" is Shell for dark ones (the crest mark keeps a Mango sun).
 * Minimum sizes: horizontal 120 px wide, stacked 160 px wide, mark 24 px tall
 * (below that, use the favicon tile).
 */
type Props = {
  variant?: "horizontal" | "stacked" | "mark";
  tone?: "dark" | "light";
  /** Rendered height in px. */
  height?: number;
  className?: string;
};

const FILES = {
  horizontal: {
    dark: "/brand/sthenara-lockup-horizontal.svg",
    light: "/brand/sthenara-lockup-horizontal-reversed.svg",
    ratio: 184.87 / 18.5,
  },
  stacked: {
    dark: "/brand/sthenara-lockup-stacked.svg",
    light: "/brand/sthenara-lockup-stacked-reversed.svg",
    ratio: 259.82 / 49.2,
  },
  mark: { dark: "/brand/sthenara-mark.svg", light: "/brand/sthenara-mark-reversed.svg", ratio: 44 / 56 },
} as const;

export function Logo({ variant = "horizontal", tone = "dark", height = 36, className = "" }: Props) {
  const f = FILES[variant];
  const width = Math.round(height * f.ratio);
  // SVGs are served as-is (unoptimized): they are tiny, and the image optimizer does not handle SVG.
  return <Image src={f[tone]} alt="Sthenara" width={width} height={height} unoptimized className={className} />;
}
