import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/**
 * Share image for every page: the stacked Sthenara logo (wordmark and
 * "CABIN STAYS · PHILIPPINES", no crest; PROPOSED 3 Dec 2026) in Shell on Basalt
 * (01-brand-kit). No concept image, so a share preview never shows a picture without
 * its "Concept image" caption.
 */
export const alt = "Sthenara: cabin stays in the Philippines";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** viewBox of public/brand/sthenara-lockup-stacked-reversed.svg */
const LOGO_RATIO = 259.82 / 49.2;

export default async function OpengraphImage() {
  const svg = await readFile(join(process.cwd(), "public/brand/sthenara-lockup-stacked-reversed.svg"));
  const src = `data:image/svg+xml;base64,${svg.toString("base64")}`;
  const height = 180;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1c2b30",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> only. */}
        <img src={src} alt="" width={Math.round(height * LOGO_RATIO)} height={height} />
      </div>
    ),
    { ...size },
  );
}
