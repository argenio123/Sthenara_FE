import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MAP_PROVIDERS, mapProvider, resolveMapProvider, servicesSentence } from "./mapProvider";

const layers = (id: string, key?: string) => {
  const p = resolveMapProvider(id, key).provider;
  return [p.street, p.satellite, p.terrain];
};

describe("map provider switch (NEXT_PUBLIC_MAP_PROVIDER, NEXT_PUBLIC_MAP_KEY)", () => {
  it("defaults to the free OpenStreetMap set, as before", () => {
    for (const v of [undefined, "", "  ", "OSM"]) expect(resolveMapProvider(v).provider.id).toBe("osm");
    const [street, sat, terrain] = layers("osm");
    expect(street.url).toBe("https://tile.openstreetmap.org/{z}/{x}/{y}.png");
    expect(sat.overlay).toBeDefined();
    expect(terrain.subdomains).toBe("abc");
    expect(resolveMapProvider("osm").warning).toBeUndefined();
  });

  it("switches to Stadia Maps, with or without a key", () => {
    expect(layers("stadia").every((t) => t.url.startsWith("https://tiles.stadiamaps.com/tiles/") && !t.url.includes("api_key"))).toBe(true);
    expect(layers("stadia", "k 1").every((t) => t.url.endsWith("?api_key=k%201"))).toBe(true);
  });

  it("switches to MapTiler only with a key, else falls back with a warning", () => {
    expect(layers("maptiler", "abc").every((t) => t.url.startsWith("https://api.maptiler.com/maps/") && t.url.endsWith("?key=abc"))).toBe(true);
    const missing = resolveMapProvider("maptiler", "");
    expect(missing.provider.id).toBe("osm");
    expect(missing.warning).toMatch(/NEXT_PUBLIC_MAP_KEY is empty/);
  });

  it("falls back on an unknown provider, naming the valid ones", () => {
    const r = resolveMapProvider("mapbox", "x");
    expect(r.provider.id).toBe("osm");
    expect(r.warning).toContain(MAP_PROVIDERS.join(", "));
  });

  it("credits OpenStreetMap on every base map, and uses retina tiles where offered", () => {
    for (const id of MAP_PROVIDERS) {
      for (const t of layers(id, "k")) expect(t.attribution.length).toBeGreaterThan(0);
      for (const t of layers(id, "k").slice(0, 1)) expect(t.attribution).toContain("OpenStreetMap");
    }
    for (const id of ["stadia", "maptiler"]) for (const t of layers(id, "k")) expect(t.url).toContain("{y}{r}.");
  });

  it("names the active services on the privacy page", () => {
    expect(servicesSentence(resolveMapProvider("osm").provider)).toBe(
      "OpenStreetMap, Esri (satellite view), OpenTopoMap (terrain view) and Amazon Web Services (heights for the 3D map)",
    );
    expect(servicesSentence(resolveMapProvider("stadia").provider)).toBe("Stadia Maps and Amazon Web Services (heights for the 3D map)");
    const privacy = readFileSync(path.join(process.cwd(), "src/app/privacy/page.tsx"), "utf8");
    expect(privacy).toContain("{servicesSentence()}");
    const map = readFileSync(path.join(process.cwd(), "src/components/locations/AreaMap.tsx"), "utf8");
    expect(map).toContain("mapProvider.provider");
    expect(map).not.toMatch(/https:\/\/[a-z{}.]*tile/);
  });

  it("builds this run with the default (no key set in tests)", () => {
    if (!process.env.NEXT_PUBLIC_MAP_PROVIDER) expect(mapProvider.provider.id).toBe("osm");
  });
});
