import Image from "next/image";

/**
 * Sthenara logo (PROPOSED, 2 Dec 2026; source files in soldoc/brand/assets/logo).
 * "horizontal" is the roofline-and-sun mark with the wordmark; "mark" is the symbol alone.
 * tone "dark" is Basalt for light backgrounds; "light" is Shell for dark backgrounds.
 * Minimum sizes from the logo sheet: lockup 110 px wide, mark 24 px.
 */
type Props = {
  variant?: "horizontal" | "mark";
  tone?: "dark" | "light";
  /** Rendered height in px. */
  height?: number;
  className?: string;
};

const FILES = {
  horizontal: { dark: "/brand/sthenara-lockup-horizontal.svg", light: "/brand/sthenara-lockup-horizontal-reversed.svg", ratio: 181.16 / 36 },
  mark: { dark: "/brand/sthenara-mark.svg", light: "/brand/sthenara-mark-reversed.svg", ratio: 1 },
} as const;

export function Logo({ variant = "horizontal", tone = "dark", height = 32, className = "" }: Props) {
  const f = FILES[variant];
  const width = Math.round(height * f.ratio);
  // SVGs are served as-is (unoptimized): they are tiny, and the image optimizer does not handle SVG.
  return <Image src={f[tone]} alt="Sthenara" width={width} height={height} unoptimized className={className} />;
}
