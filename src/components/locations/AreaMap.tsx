"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type { Circle, LeafletMap, Marker, TileLayer } from "leaflet";
import type { Area } from "@/content/areas";
import { mapProvider, type TileSpec } from "@/lib/mapProvider";
import { attachModifierWheelZoom } from "./mapZoom";

/**
 * A real map (Leaflet 2, 3 Dec 2026; written in the owner's snippet style: `new LeafletMap`, `new TileLayer`,
 * `new Marker(...).bindPopup(...)`) with an approximate-area circle per site, never an exact pin (decision 8).
 *
 * Base maps: the OpenStreetMap street map from the owner's snippet stays the default ("Map"); "Satellite"
 * (Esri World Imagery with place names on top) and "Terrain" (OpenTopoMap contours and hill shading) are
 * options in the layer switcher, for a more realistic view. A metric scale bar and a full-screen button
 * come with the larger maps.
 *
 * Modes:
 * - "overview": every area, numbered markers that match the cards; markers drop in one by one and the
 *   circles pulse. `focus` flies to a group of areas (region filter); `selected` flies to one area and opens
 *   its popup.
 * - "site": one area, zoomed in, labelled "Approximate area".
 * - "mini": one area on a small, still card map (no controls, no dragging), built only when it scrolls into
 *   view so ten cards do not load ten maps at once.
 * Motion is skipped for visitors who ask for reduced motion (the map jumps instead of flying).
 *
 * Tiles come from the provider chosen by NEXT_PUBLIC_MAP_PROVIDER and NEXT_PUBLIC_MAP_KEY (src/lib/mapProvider.ts,
 * decision 18): OpenStreetMap, Esri and OpenTopoMap by default (free, fine for the draft, not for heavy commercial
 * traffic), or Stadia Maps or MapTiler with a key. Leaflet 2 is a beta (2.0.0-beta.5).
 */
if (mapProvider.warning && typeof window !== "undefined") console.warn(`[map] ${mapProvider.warning}`);

/** One Leaflet tile layer from a provider spec ({r} becomes "@2x" on retina screens). */
function tileLayer(L: typeof import("leaflet"), t: Omit<TileSpec, "overlay">): TileLayer {
  return new L.TileLayer(t.url, {
    attribution: t.attribution,
    maxZoom: t.maxZoom,
    ...(t.subdomains ? { subdomains: t.subdomains } : {}),
  });
}

const pad = (n: number) => String(n).padStart(2, "0");
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

function popupHtml(a: Area) {
  const action =
    a.status === "open"
      ? `<a class="sth-pop-link" href="/locations/${esc(a.slug)}">See the site</a>`
      : `<span class="sth-pop-tag">Planned area, not open yet</span> <a class="sth-pop-link" href="/locations/${esc(a.slug)}">See the site</a>`;
  return `<div class="sth-pop"><p class="sth-pop-kicker">${pad(a.n)} &middot; ${esc(a.province)}</p><p class="sth-pop-name">${esc(a.name)}</p><p>About ${esc(a.drive)} from ${esc(a.from)} (estimate)</p>${action}</div>`;
}

/**
 * Bounds of a set of areas, from each centre and radius. Computed from the data, not from the drawn circles:
 * Leaflet can only measure a circle once the map has a view.
 */
function boundsOf(L: typeof import("leaflet"), list: Area[]) {
  return list
    .map((a) => new L.LatLng(a.lat, a.lng).toBounds(a.radius * 2))
    .reduce((acc, b) => acc.extend(b), new L.LatLngBounds());
}

type Mode = "overview" | "site" | "mini";

type Props = {
  areas: Area[];
  mode?: Mode;
  /** Ids to fit in view (overview). */
  focus?: string[];
  /** Id to fly to and open (overview). */
  selected?: string | null;
  onSelect?: (id: string) => void;
  label: string;
  className?: string;
};

export function AreaMap({ areas, mode = "overview", focus, selected, onSelect, label, className = "" }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const LRef = useRef<typeof import("leaflet") | null>(null);
  const layers = useRef(new Map<string, { circle: Circle; marker?: Marker }>());
  const reduce = useRef(false);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);
  const focusKey = (focus ?? []).join(",");
  const areasRef = useRef(areas);
  // Mini maps wait until they are near the screen; the others build at once.
  const [visible, setVisible] = useState(mode !== "mini");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (visible || !el.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el.current);
    return () => io.disconnect();
  }, [visible]);

  // Build the map once it is due, in the browser only (Leaflet needs window).
  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    let detachZoom: (() => void) | undefined;
    const store = layers.current;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !el.current || mapRef.current) return;
      LRef.current = L;
      reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const mini = mode === "mini";

      // Start on the whole country so the map always has a view, then fit the areas below.
      const map = new L.LeafletMap(el.current, {
        scrollWheelZoom: false,
        zoomSnap: 0.5,
        zoomControl: !mini,
        dragging: !mini,
        pinchZoom: !mini, // Leaflet 2 name for touchZoom (deprecated, removed in later versions)
        doubleClickZoom: !mini,
        boxZoom: !mini,
        keyboard: !mini,
      }).setView([12.3, 122.5], 5);
      // Leaflet labels its own box as a "Map" region. A small card map cannot be used (no zoom, drag or keys), and its
      // outer frame already carries the real label, so drop Leaflet's: five cards would give five "Map" landmarks.
      if (mini) {
        el.current.removeAttribute("role");
        el.current.removeAttribute("aria-label");
      }

      // Small card maps: the map credit stays, without the "Leaflet" prefix, so it fits the inset.
      if (mini) map.attributionControl?.setPrefix(false);

      // Base maps: the street map stays the default.
      const tiles = mapProvider.provider;
      const street = tileLayer(L, tiles.street);
      street.addTo(map);
      if (!mini) {
        const { overlay, ...sat } = tiles.satellite;
        const satellite = new L.LayerGroup(overlay ? [tileLayer(L, sat), tileLayer(L, overlay)] : [tileLayer(L, sat)]);
        const terrain = tileLayer(L, tiles.terrain);
        new L.LayersControl({ Map: street, Satellite: satellite, Terrain: terrain }, undefined, { position: "topright" }).addTo(map);
        new L.ScaleControl({ imperial: false, position: "bottomleft" }).addTo(map);
        new L.FullscreenControl({ position: "topleft" }).addTo(map);
        // Mouse: Ctrl/⌘ + scroll zooms; a plain scroll still scrolls the page (mapZoom.ts). Keyboard: Leaflet's own.
        detachZoom = attachModifierWheelZoom(map, el.current);
      }

      areas.forEach((a, i) => {
        const open = a.status === "open";
        const circle = new L.Circle([a.lat, a.lng], {
          radius: a.radius,
          color: "#0F5C63",
          weight: 2,
          dashArray: "6 6",
          fillColor: open ? "#0F5C63" : "#F0A93B",
          fillOpacity: 0.2,
          className: "sth-area",
          interactive: !mini,
        }).addTo(map);
        let marker: Marker | undefined;
        if (mode === "overview") {
          const icon = new L.DivIcon({
            className: "sth-pin-wrap",
            html: `<span class="sth-pin ${open ? "is-open" : "is-planned"}" style="--i:${i}">${pad(a.n)}</span>`,
            iconSize: [36, 36],
            iconAnchor: [18, 18],
            popupAnchor: [0, -18],
          });
          marker = new L.Marker([a.lat, a.lng], { icon, title: `${pad(a.n)} ${a.name}`, keyboard: true, riseOnHover: true })
            .addTo(map)
            .bindPopup(popupHtml(a), { closeButton: true, autoPanPadding: [24, 24] });
          marker.on("click", () => onSelectRef.current?.(a.id));
        } else if (mode === "site") {
          circle.bindTooltip("General area", { permanent: true, direction: "center", className: "sth-area-label" });
        }
        store.set(a.id, { circle, marker });
      });

      const fit = {
        overview: { padding: [24, 24] as [number, number], maxZoom: 7 },
        // The site map is large (up to 1600 px wide): one zoom level closer, so the area fills a fair part of it.
        site: { padding: [60, 60] as [number, number], maxZoom: 12 },
        mini: { padding: [12, 12] as [number, number], maxZoom: 10 },
      }[mode];
      map.fitBounds(boundsOf(L, areas), fit);
      mapRef.current = map;
      setReady(true);
      // The container can still be settling (reveal animation, sticky layout): re-measure once it has.
      window.setTimeout(() => map.invalidateSize(), 400);
    })();

    return () => {
      cancelled = true;
      detachZoom?.();
      mapRef.current?.remove();
      mapRef.current = null;
      store.clear();
    };
    // The areas list is static content; the map is built once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Region filter: fly to the areas in view.
  useEffect(() => {
    const map = mapRef.current;
    const L = LRef.current;
    if (!map || !L || !focus || focus.length === 0) return;
    const list = areasRef.current.filter((a) => focus.includes(a.id));
    if (list.length === 0) return;
    const bounds = boundsOf(L, list);
    const opts = { padding: [32, 32] as [number, number], maxZoom: 8 };
    if (reduce.current) map.fitBounds(bounds, opts);
    else map.flyToBounds(bounds, { ...opts, duration: 1.2 });
    // focusKey stands for the focus array's contents.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey, ready]);

  // One area chosen: fly to it, open its popup and highlight its marker.
  useEffect(() => {
    const map = mapRef.current;
    layers.current.forEach((v, id) => v.marker?.getElement()?.querySelector(".sth-pin")?.classList.toggle("is-selected", id === selected));
    if (!map || !selected) return;
    const layer = layers.current.get(selected);
    if (!layer) return;
    const target = layer.circle.getLatLng();
    if (reduce.current) map.setView(target, 9);
    else map.flyTo(target, 9, { duration: 1.4 });
    layer.marker?.openPopup();
  }, [selected]);

  // Two elements on purpose: React owns the outer frame (its classes change when the map is ready), and Leaflet
  // owns the inner one. If React re-rendered the element Leaflet draws into, it would wipe Leaflet's own classes
  // (leaflet-container, ...), and the page's base img styles would then shrink every map tile to nothing.
  return (
    <div
      role="region"
      aria-label={label}
      className={`sth-map relative z-0 h-full w-full overflow-hidden rounded-lg border border-slate/30 bg-tide ${
        mode === "mini" ? "sth-map-mini min-h-36" : "min-h-80"
      } ${ready ? "is-ready" : ""} ${className}`}
    >
      <div ref={el} className="absolute inset-0" />
    </div>
  );
}
