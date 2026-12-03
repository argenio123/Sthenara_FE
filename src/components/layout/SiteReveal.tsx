"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Site-wide scroll reveal, ported from the BaseCamp site (3 Dec 2026). Mounted once in the root layout; re-scans
 * on every route change and picks up added content through a MutationObserver on <main>. Does nothing under
 * prefers-reduced-motion (the hiding CSS only applies once the root class is added).
 *
 * Attributes (styles in src/app/globals.css):
 *   data-reveal                                     element fades and rises when it enters the viewport
 *   data-reveal-delay="short|medium|long|longer"    stagger (.1/.2/.3/.4 s)
 *   data-reveal="stagger"                           container stays put; its direct children rise in turn
 * The script writes data-reveal-visible="true" and data-reveal-direction="up|down". Scrolling down, blocks rise in
 * from below; scrolling back up, blocks that left through the top come back down from above. Blocks reset when
 * they leave the screen, so they play again on every pass.
 */
const SELECTOR = "[data-reveal]";

/*
 * Page segments can still be un-hydrated when this layout-level effect runs. Writing data-* attributes onto that
 * server HTML makes React report a hydration mismatch, so an element is only touched once React has hydrated it
 * (React tags each hydrated DOM node with a `__reactFiber$…` key) AND the main thread has gone idle. Give up
 * waiting after a few seconds.
 */
const isHydrated = (element: HTMLElement) => Object.keys(element).some((key) => key.startsWith("__reactFiber$"));
const HYDRATION_WAIT_MS = 4000;
/** Longest wait for an idle period before taking elements over anyway (keeps content from staying hidden). */
const IDLE_WAIT_MS = 1500;
/** Browsers without requestIdleCallback (Safari): short delay instead. */
const IDLE_FALLBACK_MS = 120;

export function SiteReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.remove("reveal-ready");
      return;
    }
    // Claims the page so REVEAL_BOOT_SCRIPT's safety timer leaves the hidden pose in place.
    root.dataset.revealOwner = "true";
    root.classList.add("reveal-ready");

    const elements = new Set<HTMLElement>();
    const revealFrames = new Map<HTMLElement, number>();

    const onEntries = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        const element = entry.target as HTMLElement;
        const previousFrame = revealFrames.get(element);
        if (previousFrame) {
          window.cancelAnimationFrame(previousFrame);
          revealFrames.delete(element);
        }

        // Direction comes from the edge the element sits beyond (above the viewport → "up", below → "down"),
        // so the hidden pose already matches the side it will re-enter from.
        element.dataset.revealDirection = entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0) ? "up" : "down";

        if (!entry.isIntersecting) {
          delete element.dataset.revealVisible;
          return;
        }

        const revealFrame = window.requestAnimationFrame(() => {
          element.dataset.revealVisible = "true";
          revealFrames.delete(element);
        });
        revealFrames.set(element, revealFrame);
      });
    };

    // Threshold 0 so blocks taller than the viewport still reveal.
    const observer = new IntersectionObserver(onEntries, { rootMargin: "0px 0px -8% 0px", threshold: 0 });

    const pending = new Set<HTMLElement>();
    const waitStart = performance.now();
    let pendingHandle = 0;
    const hasIdle = typeof window.requestIdleCallback === "function";

    const observe = (element: HTMLElement) => {
      if (elements.has(element)) return;
      elements.add(element);
      observer.observe(element);
    };

    function flushPending() {
      pendingHandle = 0;
      const giveUp = performance.now() - waitStart > HYDRATION_WAIT_MS;
      pending.forEach((element) => {
        if (!giveUp && !isHydrated(element)) return;
        pending.delete(element);
        if (element.isConnected) observe(element);
      });
      if (pending.size > 0) scheduleFlush();
    }

    function scheduleFlush() {
      if (pendingHandle) return;
      pendingHandle = hasIdle
        ? window.requestIdleCallback(flushPending, { timeout: IDLE_WAIT_MS })
        : window.setTimeout(flushPending, IDLE_FALLBACK_MS);
    }

    const cancelFlush = () => {
      if (!pendingHandle) return;
      if (hasIdle) window.cancelIdleCallback(pendingHandle);
      else window.clearTimeout(pendingHandle);
      pendingHandle = 0;
    };

    const registerElement = (element: HTMLElement) => {
      if (elements.has(element)) return;
      pending.add(element);
      scheduleFlush();
    };

    const registerRevealElements = (scope: ParentNode = document) => {
      if (scope instanceof HTMLElement && scope.matches(SELECTOR)) registerElement(scope);
      scope.querySelectorAll<HTMLElement>(SELECTOR).forEach(registerElement);
    };

    const contentObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) registerRevealElements(node);
        });
      });
    });

    registerRevealElements();
    const pageMain = document.querySelector("main");
    if (pageMain) contentObserver.observe(pageMain, { childList: true, subtree: true });

    return () => {
      cancelFlush();
      pending.clear();
      revealFrames.forEach((frame) => window.cancelAnimationFrame(frame));
      revealFrames.clear();
      contentObserver.disconnect();
      observer.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, [pathname]);

  return null;
}
