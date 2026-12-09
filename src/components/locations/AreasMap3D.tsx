"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { LngLatBoundsLike, Map as MapLibreMap, Marker } from "maplibre-gl";
import type { Area } from "@/content/areas";
import { mapProvider, rasterTiles, terrainHeights } from "@/lib/mapProvider";

type Props = {
  areas: Area[];
  /** ids the filter keeps; the others are dimmed. */
  shown: string[];
  label: string;
  /** The site's card, shown over the map when its dot is clicked. */
  renderCard: (area: Area) => ReactNode;
  /** Shown inside the map, top left (the /locations filter); hidden, not removed, while a site's card is open. */
  overlay?: ReactNode;
  className?: string;
};

const MANGO = "#e2a94f";

/** The filter button in the map's control stack: a sliders icon; Tide while the filter shows. */
const FILTER_BUTTON = "grid! place-items-center text-basalt transition-colors duration-300 data-[on=true]:bg-tide!";
const FILTER_ICON =
  '<svg aria-hidden="true" viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 5h8M15 5h2M3 10h2M9 10h8M3 15h10M17 15h0"/><circle cx="13" cy="5" r="2"/><circle cx="7" cy="10" r="2"/><circle cx="15" cy="15" r="2"/></svg>';
const SHELL = "#f5f3ee";

/** The layers button (owner, 9 Dec 2026: Map, Satellite or Terrain, as on the location pages' maps); Tide while its list shows. */
const LAYERS_ICON =
  '<svg aria-hidden="true" viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="m10 3 7 3.8-7 3.8-7-3.8L10 3Z"/><path d="m3 10.2 7 3.8 7-3.8M3 13.6l7 3.8 7-3.8"/></svg>';

type Base = "street" | "satellite" | "terrain";
/** The base maps, in the same order and with the same names as the location pages' maps. Map starts (owner, 9 Dec 2026). */
const BASES: { id: Base; label: string }[] = [
  { id: "street", label: "Map" },
  { id: "satellite", label: "Satellite" },
  { id: "terrain", label: "Terrain" },
];
/** Which map layers each base map shows; the heights, hill shading and the areas stay on for all three. */
const BASE_LAYERS: Record<Base, string[]> = { street: ["base-street"], satellite: ["satellite", "labels"], terrain: ["base-terrain"] };

/** How the map looks at one area: close enough for the hills to stand up, tipped well over. */
const AREA_ZOOM = 10.2;
const AREA_PITCH = 62;
/** The fly-in turns the map this far, then it keeps circling slowly (degrees a second) while the card is open. */
const FLY_TURN = 150;
const FLY_MS = 3200;
const CARD_AFTER_MS = 2200;
const ORBIT_DEG_PER_S = 5;

/**
 * The dot for each area, styled through data attributes (data-hot, data-dim) so the classes live here and
 * not in globals.css. Only size, colour, glow and opacity animate: MapLibre moves the dot with transform, which must not.
 */
const PIN =
  "group grid size-4 cursor-pointer place-items-center rounded-full border-2 border-white bg-lagoon shadow-[0_0_0_4px_rgba(15,92,99,0.3)] transition-[width,height,background-color,box-shadow,opacity] duration-300 hover:size-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mango data-[hot=true]:size-6 data-[hot=true]:bg-mango data-[hot=true]:shadow-[0_0_0_9px_rgba(226,169,79,0.35)] data-[dim=true]:opacity-35";
const PIN_NAME =
  "pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-basalt/90 px-2.5 py-1 text-xs font-semibold text-shell opacity-0 shadow transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[hot=true]:opacity-100";

/** A 64-sided circle of `radius` metres round a point, for the approximate-area shapes. */
function circle(lng: number, lat: number, radius: number): [number, number][] {
  const dLat = radius / 111_320;
  const dLng = radius / (111_320 * Math.cos((lat * Math.PI) / 180));
  const ring = Array.from({ length: 64 }, (_, i) => {
    const t = (i / 64) * 2 * Math.PI;
    return [lng + dLng * Math.cos(t), lat + dLat * Math.sin(t)] as [number, number];
  });
  return [...ring, ring[0]];
}

type Clear = { left: number; top: number };

/**
 * Room round the framed areas, keeping every dot clear of the filter: it sits top left, beside the dots on wider maps
 * and across the top on phones. The filter is measured while it shows; while a card hides it, the last measure is used;
 * once the visitor hides it with the filter button, there is nothing to keep clear of.
 */
const homePadding = (box: HTMLElement | null, overlay: HTMLElement | null, clear: { current: Clear }, panelShown: boolean) => {
  if (box && overlay && overlay.dataset.open === "true") {
    const b = box.getBoundingClientRect();
    const o = overlay.getBoundingClientRect();
    clear.current =
      o.width < b.width * 0.6 ? { left: Math.round(o.right - b.left), top: 0 } : { left: 0, top: Math.round(o.bottom - b.top) };
  }
  const c = panelShown ? clear.current : { left: 0, top: 0 };
  return { top: Math.max(70, c.top + 40), bottom: 60, left: Math.max(40, c.left + 40), right: 60 };
};

const boundsOf = (areas: Area[]): LngLatBoundsLike => [
  [Math.min(...areas.map((a) => a.lng)), Math.min(...areas.map((a) => a.lat))],
  [Math.max(...areas.map((a) => a.lng)), Math.max(...areas.map((a) => a.lat))],
];

/**
 * One 3D map of every area on /locations (owner, 9 Dec 2026; a flat country map was removed on 3 Dec, the owner asked
 * for one again, "make it 3D", then for it to fill the screen). MapLibre GL draws the street map (the provider's,
 * src/lib/mapProvider.ts) over real ground heights (terrainHeights, raised 1.8 times so the islands' mountains read),
 * tilted and turned, with a sky at the horizon. On load it tips from flat into 3D.
 *
 * Each area is a dot, all in Lagoon (the open site's Mango dot was dropped, owner, 9 Dec 2026; its card and its name for
 * screen readers still say it is open), with its approximate-area circle, never an exact spot (decision 8).
 * Clicking a dot (or Enter on it) flies the camera down to the area while circling round it, then the site's card
 * (the same card as in the list) appears over the map, and the map keeps slowly circling until you touch it. The card
 * closes with its X, Escape, a click on the map or anywhere outside the map; the camera then pulls back to the areas
 * the filter keeps. Areas the filter hides are dimmed.
 *
 * The /locations filter sits inside the map, top left, stacked, as frosted glass so the map shows through; a filter
 * button under the zoom and compass buttons shows and hides it (it starts hidden; the map stays still), and a click on
 * the map closes it. It fades and scales in and out from its top-left corner (not under reduced motion). It also hides while a card is open.
 * It drives the map: the camera frames the areas it keeps and dims the rest.
 *
 * Base map (owner, 9 Dec 2026: "add more features"): a layers button under the filter button opens Map, Satellite or
 * Terrain, as on the location pages' maps (the provider's three maps); Map starts (owner, 9 Dec 2026). The ground heights and hill
 * shading stay under all three. A full-screen button sits below it.
 *
 * Reduced motion: no fly-in, no circling, no card slide; the view jumps and the card simply shows.
 *
 * Gestures: drag to move, right-drag or Ctrl-drag to tilt and turn, Ctrl + scroll (two fingers on a phone) to zoom, so
 * the page still scrolls past it. MapLibre is loaded only in the browser, and its worker is served from
 * public/vendor (kept equal to the installed package by a test). Without WebGL it says so instead of a blank box.
 */
export function AreasMap3D({ areas, shown, label, renderCard, overlay, className = "" }: Props) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const outerRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  /** How far the filter reaches up from the bottom of the map, measured while it shows (it hides behind a card). */
  const clearRef = useRef<Clear>({ left: 0, top: 0 });
  const shownRef = useRef<string[]>(shown);
  const panelOpenRef = useRef(false);
  const frameRef = useRef<(animate: boolean) => void>(() => {});
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef(new Map<string, { marker: Marker; el: HTMLButtonElement }>());
  const reduceRef = useRef(false);
  const selectedRef = useRef<string | null>(null);
  const userMovedRef = useRef(false);
  const orbitRef = useRef(0);
  const timerRef = useRef(0);
  const openRef = useRef<(id: string) => void>(() => {});
  const closeMapCardRef = useRef<() => void>(() => {});
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  // The filter over the map starts hidden (owner, 9 Dec 2026); the filter button in the map's control stack shows it.
  const [panelOpen, setPanelOpen] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement | null>(null);
  const overlayId = useId();
  // The base map and its list (owner, 9 Dec 2026). The list opens beside the layers button, at the button's height.
  const [base, setBase] = useState<Base>("street");
  const [layersOpen, setLayersOpen] = useState(false);
  const [layersTop, setLayersTop] = useState(0);
  const layersButtonRef = useRef<HTMLButtonElement | null>(null);
  const layersPanelRef = useRef<HTMLDivElement | null>(null);
  const layersId = useId();

  // The open and close actions, kept in refs so the map's own listeners (set up once) always call the current ones.
  useEffect(() => {
    const stopOrbit = () => {
      cancelAnimationFrame(orbitRef.current);
      orbitRef.current = 0;
    };

    const startOrbit = () => {
      const map = mapRef.current;
      if (!map || reduceRef.current) return;
      stopOrbit();
      let last = performance.now();
      const step = (now: number) => {
        map.setBearing(map.getBearing() + ((now - last) / 1000) * ORBIT_DEG_PER_S);
        last = now;
        orbitRef.current = requestAnimationFrame(step);
      };
      orbitRef.current = requestAnimationFrame(step);
    };

    /** Fly down to an area, circling it, and show its card. */
    openRef.current = (id: string) => {
      const map = mapRef.current;
      const box = boxRef.current;
      const a = areas.find((x) => x.id === id);
      if (!map || !box || !a) return;
      window.clearTimeout(timerRef.current);
      stopOrbit();
      selectedRef.current = id;
      userMovedRef.current = false;
      setSelected(id);
      setCardOpen(false);
      // Keep the area clear of the card: the card sits on the left on wider screens and along the bottom on phones.
      const wide = box.clientWidth >= 640;
      const padding = wide
        ? { top: 40, bottom: 40, right: 40, left: Math.min(456, Math.round(box.clientWidth * 0.45)) }
        : { top: 40, bottom: Math.round(box.clientHeight * 0.58), right: 20, left: 20 };
      const camera = { center: [a.lng, a.lat] as [number, number], zoom: AREA_ZOOM, pitch: AREA_PITCH, padding };
      if (reduceRef.current) {
        map.jumpTo(camera);
        setCardOpen(true);
        return;
      }
      map.flyTo({ ...camera, bearing: map.getBearing() + FLY_TURN, duration: FLY_MS, curve: 1.5, essential: true });
      timerRef.current = window.setTimeout(() => {
        if (selectedRef.current === id) setCardOpen(true);
      }, CARD_AFTER_MS);
      map.once("moveend", () => {
        if (selectedRef.current === id && !userMovedRef.current) startOrbit();
      });
    };

    /**
     * Frame the areas the filter keeps (every area when it keeps none), tilted and turned a little, clear of the filter.
     * The padding stays on the map, so zooming centres on the open part of the map, not behind the filter.
     */
    frameRef.current = (animate: boolean) => {
      const map = mapRef.current;
      if (!map) return;
      const kept = areas.filter((a) => shownRef.current.includes(a.id));
      const camera = map.cameraForBounds(boundsOf(kept.length ? kept : areas), {
        padding: homePadding(boxRef.current, overlayRef.current, clearRef, panelOpenRef.current),
        pitch: 52,
        bearing: -14,
        maxZoom: 8.5,
        absolutePadding: true,
      });
      if (!camera) return;
      const home = { ...camera, pitch: 52, bearing: -14 };
      if (!animate || reduceRef.current) map.jumpTo(home);
      else map.easeTo({ ...home, duration: 1800 });
    };

    /** Hide the card and pull back to the areas the filter keeps. */
    closeMapCardRef.current = () => {
      const id = selectedRef.current;
      if (!id) return;
      const map = mapRef.current;
      const focusWasInCard = !!outerRef.current?.querySelector("[role=dialog]")?.contains(document.activeElement);
      window.clearTimeout(timerRef.current);
      stopOrbit();
      selectedRef.current = null;
      setSelected(null);
      setCardOpen(false);
      if (focusWasInCard) markersRef.current.get(id)?.el.focus({ preventScroll: true });
      if (!map) return;
      frameRef.current(true);
    };
  }, [areas]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let cancelled = false;
    let map: MapLibreMap | null = null;
    const markers = markersRef.current;

    (async () => {
      const ml = await import("maplibre-gl");
      if (cancelled) return;
      ml.setWorkerUrl(`/vendor/maplibre-gl-worker.mjs?v=${ml.getVersion()}`);
      const { satellite: sat, street, terrain } = mapProvider.provider;
      reduceRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const features = areas.map((a) => ({
        type: "Feature" as const,
        id: a.n,
        properties: { id: a.id },
        geometry: { type: "Polygon" as const, coordinates: [circle(a.lng, a.lat, a.radius)] },
      }));

      try {
        map = new ml.Map({
          container: box,
          style: {
            version: 8,
            sources: {
              street: { type: "raster", tiles: rasterTiles(street), tileSize: 256, maxzoom: street.maxZoom, attribution: street.attribution },
              satellite: { type: "raster", tiles: rasterTiles(sat), tileSize: 256, maxzoom: sat.maxZoom, attribution: sat.attribution },
              terrainMap: { type: "raster", tiles: rasterTiles(terrain), tileSize: 256, maxzoom: terrain.maxZoom, attribution: terrain.attribution },
              ...(sat.overlay
                ? { labels: { type: "raster" as const, tiles: rasterTiles(sat.overlay), tileSize: 256, maxzoom: sat.overlay.maxZoom } }
                : {}),
              heights: {
                type: "raster-dem",
                tiles: [terrainHeights.url],
                tileSize: 256,
                maxzoom: terrainHeights.maxZoom,
                encoding: terrainHeights.encoding,
                attribution: terrainHeights.attribution,
              },
              // Hill shading reads its own copy of the heights, as MapLibre advises when terrain uses them too.
              shading: { type: "raster-dem", tiles: [terrainHeights.url], tileSize: 256, maxzoom: terrainHeights.maxZoom, encoding: terrainHeights.encoding },
              areas: { type: "geojson", data: { type: "FeatureCollection", features } },
            },
            // The three base maps; only the chosen one is visible (its credits show only while it is).
            layers: [
              { id: "base-street", type: "raster", source: "street" },
              { id: "satellite", type: "raster", source: "satellite", layout: { visibility: "none" } },
              { id: "base-terrain", type: "raster", source: "terrainMap", layout: { visibility: "none" } },
              { id: "shading", type: "hillshade", source: "shading", paint: { "hillshade-exaggeration": 0.3, "hillshade-shadow-color": "#1c2b30" } },
              ...(sat.overlay ? [{ id: "labels", type: "raster" as const, source: "labels", layout: { visibility: "none" as const }, paint: { "raster-opacity": 0.85 } }] : []),
              {
                id: "area-fill",
                type: "fill",
                source: "areas",
                paint: {
                  "fill-color": ["case", ["boolean", ["feature-state", "hot"], false], MANGO, SHELL],
                  "fill-opacity": ["case", ["boolean", ["feature-state", "hot"], false], 0.5, ["boolean", ["feature-state", "dim"], false], 0.05, 0.22],
                },
              },
              {
                id: "area-line",
                type: "line",
                source: "areas",
                paint: {
                  "line-color": ["case", ["boolean", ["feature-state", "hot"], false], MANGO, SHELL],
                  "line-width": ["case", ["boolean", ["feature-state", "hot"], false], 2.5, 1.2],
                  "line-opacity": ["case", ["boolean", ["feature-state", "dim"], false], 0.25, 0.9],
                },
              },
            ],
            terrain: { source: "heights", exaggeration: 1.8 },
            sky: {
              "sky-color": "#9cc3cc",
              "horizon-color": SHELL,
              "fog-color": SHELL,
              "sky-horizon-blend": 0.6,
              "horizon-fog-blend": 0.7,
              "fog-ground-blend": 0.85,
            },
          },
          bounds: boundsOf(areas),
          fitBoundsOptions: { padding: 48 },
          maxPitch: 75,
          cooperativeGestures: true,
          attributionControl: { compact: true },
          // The canvas's own name; the default "Map" repeats the small maps' names on the same page.
          locale: { "Map.Title": "3D map view. Use the arrow keys to move it." },
        });
      } catch {
        setFailed(true);
        return;
      }
      if (cancelled) {
        map.remove();
        return;
      }
      mapRef.current = map;
      map.addControl(new ml.NavigationControl({ visualizePitch: true }), "top-right");
      // The filter button, in the same white stack as zoom and the compass (owner, 9 Dec 2026).
      if (overlayRef.current) {
        const group = document.createElement("div");
        group.className = "maplibregl-ctrl maplibregl-ctrl-group";
        const button = document.createElement("button");
        button.type = "button";
        button.className = FILTER_BUTTON;
        button.setAttribute("aria-controls", overlayId);
        button.innerHTML = FILTER_ICON;
        button.addEventListener("click", () => setPanelOpen((v) => !v));
        group.append(button);
        filterButtonRef.current = button;
        map.addControl({ onAdd: () => group, onRemove: () => group.remove() }, "top-right");
      }
      // The layers button: Map, Satellite or Terrain (owner, 9 Dec 2026), like the location pages' maps.
      {
        const group = document.createElement("div");
        group.className = "maplibregl-ctrl maplibregl-ctrl-group";
        const button = document.createElement("button");
        button.type = "button";
        button.className = FILTER_BUTTON;
        button.setAttribute("aria-controls", layersId);
        button.setAttribute("aria-haspopup", "true");
        button.innerHTML = LAYERS_ICON;
        button.addEventListener("click", () => {
          const outer = outerRef.current;
          if (outer) setLayersTop(Math.round(button.getBoundingClientRect().top - outer.getBoundingClientRect().top));
          setLayersOpen((v) => !v);
        });
        group.append(button);
        layersButtonRef.current = button;
        map.addControl({ onAdd: () => group, onRemove: () => group.remove() }, "top-right");
      }
      // Full screen, as on the location pages' maps: the whole map box goes full screen, with its filter and cards.
      if (outerRef.current) map.addControl(new ml.FullscreenControl({ container: outerRef.current }), "top-right");

      for (const a of areas) {
        const el = document.createElement("button");
        el.type = "button";
        el.className = PIN;
        el.setAttribute("aria-haspopup", "dialog");
        el.setAttribute("aria-expanded", "false");
        el.setAttribute(
          "aria-label",
          `${a.name}, ${a.province}: ${a.status === "open" ? "open for inquiries" : "planned area, not open yet"}. Show the site`,
        );
        const name = document.createElement("span");
        name.className = PIN_NAME;
        name.textContent = a.name;
        name.setAttribute("aria-hidden", "true");
        el.append(name);
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          openRef.current(a.id);
        });
        markers.set(a.id, { el, marker: new ml.Marker({ element: el, anchor: "center" }).setLngLat([a.lng, a.lat]).addTo(map) });
      }

      // A drag, scroll or key on the map stops the circling (MapLibre marks those moves with the browser event).
      map.on("movestart", (e) => {
        if ("originalEvent" in e && e.originalEvent) {
          userMovedRef.current = true;
          cancelAnimationFrame(orbitRef.current);
          orbitRef.current = 0;
        }
      });
      // A click on the map itself (not a dot or a button; a drag is not a click) closes the open card, or else the
      // filter (owner, 9 Dec 2026); the filter button brings it back.
      map.on("click", (e) => {
        const target = e.originalEvent.target as Element | null;
        if (target?.closest(".maplibregl-marker, .maplibregl-ctrl")) return;
        setLayersOpen(false);
        if (selectedRef.current) closeMapCardRef.current();
        else setPanelOpen(false);
      });

      map.once("load", () => {
        if (cancelled || !map) return;
        setReady(true);
        // Credits start folded behind the (i) button, so they do not cover the south of the map.
        box.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
        // Then it tips from flat into 3D, framing the areas (the effect below, once ready).
      });
      map.on("error", (e) => {
        // A missing tile is not fatal; a lost WebGL context is.
        if (String(e.error?.message ?? "").toLowerCase().includes("webgl")) setFailed(true);
      });
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timerRef.current);
      cancelAnimationFrame(orbitRef.current);
      markers.forEach(({ marker }) => marker.remove());
      markers.clear();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [areas, overlayId, layersId]);

  // Show the chosen base map, hide the other two.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    for (const b of BASES) {
      for (const id of BASE_LAYERS[b.id]) {
        if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", b.id === base ? "visible" : "none");
      }
    }
  }, [ready, base]);

  // The layers button says which map shows, and shows when its list is open.
  useEffect(() => {
    const b = layersButtonRef.current;
    if (!ready || !b) return;
    const name = BASES.find((x) => x.id === base)?.label ?? "";
    b.setAttribute("aria-label", `Base map: ${name}. ${layersOpen ? "Hide" : "Show"} the choices`);
    b.title = "Map, satellite or terrain";
    b.setAttribute("aria-expanded", String(layersOpen));
    b.dataset.on = String(layersOpen);
  }, [ready, base, layersOpen]);

  // The list closes with Escape (focus goes back to its button) or a press outside it and its button.
  useEffect(() => {
    if (!layersOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setLayersOpen(false);
      layersButtonRef.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (layersPanelRef.current?.contains(t) || layersButtonRef.current?.contains(t)) return;
      setLayersOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [layersOpen]);

  // Light up the chosen area; dim what the filter hides.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    for (const a of areas) {
      const hot = a.id === selected;
      const dim = !shown.includes(a.id);
      map.setFeatureState({ source: "areas", id: a.n }, { hot, dim });
      const m = markersRef.current.get(a.id);
      if (m) {
        m.el.dataset.hot = String(hot);
        m.el.dataset.dim = String(dim && !hot);
        m.el.style.zIndex = hot ? "2" : "";
        m.el.setAttribute("aria-expanded", String(a.id === selected));
      }
    }
  }, [ready, shown, selected, areas]);

  // Connected to the filter (owner, 9 Dec 2026): when its choices change, the camera moves to frame the areas it
  // keeps; on load this is the tip from flat into 3D. Not while a card is open. Hiding or showing the filter with its
  // button leaves the map where it is (owner, 9 Dec 2026).
  const shownKey = shown.join(",");
  useEffect(() => {
    shownRef.current = shown;
  }, [shown]);
  useEffect(() => {
    panelOpenRef.current = panelOpen;
  }, [panelOpen]);
  useEffect(() => {
    if (!ready || selectedRef.current) return;
    frameRef.current(true);
  }, [ready, shownKey]);

  // The filter button says what it will do, and shows when the filter is on screen.
  useEffect(() => {
    const b = filterButtonRef.current;
    if (!ready || !b) return;
    b.setAttribute("aria-label", panelOpen ? "Hide the filter" : "Show the filter");
    b.title = panelOpen ? "Hide the filter" : "Show the filter";
    b.setAttribute("aria-expanded", String(panelOpen));
    b.dataset.on = String(panelOpen);
  }, [ready, panelOpen]);

  // While a card is open: Escape or a press anywhere outside the map closes it.
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMapCardRef.current();
    };
    const onDown = (e: PointerEvent) => {
      if (!outerRef.current?.contains(e.target as Node)) closeMapCardRef.current();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [selected]);

  // The card takes focus when it appears, so keyboard users land in it (no ring after a mouse click).
  useEffect(() => {
    if (cardOpen) closeRef.current?.focus({ preventScroll: true });
  }, [cardOpen]);

  const area = selected ? areas.find((a) => a.id === selected) : undefined;

  return (
    <div
      ref={outerRef}
      className={`relative overflow-hidden bg-tide [&_.maplibregl-ctrl-attrib-inner_a]:underline! ${className}`}
    >
      {/* Sized by height, not inset: MapLibre's own CSS makes the map box position: relative. */}
      <div ref={boxRef} role="region" aria-label={label} className="h-full w-full" />
      {/* Without WebGL there is no map, and /locations has no list under it, so the areas are listed here instead. */}
      {failed && (
        <div className="absolute inset-0 overflow-y-auto p-6 text-basalt">
          <p className="text-slate">The 3D map needs WebGL, which this browser has turned off. These are the areas:</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {areas.map((a) => (
              <li key={a.id}>
                <a href={`/locations/${a.slug}`} className="font-semibold text-lagoon underline underline-offset-4">
                  {a.name}
                </a>
                <span className="text-slate">
                  {" "}
                  &middot; {a.province}, {a.status === "open" ? "open for inquiries" : "planned area, not open yet"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!failed && (
        <p className="pointer-events-none absolute bottom-3 left-3 z-[1] rounded bg-basalt/80 px-2 py-1 text-xs text-shell sm:bottom-5 sm:left-5">
          Approximate areas &middot; 3D view &middot; click a dot
        </p>
      )}
      {overlay && (
        <div
          ref={overlayRef}
          id={overlayId}
          data-open={!selected && panelOpen}
          className="absolute left-3 right-14 top-3 z-[2] max-h-[calc(100%-3.5rem)] origin-top-left overflow-y-auto rounded-2xl transition-[opacity,scale,translate,visibility] duration-300 ease-out data-[open=false]:invisible data-[open=false]:pointer-events-none data-[open=false]:-translate-y-2 data-[open=false]:scale-95 data-[open=false]:opacity-0 motion-reduce:transition-none sm:left-5 sm:right-auto sm:top-5 sm:w-80"
        >
          {overlay}
        </div>
      )}
      {/* The base-map choices, beside the layers button (right of the map, at its height). */}
      <div
        ref={layersPanelRef}
        id={layersId}
        hidden={!layersOpen}
        style={{ top: layersTop }}
        className="absolute right-12 z-[4] rounded-lg bg-white px-3 py-2 text-basalt shadow-lg ring-1 ring-slate/20"
      >
        <fieldset>
          <legend className="sr-only">Base map</legend>
          {BASES.map((b) => (
            <label key={b.id} className="flex cursor-pointer items-center gap-2 py-1 pr-2">
              <input
                type="radio"
                name={`${layersId}-base`}
                value={b.id}
                checked={base === b.id}
                onChange={() => setBase(b.id)}
                className="size-4 accent-lagoon"
              />
              {b.label}
            </label>
          ))}
        </fieldset>
      </div>
      {area && cardOpen && (
        <div
          role="dialog"
          aria-label={`${area.name}, ${area.province}`}
          className="absolute inset-x-3 bottom-3 z-[3] max-h-[calc(100%-1.5rem)] overflow-y-auto rounded-2xl shadow-2xl transition-[opacity,translate] duration-500 ease-out starting:translate-y-6 starting:opacity-0 motion-reduce:transition-none sm:inset-x-auto sm:bottom-auto sm:left-5 sm:top-5 sm:max-h-[calc(100%-2.5rem)] sm:w-[26rem]"
        >
          <button
            ref={closeRef}
            type="button"
            onClick={() => closeMapCardRef.current()}
            aria-label="Close"
            className="absolute right-3 top-3 z-20 grid size-9 place-items-center rounded-full bg-white/95 text-xl leading-none text-basalt shadow transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mango"
          >
            <span aria-hidden="true">&times;</span>
          </button>
          {renderCard(area)}
        </div>
      )}
    </div>
  );
}
