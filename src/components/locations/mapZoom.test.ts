import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { wheelPixels, wheelZoomStep, zoomKeyLabel } from "./mapZoom";

describe("map zoom with the mouse and keyboard", () => {
  it("zooms in on scroll up and out on scroll down, half a level to one level per burst", () => {
    expect(wheelZoomStep(-100)).toBe(1);
    expect(wheelZoomStep(100)).toBe(-1);
    expect(wheelZoomStep(-3)).toBe(0.5); // a small trackpad pinch still does something
    expect(wheelZoomStep(-75)).toBe(1); // 0.75 rounds to the nearest half
    expect(wheelZoomStep(-2000)).toBe(1); // a hard spin does not jump
    expect(wheelZoomStep(0)).toBe(0);
  });

  it("reads wheel movement in pixels, lines or pages", () => {
    expect(wheelPixels({ deltaY: 3, deltaMode: 1 })).toBe(48);
    expect(wheelPixels({ deltaY: 1, deltaMode: 2 })).toBe(400);
    expect(wheelPixels({ deltaY: 53, deltaMode: 0 })).toBe(53);
  });

  it("names the right key", () => {
    expect(zoomKeyLabel("macOS")).toBe("⌘");
    expect(zoomKeyLabel("MacIntel")).toBe("⌘");
    expect(zoomKeyLabel("iPhone")).toBe("⌘");
    expect(zoomKeyLabel("Win32")).toBe("Ctrl");
    expect(zoomKeyLabel("Linux x86_64")).toBe("Ctrl");
  });

  it("only zooms with Ctrl/⌘ held, so a plain scroll still scrolls the page", () => {
    const src = readFileSync(path.join(process.cwd(), "src/components/locations/mapZoom.ts"), "utf8");
    expect(src).toContain("if (!(e.ctrlKey || e.metaKey))");
    expect(src).toContain("{ passive: false }");
  });

  it("is on the large maps, with Leaflet's own keyboard zoom left on", () => {
    const map = readFileSync(path.join(process.cwd(), "src/components/locations/AreaMap.tsx"), "utf8");
    expect(map).toContain("detachZoom = attachModifierWheelZoom(map, el.current)");
    expect(map).toContain("keyboard: !mini");
    expect(map).toContain("scrollWheelZoom: false");
  });
});
