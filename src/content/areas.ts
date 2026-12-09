/**
 * Sites across the Philippines for the locations map and cards (3 Dec 2026).
 *
 * SAMPLES, NOT FACTS. Decision 2 (region and first site) is open. Tanay Ridge is the sample
 * first site the rest of the site already uses (src/content/site.ts, slug "first-site"); the
 * others are planned areas drafted to show the layout across Luzon, the Visayas and
 * Mindanao. Names, drive times and positions are estimates. Because the "Sample" tags are
 * hidden on the site (NEXT_PUBLIC_SHOW_SAMPLE_TAGS), every planned area always says
 * "Planned area, not open yet" in plain view, so no visitor takes it for a bookable site.
 *
 * Every area has a page at /locations/<slug> (src/app/locations/[site]/page.tsx); planned pages say so at the top
 * and ask about the area instead of booking it. Weather lines are general climate notes for the area.
 *
 * Coordinates are the approximate centre of an area (town level), never a cabin's exact
 * spot: maps draw a shaded circle around them (decision 8: exact spot only after booking).
 * Images are concept images from the towable gallery and are captioned as concepts.
 */
export type Region = "Luzon" | "Visayas" | "Mindanao";

/** The official region each area's province belongs to (only the regions with an area here). */
export type AdminRegion =
  | "Cordillera (CAR)"
  | "Central Luzon"
  | "CALABARZON"
  | "MIMAROPA"
  | "Central Visayas"
  | "Northern Mindanao"
  | "Davao Region";

export type Area = {
  /** 1-based number shown on the map marker and the card. */
  n: number;
  id: string;
  name: string;
  province: string;
  region: Region;
  /** The official region of the province, e.g. CALABARZON for Rizal (the /locations "Where" filter, 9 Dec 2026). */
  adminRegion: AdminRegion;
  /** Main city the drive time is measured from. */
  from: string;
  /** Estimated drive time, read after "about". */
  drive: string;
  sentence: string;
  lat: number;
  lng: number;
  /** Radius of the approximate-area circle in metres. */
  radius: number;
  /** Towable concept image id (towable-gallery/towable-XX.webp). */
  image: string;
  /** "open": the sample first site. "planned": not open yet. Both have a page at /locations/<slug>. */
  status: "open" | "planned";
  /** Page slug: /locations/<slug>. */
  slug: string;
  /** Typical weather, a general climate note for the area (sample). */
  weather: string;
  /** Approximate area named on the map, e.g. "Near Itogon, Benguet" (sample). */
  near: string;
};

export const regions: Region[] = ["Luzon", "Visayas", "Mindanao"];

/** The regions under each island group, north to south, as the "Where" filter lists them. */
export const adminRegionsOf: Record<Region, AdminRegion[]> = {
  Luzon: ["Cordillera (CAR)", "Central Luzon", "CALABARZON", "MIMAROPA"],
  Visayas: ["Central Visayas"],
  Mindanao: ["Northern Mindanao", "Davao Region"],
};

export const areas: Area[] = [
  {
    n: 1, id: "tanay", name: "Tanay Ridge", province: "Rizal", region: "Luzon", adminRegion: "CALABARZON", from: "Manila", drive: "2 hours",
    sentence: "A grassy ridge above the clouds, near Daranak Falls and the Masungi trails.",
    lat: 14.56, lng: 121.37, radius: 6000, image: "07", status: "open", slug: "first-site",
    weather: "Cool mornings, 18–28°C", near: "Near Tanay, Rizal",
  },
  {
    n: 2, id: "itogon", name: "Itogon Pines", province: "Benguet", region: "Luzon", adminRegion: "Cordillera (CAR)", from: "Manila", drive: "6 to 7 hours",
    sentence: "Pine forest in the Cordillera, cool all year, a short drive past Baguio.",
    lat: 16.36, lng: 120.68, radius: 7000, image: "19", status: "planned", slug: "itogon-pines",
    weather: "Cool all year, about 14–24°C", near: "Near Itogon, Benguet",
  },
  {
    n: 3, id: "nasugbu", name: "Nasugbu Cove", province: "Batangas", region: "Luzon", adminRegion: "CALABARZON", from: "Manila", drive: "3 hours",
    sentence: "A grassy slope over a quiet bay on the west coast of Batangas.",
    lat: 14.07, lng: 120.63, radius: 7000, image: "04", status: "planned", slug: "nasugbu-cove",
    weather: "Warm and breezy, about 24–32°C", near: "Near Nasugbu, Batangas",
  },
  {
    n: 4, id: "liwliwa", name: "Liwliwa Headland", province: "Zambales", region: "Luzon", adminRegion: "Central Luzon", from: "Manila", drive: "4 to 5 hours",
    sentence: "A surf beach and rocky points on the Zambales coast, west of the Pampanga plains.",
    lat: 15.09, lng: 120.05, radius: 7000, image: "22", status: "planned", slug: "liwliwa-headland",
    weather: "Hot and dry from December to May, about 24–33°C", near: "Near San Felipe, Zambales",
  },
  {
    n: 5, id: "baler", name: "Baler Shore", province: "Aurora", region: "Luzon", adminRegion: "Central Luzon", from: "Manila", drive: "5 to 7 hours",
    sentence: "A Pacific beach lined with palm trees, below the Sierra Madre mountains.",
    lat: 15.76, lng: 121.56, radius: 7000, image: "16", status: "planned", slug: "baler-shore",
    weather: "Warm, with rain most of the year, about 23–32°C", near: "Near Baler, Aurora",
  },
  {
    n: 6, id: "el-nido", name: "El Nido Lagoon", province: "Palawan", region: "Luzon", adminRegion: "MIMAROPA", from: "Puerto Princesa", drive: "5 to 6 hours",
    sentence: "Limestone cliffs and blue-green water in northern Palawan.",
    lat: 11.2, lng: 119.41, radius: 8000, image: "29", status: "planned", slug: "el-nido-lagoon",
    weather: "Warm all year, about 25–32°C", near: "Near El Nido, Palawan",
  },
  {
    n: 7, id: "osmena", name: "Osmeña Peak Highlands", province: "Cebu", region: "Visayas", adminRegion: "Central Visayas", from: "Cebu City", drive: "3 to 4 hours",
    sentence: "Grassy mountain peaks in southern Cebu, with sunsets over the Tañon Strait.",
    lat: 9.83, lng: 123.46, radius: 6000, image: "13", status: "planned", slug: "osmena-peak",
    weather: "Cooler than the beach, about 18–27°C", near: "Near Dalaguete, Cebu",
  },
  {
    n: 8, id: "bilar", name: "Bilar Forest", province: "Bohol", region: "Visayas", adminRegion: "Central Visayas", from: "Tagbilaran", drive: "1 to 1.5 hours",
    sentence: "The edge of a rainforest in central Bohol, on the way to the Chocolate Hills.",
    lat: 9.71, lng: 124.1, radius: 6000, image: "23", status: "planned", slug: "bilar-forest",
    weather: "Warm and humid under the trees, about 22–30°C", near: "Near Bilar, Bohol",
  },
  {
    n: 9, id: "dahilayan", name: "Dahilayan Pasture", province: "Bukidnon", region: "Mindanao", adminRegion: "Northern Mindanao", from: "Cagayan de Oro", drive: "1.5 to 2 hours",
    sentence: "Open grassland high up below Mount Kitanglad, with cool nights all year.",
    lat: 8.22, lng: 124.85, radius: 7000, image: "26", status: "planned", slug: "dahilayan-pasture",
    weather: "Cool nights, about 14–25°C", near: "Near Manolo Fortich, Bukidnon",
  },
  {
    n: 10, id: "marilog", name: "Marilog Highlands", province: "Davao del Sur", region: "Mindanao", adminRegion: "Davao Region", from: "Davao City", drive: "1.5 to 2.5 hours",
    sentence: "Misty forest in the hills of Davao City.",
    lat: 7.45, lng: 125.27, radius: 7000, image: "30", status: "planned", slug: "marilog-highlands",
    weather: "Mild and misty, about 17–27°C", near: "Near Marilog, Davao City",
  },
];

export const areaImage = (id: string) => `/images/concept/towable-gallery/towable-${id}.webp`;

export const areaBySlug = (slug: string) => areas.find((a) => a.slug === slug);

/* ---------- Departure cities (4 Dec 2026): the /locations "From Manila, From Cebu…" filter ---------- */

export const departureCities = ["Manila", "Cebu", "Davao", "Cagayan de Oro", "Baguio"] as const;
export type DepartureCity = (typeof departureCities)[number];

/** One leg of a trip. `time` is read after "about"; flights are flight time only. */
export type Leg = { by: "car" | "van" | "flight" | "ferry"; to?: string; time: string };

/** How to reach an area from a city, and a rough door-to-door total in minutes (used only to sort, nearest first). */
export type Route = { from: DepartureCity; legs: Leg[]; minutes: number };

const car = (time: string): Leg => ({ by: "car", time });
const fly = (to: string, time: string): Leg => ({ by: "flight", to, time });

/**
 * SAMPLES (decision 2), estimates for normal traffic, cross-checked with the AI council on 4 Dec 2026; where its
 * members disagreed, the longer figure was kept. Only sensible trips are listed: by road, or one flight or ferry and
 * then a drive. Totals add about an hour for airports and terminals.
 */
export const routes: Record<string, Route[]> = {
  tanay: [{ from: "Manila", legs: [car("2 hours")], minutes: 120 }],
  itogon: [
    { from: "Baguio", legs: [car("45 minutes to 1 hour")], minutes: 55 },
    { from: "Manila", legs: [car("6 to 7 hours")], minutes: 390 },
  ],
  nasugbu: [{ from: "Manila", legs: [car("3 hours")], minutes: 180 }],
  liwliwa: [
    { from: "Manila", legs: [car("4 to 5 hours")], minutes: 270 },
    { from: "Baguio", legs: [car("4 to 5 hours")], minutes: 275 },
  ],
  baler: [{ from: "Manila", legs: [car("5 to 7 hours")], minutes: 360 }],
  "el-nido": [
    { from: "Manila", legs: [fly("Puerto Princesa", "1.5 hours"), { by: "van", time: "5 to 6 hours" }], minutes: 480 },
    { from: "Cebu", legs: [fly("Puerto Princesa", "1.5 hours"), { by: "van", time: "5 to 6 hours" }], minutes: 480 },
  ],
  osmena: [
    { from: "Cebu", legs: [car("3 to 4 hours")], minutes: 210 },
    { from: "Manila", legs: [fly("Cebu", "1.5 hours"), car("3 to 4 hours")], minutes: 360 },
  ],
  bilar: [
    { from: "Cebu", legs: [{ by: "ferry", to: "Tagbilaran", time: "2 hours" }, car("1 to 1.5 hours")], minutes: 255 },
    { from: "Manila", legs: [fly("Bohol-Panglao", "1.5 hours"), car("1 to 1.5 hours")], minutes: 225 },
  ],
  dahilayan: [
    { from: "Cagayan de Oro", legs: [car("1.5 to 2 hours")], minutes: 105 },
    { from: "Cebu", legs: [fly("Cagayan de Oro", "1 hour"), car("1.5 to 2.5 hours")], minutes: 240 },
    { from: "Manila", legs: [fly("Cagayan de Oro", "1.5 hours"), car("1.5 to 2.5 hours")], minutes: 270 },
    { from: "Davao", legs: [car("5 to 7 hours")], minutes: 360 },
  ],
  marilog: [
    { from: "Davao", legs: [car("1.5 to 2.5 hours")], minutes: 120 },
    { from: "Cebu", legs: [fly("Davao", "1 hour 15 minutes"), car("1.5 to 2.5 hours")], minutes: 255 },
    { from: "Manila", legs: [fly("Davao", "2 hours"), car("1.5 to 2.5 hours")], minutes: 300 },
    { from: "Cagayan de Oro", legs: [car("5 to 7 hours")], minutes: 360 },
  ],
};

export const routeFrom = (area: Area, city: DepartureCity): Route | undefined =>
  routes[area.id]?.find((r) => r.from === city);

/** "About 2 hours by car" · "Fly to Cebu (about 1.5 hours), then about 3 to 4 hours by car" */
export function describeRoute(route: Route): string {
  const parts = route.legs.map((l) => {
    if (l.by === "flight") return `fly to ${l.to} (about ${l.time})`;
    if (l.by === "ferry") return `take the fast ferry to ${l.to} (about ${l.time})`;
    return `about ${l.time} by ${l.by}`;
  });
  const text = parts.join(", then ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* ---------- Trip length (9 Dec 2026): the home page "How far do you want to go?" finder ---------- */

/**
 * Three trip lengths, worked out from the routes above. A trip with a flight is "A flight away". Otherwise it is
 * "Under 3 hours" up to about 3 hours door to door (180 minutes; Nasugbu's "about 3 hours" counts), and "Half a day"
 * beyond that (the longest road or ferry trip listed is about 6 to 7 hours).
 */
export const tripLengths = [
  { id: "near", label: "Under 3 hours", phrase: "in under 3 hours" },
  { id: "half-day", label: "Half a day", phrase: "in half a day" },
  { id: "flight", label: "A flight away", phrase: "with a flight" },
] as const;
export type TripLength = (typeof tripLengths)[number]["id"];

export function tripLengthOf(route: Route): TripLength {
  if (route.legs.some((l) => l.by === "flight")) return "flight";
  return route.minutes <= 180 ? "near" : "half-day";
}

/**
 * The quickest trip to an area from `city` (any listed city when left out) that fits `length` (any when left out),
 * or undefined when there is none.
 */
export function tripFor(area: Area, city?: DepartureCity, length?: TripLength): Route | undefined {
  return (routes[area.id] ?? [])
    .filter((r) => (!city || r.from === city) && (!length || tripLengthOf(r) === length))
    .sort((a, b) => a.minutes - b.minutes)[0];
}
