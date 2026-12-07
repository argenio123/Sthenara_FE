import type { ConceptSetting } from "./images";

/**
 * Places a cabin on wheels can go (4 Dec 2026): one page per setting at /places/<slug>, opened from the home page's
 * concept strip. Each setting lists the Sthenara sites in it (src/content/areas.ts, all samples), the cabin types
 * that suit it (src/content/cabins.ts) and its concept images. Descriptions are general and true of the setting in
 * the Philippines; nothing here describes a real Sthenara site that the owner has not confirmed.
 */
export type Setting = {
  key: ConceptSetting;
  slug: string;
  title: string;
  /** One line for cards. */
  short: string;
  intro: string;
  /** What a stay there is like: 3-4 short points. */
  points: string[];
  /** Location page slugs (areas.ts). */
  sites: string[];
  /** Cabin type slugs (cabins.ts). */
  cabins: string[];
  /** Towable concept image id for the opening photo. */
  hero: string;
};

export const settings: Setting[] = [
  {
    key: "highland",
    slug: "highlands",
    title: "Highlands",
    short: "Cool mornings, pine and cloud, a ridge to watch the sunrise from.",
    intro:
      "High ridges and hills where the air is cooler than down below: Rizal above the clouds, the pine forests of Benguet, the grassy peaks of southern Cebu and the hills of Davao.",
    points: ["Cool nights, so bring a jacket", "Sunrise and a sea of clouds on clear mornings", "Trails close by", "Expect rain and fog in the rainy season"],
    sites: ["first-site", "itogon-pines", "osmena-peak", "marilog-highlands"],
    cabins: ["gable", "barrel"],
    hero: "07",
  },
  {
    key: "coast",
    slug: "coast",
    title: "Coast",
    short: "Sea air, a slope over a bay, and the sound of the waves at night.",
    intro:
      "Rocky points, small bays and beaches with palm trees, from the bays of Batangas and the surf of Zambales and Aurora to the lagoons of northern Palawan.",
    points: ["Sunsets over the water", "Swimming and surf nearby", "Wind and sun, with shade on the deck", "Typhoons can change plans, but moving your dates is free"],
    sites: ["nasugbu-cove", "liwliwa-headland", "baler-shore", "el-nido-lagoon"],
    cabins: ["panorama", "basalt", "loft"],
    hero: "16",
  },
  {
    key: "farm",
    slug: "farms-and-fields",
    title: "Farms and fields",
    short: "Open grassland and farms, with fresh farm food from the next town.",
    intro:
      "Real working farms: high grassland in Bukidnon, coconut groves, pineapple and banana fields, and cacao under the trees. Quiet, open and close to farm towns.",
    points: ["Wide open views", "Buy fresh farm food nearby", "Farm sounds at sunrise", "Easy roads for the last part of the drive"],
    sites: ["dahilayan-pasture"],
    cabins: ["gable", "loft"],
    hero: "26",
  },
  {
    key: "forest",
    slug: "forest-and-water",
    title: "Forest and water",
    short: "Shade, birdsong and a river or lake a short walk away.",
    intro:
      "The edges of forests, river banks and lake shores: the planted forest of Bohol and the misty hills of Davao, with water close by.",
    points: ["Shade all day", "River or lake within walking distance", "Bug screens on every window, and bug repellent in the cabin", "Rain on the roof"],
    sites: ["bilar-forest", "marilog-highlands"],
    cabins: ["barrel", "gable"],
    hero: "14",
  },
  {
    key: "road",
    slug: "on-the-road",
    title: "On the road",
    short: "Why wheels? A cabin can move to the next site when the season changes.",
    intro:
      "Every Sthenara cabin is built on its own road trailer. A licensed towing team pulls it with a pickup or light truck, sets it level on jacks and hooks it up. So a cabin can open a new site or move for the best season.",
    points: [
      "Towed by a pickup or light truck, never by guests",
      "Trailer registered with the LTO",
      "Set up on site in about 2 hours",
      "A cabin stays at least one season. If yours will move, we send you a message",
    ],
    sites: [],
    cabins: ["gable", "panorama", "barrel", "loft", "basalt"],
    hero: "17",
  },
];

export const getSetting = (slug: string) => settings.find((s) => s.slug === slug);
export const settingFor = (key: ConceptSetting) => settings.find((s) => s.key === key);
