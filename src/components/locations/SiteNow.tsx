"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { formatDuration, formatSiteTime, sunNow } from "@/lib/sun";
import { describeSky, parseWeather, weatherUrl, type Sky, type Weather } from "@/lib/weather";

/**
 * "Right now" on each location page's map (owner, 9 Dec 2026: live weather, sunrise and sunset, on the map, in real
 * time). The site's clock ticks with the actual time; sunrise and sunset are worked out on the device (src/lib/sun.ts)
 * with a count-down to the next one and where the sun is in the day; the weather comes live from Open-Meteo for the
 * general area and refreshes every 10 minutes, and when the tab comes back into view. Nothing shows a made-up value:
 * until the clock and the weather are known, the panel says so.
 */

const REFRESH_MS = 10 * 60_000;

/** The time now, to the second; 0 while rendering on the server, so the page is not built with a frozen clock. */
function subscribeClock(onTick: () => void) {
  const id = window.setInterval(onTick, 1000);
  return () => window.clearInterval(id);
}
const clockNow = () => Math.floor(Date.now() / 1000) * 1000;
const serverClock = () => 0;

type State = { status: "loading" | "ok" | "error"; weather: Weather | null; fetchedAt: number };

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const cloud = "M7 18h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.8 9.6 4.2 4.2 0 0 0 7 18Z";
const skyIcons: Record<Sky, (night: boolean) => ReactNode> = {
  clear: (night) =>
    night ? (
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
    ) : (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
      </>
    ),
  partly: (night) => (
    <>
      {night ? <path d="M13 3.5a5 5 0 0 0 6 6" /> : <path d="M9 3v1.5M3.5 8.5H5M4.8 4.3l1 1M13.2 4.3l-1 1M6.3 10.4a3.5 3.5 0 0 1 6.3-3.3" />}
      <path d={cloud} />
    </>
  ),
  cloudy: () => <path d={cloud} />,
  fog: () => (
    <>
      <path d="M7 13h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.8 4.6 4.2 4.2 0 0 0 7 13Z" />
      <path d="M4 17h16M6 20.5h12" />
    </>
  ),
  drizzle: () => (
    <>
      <path d="M7 14h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.8 5.6 4.2 4.2 0 0 0 7 14Z" />
      <path d="M9 17.5v.5M13 17.5v.5M11 20.5v.5M15 20.5v.5" />
    </>
  ),
  rain: () => (
    <>
      <path d="M7 14h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.8 5.6 4.2 4.2 0 0 0 7 14Z" />
      <path d="m9 17-1 3M13 17l-1 3M17 17l-1 3" />
    </>
  ),
  storm: () => (
    <>
      <path d="M7 14h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.8 5.6 4.2 4.2 0 0 0 7 14Z" />
      <path d="m12.5 15-2 3.5h3l-2 3.5" />
    </>
  ),
};

function SkyIcon({ sky, night, className }: { sky: Sky; night: boolean; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} {...stroke}>
      {skyIcons[sky](night)}
    </svg>
  );
}

export function SiteNow({ lat, lng, place, className = "" }: { lat: number; lng: number; place: string; className?: string }) {
  const now = useSyncExternalStore(subscribeClock, clockNow, serverClock);
  const [state, setState] = useState<State>({ status: "loading", weather: null, fetchedAt: 0 });

  useEffect(() => {
    let alive = true;
    let lastAsked = 0;
    let controller: AbortController | null = null;
    const load = () => {
      lastAsked = Date.now();
      controller?.abort();
      controller = new AbortController();
      fetch(weatherUrl(lat, lng), { signal: controller.signal, cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          if (!alive) return;
          const weather = parseWeather(json);
          // A failed refresh keeps the last good reading (it shows its own time).
          setState((s) => (weather ? { status: "ok", weather, fetchedAt: Date.now() } : { ...s, status: s.weather ? "ok" : "error" }));
        })
        .catch((e: unknown) => {
          if (!alive || (e instanceof DOMException && e.name === "AbortError")) return;
          setState((s) => ({ ...s, status: s.weather ? "ok" : "error" }));
        });
    };
    load();
    const id = window.setInterval(load, REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - lastAsked > REFRESH_MS) load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      controller?.abort();
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [lat, lng]);

  const sun = now ? sunNow(now, lat, lng) : null;
  const w = state.weather;
  const sky = w ? describeSky(w.code, w.isDay) : null;

  return (
    <section aria-labelledby="site-now-title" className={`rounded-xl bg-white p-4 text-basalt shadow-lg ring-1 ring-slate/20 ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="site-now-title" className="text-lg font-semibold">
          Right now in {place}
        </h3>
        <p className="shrink-0 text-right text-sm text-slate">
          {now ? (
            <>
              <time dateTime={new Date(now).toISOString()} className="font-semibold text-basalt">
                {formatSiteTime(now)}
              </time>{" "}
              PH time
            </>
          ) : (
            "PH time"
          )}
        </p>
      </div>

      {/* The weather. */}
      <div className="mt-3 min-h-[5.5rem]">
        {w && sky ? (
          <>
            <p className="flex items-center gap-3">
              <SkyIcon sky={sky.sky} night={!w.isDay} className="size-10 shrink-0 text-terrace" />
              <span className="text-4xl leading-none font-semibold tabular-nums">{Math.round(w.temperature)}°C</span>
              <span className="text-lg">{sky.label}</span>
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4 lg:grid-cols-2">
              <div className="flex gap-1">
                <dt className="text-slate">Feels like</dt>
                <dd className="font-semibold tabular-nums">{Math.round(w.feelsLike)}°C</dd>
              </div>
              <div className="flex gap-1">
                <dt className="text-slate">Humidity</dt>
                <dd className="font-semibold tabular-nums">{Math.round(w.humidity)}%</dd>
              </div>
              <div className="flex gap-1">
                <dt className="text-slate">Wind</dt>
                <dd className="font-semibold tabular-nums">{Math.round(w.windKmh)} km/h</dd>
              </div>
              {w.rainChance !== null && (
                <div className="flex gap-1">
                  <dt className="text-slate">Rain today</dt>
                  <dd className="font-semibold tabular-nums">{Math.round(w.rainChance)}%</dd>
                </div>
              )}
            </dl>
          </>
        ) : (
          <p className="pt-2 text-slate">
            {state.status === "error" ? "The live weather is not available right now. Please try again later." : "Getting the live weather…"}
          </p>
        )}
      </div>

      {/* Sunrise and sunset, worked out for today at the site, with where the sun is now. */}
      <div className="mt-4 border-t border-slate/20 pt-3">
        <dl className="flex justify-between gap-4 text-sm">
          <div>
            <dt className="text-slate">Sunrise</dt>
            <dd className="text-lg font-semibold tabular-nums">{sun ? formatSiteTime(sun.sunrise) : "–"}</dd>
          </div>
          <div className="text-right">
            <dt className="text-slate">Sunset</dt>
            <dd className="text-lg font-semibold tabular-nums">{sun ? formatSiteTime(sun.sunset) : "–"}</dd>
          </div>
        </dl>
        <div aria-hidden="true" className="relative mt-2 h-1.5 rounded-full bg-tide">
          {sun?.dayProgress != null && (
            <>
              <span className="absolute inset-y-0 left-0 rounded-full bg-mango" style={{ width: `${sun.dayProgress * 100}%` }} />
              <span
                className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-terrace shadow"
                style={{ left: `${sun.dayProgress * 100}%` }}
              />
            </>
          )}
        </div>
        <p className="mt-2 text-sm">
          {sun
            ? `${sun.daytime ? "Daytime" : "Night"}: ${sun.next.kind} in ${formatDuration(sun.next.at - now)}`
            : " "}
        </p>
      </div>

      <p className="mt-3 text-xs text-slate">
        {w ? `Weather updated ${formatSiteTime(w.at)}, for the general area. ` : "For the general area. "}
        Data:{" "}
        <a href="https://open-meteo.com/" className="underline underline-offset-2 hover:text-lagoon" target="_blank" rel="noopener noreferrer">
          Open-Meteo
        </a>
        .
      </p>
    </section>
  );
}
