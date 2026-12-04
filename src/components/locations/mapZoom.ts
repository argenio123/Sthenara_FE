import type { LeafletMap } from "leaflet";

/**
 * Mouse zoom on the large maps (4 Dec 2026), the way the big map sites do it: Ctrl + scroll zooms (⌘ + scroll on a
 * Mac, which is also what a trackpad pinch sends), while a plain scroll keeps scrolling the page and briefly shows
 * "Use Ctrl + scroll to zoom the map", so the map never traps the page. Keyboard zoom is Leaflet's own: once the map
 * is selected (click or Tab), + and − zoom and the arrow keys move it.
 */

/** Pixels of wheel movement for one zoom level (Leaflet's default wheelPxPerZoomLevel is 60). */
const PX_PER_LEVEL = 100;

/**
 * Zoom change for one burst of wheel movement (deltaY summed, in pixels; negative = up = zoom in). At least half a
 * level per burst so a small trackpad pinch still does something, at most one level so a hard spin does not jump,
 * in steps of 0.5 to match the map's zoomSnap.
 */
export function wheelZoomStep(deltaY: number): number {
  if (!deltaY) return 0;
  const levels = Math.min(1, Math.max(0.5, Math.abs(deltaY) / PX_PER_LEVEL));
  const snapped = Math.round(levels * 2) / 2;
  return deltaY < 0 ? snapped : -snapped;
}

/** A wheel event's vertical movement in pixels, whatever unit the browser reports it in. */
export function wheelPixels(e: Pick<WheelEvent, "deltaY" | "deltaMode">): number {
  if (e.deltaMode === 1) return e.deltaY * 16; // lines
  if (e.deltaMode === 2) return e.deltaY * 400; // pages
  return e.deltaY;
}

/** "⌘" on Apple devices, "Ctrl" elsewhere. */
export function zoomKeyLabel(platform: string): string {
  return /Mac|iPhone|iPad|iPod/i.test(platform) ? "⌘" : "Ctrl";
}

/** Adds Ctrl/⌘ + scroll zoom and the "use Ctrl + scroll" hint to a map. Returns a function that removes both. */
export function attachModifierWheelZoom(map: LeafletMap, container: HTMLElement): () => void {
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? "";
  const key = zoomKeyLabel(platform || navigator.userAgent);

  const hint = document.createElement("div");
  hint.className = "sth-map-hint";
  hint.setAttribute("aria-hidden", "true");
  hint.textContent = `Use ${key} + scroll to zoom the map`;
  container.appendChild(hint);

  let hintTimer: number | undefined;
  let burstTimer: number | undefined;
  let sum = 0;
  let last: WheelEvent | null = null;

  const showHint = () => {
    hint.classList.add("is-shown");
    window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => hint.classList.remove("is-shown"), 1400);
  };

  const zoom = () => {
    const step = wheelZoomStep(sum);
    sum = 0;
    if (!step || !last) return;
    const target = Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), map.getZoom() + step));
    if (target !== map.getZoom()) map.setZoomAround(map.pointerEventToContainerPoint(last), target);
  };

  const onWheel = (e: WheelEvent) => {
    if (!(e.ctrlKey || e.metaKey)) {
      showHint(); // let the page scroll as normal
      return;
    }
    // Ours, not the browser's page zoom.
    e.preventDefault();
    e.stopPropagation();
    hint.classList.remove("is-shown");
    sum += wheelPixels(e);
    last = e;
    window.clearTimeout(burstTimer);
    burstTimer = window.setTimeout(zoom, 60);
  };

  container.addEventListener("wheel", onWheel, { passive: false });
  return () => {
    container.removeEventListener("wheel", onWheel);
    window.clearTimeout(hintTimer);
    window.clearTimeout(burstTimer);
    hint.remove();
  };
}
