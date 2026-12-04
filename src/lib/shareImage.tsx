import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { ShareCard } from "./pageMeta";

export const SHARE_SIZE = { width: 1200, height: 630 };
export const SHARE_TYPE = "image/jpeg";

/** viewBox of public/brand/sthenara-lockup-horizontal-reversed.svg */
const WORDMARK_RATIO = 184.87 / 18.5;

const BASALT = "#1c2b30";
const SHELL = "#f7f6f2";
const MANGO = "#f0a93b";

/** Paths are written out folder by folder, so the build traces only assets/og and the logo, not the whole project. */
const dataUri = async (fullPath: string, type: string) => `data:${type};base64,${(await readFile(fullPath)).toString("base64")}`;

/** Full size, from the top left: next/og (Satori) ignores the `inset` shorthand, so every layer is sized explicitly. */
const layer = { position: "absolute", top: 0, left: 0, width: SHARE_SIZE.width, height: SHARE_SIZE.height } as const;

/**
 * A page's share image (4 Dec 2026): its photo full bleed, darkened towards the bottom left, the Sthenara wordmark at
 * the top, and a small line, the name and one line of facts at the bottom. The photo is a concept image, so the card
 * always says so on the picture: a share preview never shows a concept without its label. Photos are the JPEG copies
 * in assets/og (next/og cannot read WebP; scripts/make-og-photos.mjs makes them). next/og draws a PNG; it is turned
 * into a JPEG of under 100 KB, because messaging apps drop large previews.
 */
export async function shareImageBytes(card: ShareCard): Promise<Buffer> {
  const [photo, wordmark] = await Promise.all([
    dataUri(join(process.cwd(), "assets", "og", `towable-${card.photo}.jpg`), "image/jpeg"),
    dataUri(join(process.cwd(), "public", "brand", "sthenara-lockup-horizontal-reversed.svg"), "image/svg+xml"),
  ]);
  const markHeight = 26;
  const png = new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", background: BASALT }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> only. */}
        <img src={photo} alt="" width={SHARE_SIZE.width} height={SHARE_SIZE.height} style={{ ...layer, objectFit: "cover" }} />
        <div
          style={{
            ...layer,
            display: "flex",
            backgroundImage: `linear-gradient(to top right, rgba(28,43,48,0.94) 0%, rgba(28,43,48,0.78) 38%, rgba(28,43,48,0.2) 75%, rgba(28,43,48,0) 100%)`,
          }}
        />
        <div style={{ ...layer, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "52px 64px 56px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> only. */}
          <img src={wordmark} alt="" width={Math.round(markHeight * WORDMARK_RATIO)} height={markHeight} />
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 1040 }}>
            <div style={{ display: "flex", color: MANGO, fontSize: 24, letterSpacing: 4, textTransform: "uppercase" }}>{card.eyebrow}</div>
            <div style={{ display: "flex", color: SHELL, fontSize: 88, lineHeight: 1.04, marginTop: 8 }}>{card.title}</div>
            <div style={{ display: "flex", color: SHELL, fontSize: 30, marginTop: 18 }}>{card.line}</div>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            right: 28,
            top: 28,
            display: "flex",
            padding: "6px 12px",
            borderRadius: 6,
            background: "rgba(28,43,48,0.82)",
            color: SHELL,
            fontSize: 18,
          }}
        >
          Concept image
        </div>
      </div>
    ),
    { ...SHARE_SIZE },
  );
  const pngBytes = Buffer.from(await png.arrayBuffer());
  return sharp(pngBytes).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
}

/** The share image as a response for an opengraph-image route. */
export async function shareImage(card: ShareCard): Promise<Response> {
  const bytes = await shareImageBytes(card);
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": SHARE_TYPE } });
}
