import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("3D map worker", () => {
  it("public/vendor holds the same MapLibre worker as the installed package", () => {
    const served = readFileSync(join(process.cwd(), "public/vendor/maplibre-gl-worker.mjs"));
    const installed = readFileSync(join(process.cwd(), "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs"));
    expect(served.equals(installed), "copy node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs to public/vendor").toBe(true);
  });
});
