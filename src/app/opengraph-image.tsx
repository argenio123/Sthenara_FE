import { ImageResponse } from "next/og";

/**
 * Share image for every page: only the word "Sthenara" on the brand colours
 * (Shell on Basalt, a Mango rule; 01-brand-kit). No concept image, so a share
 * preview never shows a picture without its "Concept image" caption.
 */
export const alt = "Sthenara";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#1c2b30",
          color: "#f7f6f2",
        }}
      >
        <div style={{ fontSize: 168, letterSpacing: -2 }}>Sthenara</div>
        <div style={{ width: 160, height: 8, marginTop: 36, background: "#f0a93b", borderRadius: 4 }} />
      </div>
    ),
    { ...size },
  );
}
