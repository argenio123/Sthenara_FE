// Fails if any never-print name from the brand brain appears in src/ or public/.
// Source: ../soldoc/brand/brand-brain/brain.json -> never_print.
// All-caps names (EDITION, CABN) match case-sensitively; the rest ignore case.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const brain = JSON.parse(readFileSync(new URL("../../soldoc/brand/brand-brain/brain.json", import.meta.url), "utf8"));
const names = brain.never_print;
const exts = new Set([".ts", ".tsx", ".js", ".mjs", ".css", ".md", ".json", ".svg", ".txt", ".html"]);
const hits = [];

function scan(path) {
  readFileSync(path, "utf8")
    .split("\n")
    .forEach((line, i) => {
      for (const n of names) {
        const esc = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const re = new RegExp(`\\b${esc}\\b`, n === n.toUpperCase() ? "" : "i");
        if (re.test(line)) hits.push(`${path}:${i + 1}: ${n}`);
      }
    });
}

function walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const f of entries) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (exts.has(extname(p))) scan(p);
  }
}

for (const root of ["src", "public"]) walk(root);

if (hits.length) {
  console.error("Never-print names found:\n" + hits.join("\n"));
  process.exit(1);
}
console.log(`never-print: clean (${names.length} names checked)`);
