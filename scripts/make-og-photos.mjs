/**
 * Share-image photos (4 Dec 2026). The share images (app/locations/[site]/opengraph-image.tsx and
 * app/the-cabin/[type]/opengraph-image.tsx) are drawn by next/og, which cannot read WebP, so this makes a 1200×630
 * JPEG of every photo they use: each area's card image (content/areas.ts) and each cabin type's first image
 * (content/cabins.ts). Run it again after changing those images: `node scripts/make-og-photos.mjs`.
 * Uses sharp, which Next.js installs for image optimisation.
 */
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const root = process.cwd();
const require = createRequire(path.join(root, "node_modules/next/package.json"));
const sharp = require("sharp");

const areas = await readFile(path.join(root, "src/content/areas.ts"), "utf8");
const cabins = await readFile(path.join(root, "src/content/cabins.ts"), "utf8");
const ids = new Set([
  ...[...areas.matchAll(/\bimage: "(\d{2})"/g)].map((m) => m[1]),
  ...[...cabins.matchAll(/\bimages: \["([a-z][a-z0-9-]*-\d{2})"/g)].map((m) => m[1]),
]);

const out = path.join(root, "assets/og");
await mkdir(out, { recursive: true });
for (const id of [...ids].sort()) {
  const src = /^\d{2}$/.test(id)
    ? path.join(root, `public/images/concept/towable-gallery/towable-${id}.webp`)
    : path.join(root, `public/images/concept/cabins/${id}.webp`);
  const jpg = await sharp(src).resize(1200, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  await writeFile(path.join(out, `towable-${id}.jpg`), jpg);
  console.log(`towable-${id}.jpg ${Math.round(jpg.length / 1024)} KB`);
}
