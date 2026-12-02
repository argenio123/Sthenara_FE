/**
 * Browse by departure city (benchmark card "Place cards"). Every site so far is
 * described by its drive time from Manila, so Manila is the only city. Add a city
 * here only when a site lists a travel time from it.
 */
const cities = ["Manila"] as const;

export function CityFilter({ active = "Manila" }: { active?: (typeof cities)[number] }) {
  return (
    <div>
      <p id="city-filter-label" className="label-caps text-slate">
        Departure city
      </p>
      <ul aria-labelledby="city-filter-label" className="mt-2 flex flex-wrap gap-2">
        {cities.map((c) => (
          <li key={c}>
            <span
              aria-current={c === active ? "true" : undefined}
              className={`inline-flex min-h-11 items-center rounded-md border px-4 font-semibold ${
                c === active ? "border-basalt bg-basalt text-shell" : "border-slate/50 bg-white text-basalt"
              }`}
            >
              From {c}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
