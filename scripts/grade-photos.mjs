/**
 * One photo style for every concept image (owner, 9 Dec 2026). Every WebP under public/images/concept gets the same
 * colour grade, baked into the file, so the cards, heroes, galleries and share images all match. The untouched
 * originals live in assets/concept-originals (same folders and names); the grade is always made from them, so running
 * this again gives the same files, and changing GRADE re-grades everything.
 *
 * It also writes where each photo's crop sits for the two crop shapes (src/lib/photoStyle.ts: card 3:2, tile 4:5) to
 * src/content/photoFocus.json, as a CSS object-position, so a wide photo cut to a tall tile keeps its cabin in view.
 *
 * Add a new concept image: put it in public/images/concept as usual, then run `node scripts/grade-photos.mjs`. A new
 * file is copied to the originals first, then graded. Then run `node scripts/make-og-photos.mjs` for the share images.
 * `--preview <dir>` writes before/after pairs of a few photos to <dir> and changes nothing.
 * Uses sharp, which Next.js installs for image optimisation.
 */
import { createHash } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const root = process.cwd();
const require = createRequire(path.join(root, "node_modules/next/package.json"));
const sharp = require("sharp");

/** The Sthenara grade: warm, a little soft and a little less saturated, with the shadows lifted. */
export const GRADE = {
  version: 1,
  // Warm: a touch more red, a touch less blue.
  recomb: [
    [1.04, 0.02, -0.02],
    [0.01, 1.0, 0.0],
    [-0.02, 0.02, 0.95],
  ],
  saturation: 0.88,
  // Soft: blacks lifted to a warm dark (12, 10, 8), whites eased down.
  linear: { a: [0.94, 0.94, 0.94], b: [12, 10, 8] },
  webp: { quality: 85, effort: 5 },
};

/** The crop shapes, as width / height (src/lib/photoStyle.ts). */
const SHAPES = { card: 3 / 2, tile: 4 / 5 };

const PUBLIC_DIR = path.join(root, "public/images/concept");
const ORIGINALS = path.join(root, "assets/concept-originals");
const MANIFEST = path.join(ORIGINALS, "grade.json");
const FOCUS = path.join(root, "src/content/photoFocus.json");

const sha = (buf) => createHash("sha256").update(buf).digest("hex");

async function webpFiles(dir, rel = "") {
  const out = [];
  for (const e of await readdir(path.join(dir, rel), { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...(await webpFiles(dir, r)));
    else if (e.name.endsWith(".webp")) out.push(r);
  }
  return out.sort();
}

const grade = (input) =>
  sharp(input)
    .recomb(GRADE.recomb)
    .modulate({ saturation: GRADE.saturation })
    .linear(GRADE.linear.a, GRADE.linear.b)
    .webp(GRADE.webp)
    .toBuffer();

/**
 * Where the crop sits, checked by eye on a contact sheet of every crop (9 Dec 2026). The cabin is the subject of every
 * concept photo: in a wide photo it sits in the middle, so a tall tile keeps the middle; in a tall photo it sits in the
 * lower middle under the trees, so a wide card keeps that band. (sharp's attention crop was tried and kept the sunset
 * or the treetops instead of the cabin.) The few photos that break the rule are listed here, by file, then by shape.
 */
const WIDE_PHOTO_FOCUS = "50% 50%";
const TALL_PHOTO_FOCUS = "50% 62%";
const FOCUS_OVERRIDES = {
  // The cabin stands at the left, the cloud sea fills the right.
  "cabins/panorama-cloud-ridge.webp": { tile: "8% 50%" },
};

/** Where the crop to `ratio` sits, as a CSS object-position ("40% 50%"). */
async function focusFor(input, ratio, rel, shape) {
  const override = FOCUS_OVERRIDES[rel]?.[shape];
  if (override) return override;
  const { width, height } = await sharp(input).metadata();
  return width / height < ratio - 0.01 ? TALL_PHOTO_FOCUS : WIDE_PHOTO_FOCUS;
}

const previewAt = process.argv.indexOf("--preview");
if (previewAt > 0) {
  const dir = process.argv[previewAt + 1];
  await mkdir(dir, { recursive: true });
  const picks = ["cabins/panorama-cloud-ridge.webp", "towable-gallery/towable-01.webp", "towable-gallery/towable-14.webp", "coast-blue-hour-towable.webp"];
  for (const rel of picks) {
    const src = existsSync(path.join(ORIGINALS, rel)) ? path.join(ORIGINALS, rel) : path.join(PUBLIC_DIR, rel);
    const before = await sharp(src).resize(560).toBuffer();
    const after = await sharp(await grade(src)).resize(560).toBuffer();
    const { height } = await sharp(before).metadata();
    const pair = await sharp({ create: { width: 1130, height, channels: 3, background: "#ffffff" } })
      .composite([
        { input: before, left: 0, top: 0 },
        { input: after, left: 570, top: 0 },
      ])
      .jpeg({ quality: 85 })
      .toBuffer();
    await writeFile(path.join(dir, `grade-${rel.replace(/\//g, "_").replace(".webp", "")}.jpg`), pair);
  }
  console.log(`preview written to ${dir}`);
  process.exit(0);
}

const manifest = existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, "utf8")) : { files: {} };
const focus = {};
const files = {};
for (const rel of await webpFiles(PUBLIC_DIR)) {
  const pub = path.join(PUBLIC_DIR, rel);
  const orig = path.join(ORIGINALS, rel);
  if (!existsSync(orig)) {
    // A new image: keep the untouched file as its original. Never take an already graded file as an original.
    const current = await readFile(pub);
    if (manifest.files[rel]?.graded === sha(current)) throw new Error(`${rel}: graded, but its original is missing`);
    await mkdir(path.dirname(orig), { recursive: true });
    await copyFile(pub, orig);
    console.log(`new original: ${rel}`);
  }
  const original = await readFile(orig);
  const graded = await grade(original);
  await writeFile(pub, graded);
  files[rel] = { original: sha(original), graded: sha(graded) };
  focus[`/images/concept/${rel}`] = {
    card: await focusFor(original, SHAPES.card, rel, "card"),
    tile: await focusFor(original, SHAPES.tile, rel, "tile"),
  };
  console.log(`${rel}  ${Math.round(original.length / 1024)} KB -> ${Math.round(graded.length / 1024)} KB  card ${focus[`/images/concept/${rel}`].card}  tile ${focus[`/images/concept/${rel}`].tile}`);
}
await writeFile(MANIFEST, JSON.stringify({ grade: GRADE, files }, null, 2) + "\n");
await writeFile(FOCUS, JSON.stringify(focus, null, 2) + "\n");
console.log(`graded ${Object.keys(files).length} images`);
