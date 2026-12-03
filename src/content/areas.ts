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

export type Area = {
  /** 1-based number shown on the map marker and the card. */
  n: number;
  id: string;
  name: string;
  province: string;
  region: Region;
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

export const areas: Area[] = [
  {
    n: 1, id: "tanay", name: "Tanay Ridge", province: "Rizal", region: "Luzon", from: "Manila", drive: "2 hours",
    sentence: "A grassy ridge above the clouds, near Daranak Falls and the Masungi trails.",
    lat: 14.56, lng: 121.37, radius: 6000, image: "07", status: "open", slug: "first-site",
    weather: "Cool mornings, 18–28°C", near: "Near Tanay, Rizal",
  },
  {
    n: 2, id: "itogon", name: "Itogon Pines", province: "Benguet", region: "Luzon", from: "Manila", drive: "5 to 6 hours",
    sentence: "Pine forest in the Cordillera, cool all year, a short drive past Baguio.",
    lat: 16.36, lng: 120.68, radius: 7000, image: "19", status: "planned", slug: "itogon-pines",
    weather: "Cool all year, about 14–24°C", near: "Near Itogon, Benguet",
  },
  {
    n: 3, id: "nasugbu", name: "Nasugbu Cove", province: "Batangas", region: "Luzon", from: "Manila", drive: "3 hours",
    sentence: "A grassy slope over a quiet bay on the western Batangas coast.",
    lat: 14.07, lng: 120.63, radius: 7000, image: "04", status: "planned", slug: "nasugbu-cove",
    weather: "Warm and breezy, about 24–32°C", near: "Near Nasugbu, Batangas",
  },
  {
    n: 4, id: "liwliwa", name: "Liwliwa Headland", province: "Zambales", region: "Luzon", from: "Manila", drive: "4 hours",
    sentence: "Surf beach and headlands on the Zambales coast, west of the Pampanga plains.",
    lat: 15.09, lng: 120.05, radius: 7000, image: "22", status: "planned", slug: "liwliwa-headland",
    weather: "Hot and dry from December to May, about 24–33°C", near: "Near San Felipe, Zambales",
  },
  {
    n: 5, id: "baler", name: "Baler Shore", province: "Aurora", region: "Luzon", from: "Manila", drive: "5 to 6 hours",
    sentence: "A palm-lined Pacific shore below the Sierra Madre.",
    lat: 15.76, lng: 121.56, radius: 7000, image: "16", status: "planned", slug: "baler-shore",
    weather: "Warm, with rain most of the year, about 23–32°C", near: "Near Baler, Aurora",
  },
  {
    n: 6, id: "el-nido", name: "El Nido Lagoon", province: "Palawan", region: "Luzon", from: "Puerto Princesa", drive: "5 hours",
    sentence: "Limestone cliffs and turquoise water in northern Palawan.",
    lat: 11.2, lng: 119.41, radius: 8000, image: "29", status: "planned", slug: "el-nido-lagoon",
    weather: "Warm all year, about 25–32°C", near: "Near El Nido, Palawan",
  },
  {
    n: 7, id: "osmena", name: "Osmeña Peak Highlands", province: "Cebu", region: "Visayas", from: "Cebu City", drive: "3 hours",
    sentence: "Grassy highland peaks in southern Cebu, with sunsets over the Tañon Strait.",
    lat: 9.83, lng: 123.46, radius: 6000, image: "13", status: "planned", slug: "osmena-peak",
    weather: "Cooler than the coast, about 18–27°C", near: "Near Dalaguete, Cebu",
  },
  {
    n: 8, id: "bilar", name: "Bilar Forest", province: "Bohol", region: "Visayas", from: "Tagbilaran", drive: "1 hour",
    sentence: "Rainforest edge in central Bohol, on the way to the Chocolate Hills.",
    lat: 9.71, lng: 124.1, radius: 6000, image: "23", status: "planned", slug: "bilar-forest",
    weather: "Warm and humid under the trees, about 22–30°C", near: "Near Bilar, Bohol",
  },
  {
    n: 9, id: "dahilayan", name: "Dahilayan Pasture", province: "Bukidnon", region: "Mindanao", from: "Cagayan de Oro", drive: "1.5 hours",
    sentence: "Open highland pasture below Mount Kitanglad, cool nights all year.",
    lat: 8.22, lng: 124.85, radius: 7000, image: "26", status: "planned", slug: "dahilayan-pasture",
    weather: "Cool nights, about 14–25°C", near: "Near Manolo Fortich, Bukidnon",
  },
  {
    n: 10, id: "marilog", name: "Marilog Highlands", province: "Davao del Sur", region: "Mindanao", from: "Davao City", drive: "2 hours",
    sentence: "Misty forest in the uplands of Davao City.",
    lat: 7.45, lng: 125.27, radius: 7000, image: "30", status: "planned", slug: "marilog-highlands",
    weather: "Mild and misty, about 17–27°C", near: "Near Marilog, Davao City",
  },
];

export const areaImage = (id: string) => `/images/concept/towable-gallery/towable-${id}.webp`;

export const areaBySlug = (slug: string) => areas.find((a) => a.slug === slug);
