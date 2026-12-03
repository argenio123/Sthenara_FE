// Inline <head> scripts for the root layout, ported from the BaseCamp site (3 Dec 2026). They run before first
// paint, so they stay tiny and dependency-free. A plain module (not "use client"), so the server layout can import
// the strings themselves.

/**
 * One mutually-exclusive device profile on <html data-device="mobile|tablet|desktop"> before first paint, so the
 * scroll-reveal distance (globals.css) never mixes the phone and tablet values during an orientation change.
 */
export const DEVICE_PROFILE_SCRIPT = `(function(){var r=document.documentElement,m=matchMedia("(max-width: 600px)"),t=matchMedia("(max-width: 1040px)");function s(){r.dataset.device=m.matches?"mobile":t.matches?"tablet":"desktop";}s();if(m.addEventListener){m.addEventListener("change",s);t.addEventListener("change",s);}else{m.addListener(s);t.addListener(s);}})();`;

/**
 * Starts the scroll-reveal hidden pose before first paint, so content already on screen after a refresh plays its
 * entrance once SiteReveal takes over (instead of painting visible, hiding and re-showing in one flicker).
 * Skipped under prefers-reduced-motion. If SiteReveal never claims the page (data-reveal-owner), the class is
 * removed after 6 s, so content can never stay hidden.
 */
export const REVEAL_BOOT_SCRIPT = `(function(){var r=document.documentElement;if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;r.classList.add("reveal-ready");setTimeout(function(){if(!r.dataset.revealOwner)r.classList.remove("reveal-ready");},6000);})();`;
