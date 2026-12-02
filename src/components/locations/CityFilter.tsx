/**
 * Departure city (benchmark card "Place cards"). Every site so far is described by its
 * drive time from Manila, so Manila is the only city and this is a plain label, not a
 * control: nothing here looks or acts like a button. When a site lists a travel time
 * from a second city, turn this into a real filter (one link per city).
 */
export function CityFilter() {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="rounded-full bg-tide px-3 py-1 text-sm font-semibold text-basalt">From Manila</span>
      <span className="text-sm text-slate">Every drive time on this page is from Manila.</span>
    </p>
  );
}
