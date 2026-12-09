/**
 * Map provider, switchable by environment key (4 Dec 2026, decision 18: map provider before launch).
 *
 *   NEXT_PUBLIC_MAP_PROVIDER = osm (default) | stadia | maptiler
 *   NEXT_PUBLIC_MAP_KEY      = the provider's API key (stadia: optional on localhost; maptiler: required)
 *
 * Both are NEXT_PUBLIC_ because the map is drawn in the browser, so the key is visible in the page, as every tile
 * key is: restrict it to the site's domain in the provider's dashboard. A provider that needs a key and has none
 * falls back to osm with a warning, so a missing key never leaves a blank map. Changing either value needs a rebuild
 * (Next.js inlines NEXT_PUBLIC_ values at build time).
 *
 * Each provider gives the same three base maps as before: "Map" (default), "Satellite" (with place names) and
 * "Terrain". Credits follow each provider's terms and must stay on the map.
 *
 * - osm: OpenStreetMap, Esri World Imagery and OpenTopoMap, free with no key but not meant for heavy commercial
 *   traffic. Fine for the draft.
 * - stadia: Stadia Maps (alidade_smooth, alidade_satellite, stamen_terrain). Paths checked 4 Dec 2026 (each returned
 *   a tile from localhost, an unknown style 404). Their free plan is for non-commercial use.
 * - maptiler: MapTiler Cloud raster tiles (streets-v2, hybrid, outdoor-v2), 256 px, @2x on retina; the URL form is
 *   from MapTiler's API docs. Check the three map names in MapTiler Cloud once there is a key. On the MapTiler Free
 *   plan their logo must also be shown on the map; paid plans need the text credit only.
 * Mapbox is not offered: its terms require the Mapbox logo on every map, and its newer styles do not serve these
 * raster tiles.
 */

export const MAP_PROVIDERS = ["osm", "stadia", "maptiler"] as const;
export type MapProviderId = (typeof MAP_PROVIDERS)[number];

export type TileSpec = {
  url: string;
  attribution: string;
  maxZoom: number;
  subdomains?: string;
  /** Drawn on top (labels over satellite imagery). */
  overlay?: Omit<TileSpec, "overlay">;
};

export type MapProvider = {
  id: MapProviderId;
  /** Named on the privacy page: the services a visitor's device fetches map images from. */
  services: string[];
  street: TileSpec;
  satellite: TileSpec;
  terrain: TileSpec;
};

const OSM = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function osm(): MapProvider {
  const esri = "https://server.arcgisonline.com/ArcGIS/rest/services";
  return {
    id: "osm",
    services: ["OpenStreetMap", "Esri (satellite view)", "OpenTopoMap (terrain view)"],
    street: { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: OSM, maxZoom: 19 },
    satellite: {
      url: `${esri}/World_Imagery/MapServer/tile/{z}/{y}/{x}`,
      attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community",
      maxZoom: 19,
      overlay: { url: `${esri}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`, attribution: "", maxZoom: 19 },
    },
    terrain: {
      url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
      attribution: `${OSM}, SRTM | Style &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)`,
      maxZoom: 17,
      subdomains: "abc",
    },
  };
}

function stadia(key: string): MapProvider {
  const q = key ? `?api_key=${encodeURIComponent(key)}` : "";
  const tile = (style: string, ext: string) => `https://tiles.stadiamaps.com/tiles/${style}/{z}/{x}/{y}{r}.${ext}${q}`;
  const base =
    '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> ' + OSM;
  return {
    id: "stadia",
    services: ["Stadia Maps"],
    street: { url: tile("alidade_smooth", "png"), attribution: base, maxZoom: 20 },
    satellite: {
      url: tile("alidade_satellite", "jpg"),
      attribution: `${base} &copy; CNES, Distribution Airbus DS, &copy; Airbus DS, &copy; PlanetObserver (Contains Copernicus Data)`,
      maxZoom: 20,
    },
    terrain: {
      url: tile("stamen_terrain", "png"),
      attribution: `${base} &copy; <a href="https://stamen.com/">Stamen Design</a>`,
      maxZoom: 18,
    },
  };
}

function maptiler(key: string): MapProvider {
  const tile = (map: string, ext: string) =>
    `https://api.maptiler.com/maps/${map}/256/{z}/{x}/{y}{r}.${ext}?key=${encodeURIComponent(key)}`;
  const attribution = '<a href="https://www.maptiler.com/copyright/">&copy; MapTiler</a> ' + OSM;
  return {
    id: "maptiler",
    services: ["MapTiler"],
    street: { url: tile("streets-v2", "png"), attribution, maxZoom: 20 },
    satellite: { url: tile("hybrid", "jpg"), attribution, maxZoom: 20 },
    terrain: { url: tile("outdoor-v2", "png"), attribution, maxZoom: 20 },
  };
}

export type ResolvedProvider = { provider: MapProvider; warning?: string };

/** Picks the provider from the two environment values. Pure, so it can be tested with any input. */
export function resolveMapProvider(providerEnv?: string, keyEnv?: string): ResolvedProvider {
  const id = (providerEnv ?? "").trim().toLowerCase() || "osm";
  const key = (keyEnv ?? "").trim();
  if (id === "osm") return { provider: osm() };
  if (id === "stadia") return { provider: stadia(key) };
  if (id === "maptiler") {
    if (key) return { provider: maptiler(key) };
    return { provider: osm(), warning: "NEXT_PUBLIC_MAP_PROVIDER is maptiler but NEXT_PUBLIC_MAP_KEY is empty; using osm." };
  }
  return {
    provider: osm(),
    warning: `Unknown NEXT_PUBLIC_MAP_PROVIDER "${providerEnv}"; use one of ${MAP_PROVIDERS.join(", ")}. Using osm.`,
  };
}

/** The provider this build uses. Literal process.env reads, so Next.js can inline them. */
export const mapProvider: ResolvedProvider = resolveMapProvider(
  process.env.NEXT_PUBLIC_MAP_PROVIDER,
  process.env.NEXT_PUBLIC_MAP_KEY,
);

/**
 * Ground heights for the 3D map of all areas on /locations (9 Dec 2026): Terrain Tiles on AWS Open Data (Mapzen's
 * elevation set, "terrarium" encoding), free with no key, whatever the provider above. Credit as Tilezen asks.
 */
export const terrainHeights = {
  url: "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
  encoding: "terrarium" as const,
  maxZoom: 15,
  attribution: '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Heights &copy; Mapzen, AWS Open Data</a>',
  service: "Amazon Web Services (heights for the 3D map)",
};

/** A tile spec as a list of URLs for MapLibre: one per subdomain, standard (not retina) tiles. */
export function rasterTiles(t: Pick<TileSpec, "url" | "subdomains">): string[] {
  const url = t.url.replace("{r}", "");
  if (!url.includes("{s}")) return [url];
  return (t.subdomains ?? "abc").split("").map((s) => url.replace("{s}", s));
}

/** "OpenStreetMap, Esri (satellite view), OpenTopoMap (terrain view) and Amazon Web Services (heights for the 3D map)" */
export function servicesSentence(p: MapProvider = mapProvider.provider): string {
  const s = [...p.services, terrainHeights.service];
  return s.length < 2 ? (s[0] ?? "") : `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]}`;
}
