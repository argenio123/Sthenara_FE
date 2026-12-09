import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CROP, photoFocusStyle } from "./photoStyle";
import photoFocus from "@/content/photoFocus.json";

const root = process.cwd();
const PUBLIC_DIR = path.join(root, "public/images/concept");
const ORIGINALS = path.join(root, "assets/concept-originals");
const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");

function webpFiles(dir: string, rel = ""): string[] {
  return readdirSync(path.join(dir, rel), { withFileTypes: true }).flatMap((e) => {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) return webpFiles(dir, r);
    return e.name.endsWith(".webp") ? [r] : [];
  });
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return sourceFiles(p);
    return /\.tsx?$/.test(e.name) && !e.name.endsWith(".test.ts") ? [p] : [];
  });
}

const concept = webpFiles(PUBLIC_DIR);
const manifest = JSON.parse(readFileSync(path.join(ORIGINALS, "grade.json"), "utf8")) as {
  files: Record<string, { original: string; graded: string }>;
};

describe("one photo style (owner, 9 Dec 2026)", () => {
  it("every concept image carries the one colour grade, made from its kept original", () => {
    expect(concept.length).toBeGreaterThan(50);
    for (const rel of concept) {
      const entry = manifest.files[rel];
      expect(entry, `${rel}: run node scripts/grade-photos.mjs`).toBeDefined();
      expect(sha(path.join(PUBLIC_DIR, rel)), `${rel}: changed since it was graded`).toBe(entry.graded);
      const original = path.join(ORIGINALS, rel);
      expect(existsSync(original), `${rel}: original missing`).toBe(true);
      expect(sha(original), `${rel}: original changed`).toBe(entry.original);
    }
    expect(Object.keys(manifest.files).sort()).toEqual([...concept].sort());
  });

  it("every concept image has a crop position for both shapes", () => {
    const focus: Record<string, Record<string, string>> = photoFocus;
    for (const rel of concept) {
      const f = focus[`/images/concept/${rel}`];
      expect(f, rel).toBeDefined();
      for (const shape of ["card", "tile"] as const) expect(f[shape], `${rel} ${shape}`).toMatch(/^\d{1,3}% \d{1,3}%$/);
    }
    expect(photoFocusStyle("/images/concept/cabins/panorama-cloud-ridge.webp", "tile")).toEqual({ objectPosition: "8% 50%" });
    expect(photoFocusStyle("/not/a/concept.webp", "card")).toEqual({ objectPosition: "50% 50%" });
  });

  it("there are two crop shapes: card 3:2 and tile 4:5", () => {
    expect(CROP).toEqual({ card: "aspect-[3/2]", tile: "aspect-[4/5]" });
  });

  it("no image slot uses another fixed shape, or a masonry column layout", () => {
    for (const file of sourceFiles(path.join(root, "src"))) {
      const text = readFileSync(file, "utf8");
      const rel = path.relative(root, file);
      expect(text, rel).not.toMatch(/aspect-\[(16\/10|4\/3|16\/9|3\/4)\]/);
      expect(text, rel).not.toMatch(/break-inside-avoid/);
    }
  });

  it("every card and tile slot uses the shared shapes and positions", () => {
    const uses = {
      "src/components/cabin/CabinTypeCard.tsx": "card",
      "src/components/locations/LocationsExplorer.tsx": "card",
      "src/components/about/WhatWeDo.tsx": "card",
      "src/components/home/SceneryStrip.tsx": "card",
      "src/components/home/Statement.tsx": "tile",
      "src/components/concepts/ConceptGallery.tsx": "tile",
      "src/app/places/[setting]/page.tsx": "tile",
      "src/app/about/page.tsx": "tile",
      "src/app/the-cabin/[type]/page.tsx": "card",
    };
    for (const [file, shape] of Object.entries(uses)) {
      const text = readFileSync(path.join(root, file), "utf8");
      expect(text, file).toContain(`CROP.${shape}`);
      expect(text, file).toContain("photoFocusStyle(");
    }
  });
});

describe("no light sweep over photos (owner, 9 Dec 2026)", () => {
  it("no page uses the shine class, and its CSS is gone", () => {
    for (const file of sourceFiles(path.join(root, "src"))) {
      expect(readFileSync(file, "utf8"), path.relative(root, file)).not.toMatch(/["`\s]shine[\s"`]/);
    }
    expect(readFileSync(path.join(root, "src/app/globals.css"), "utf8")).not.toMatch(/\.shine::after|\.shine\s*\{/);
  });
});
