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
      "Ridges and uplands where the air is cooler than the lowlands: Rizal above the clouds, the pine country of Benguet, the grassy peaks of southern Cebu and the uplands of Davao.",
    points: ["Cool nights; bring a jacket", "Sunrise and a sea of clouds on clear mornings", "Trails close by", "Rain and fog are part of it in the wet season"],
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
      "Headlands, coves and palm-lined shores, from the bays of Batangas and the surf of Zambales and Aurora to the lagoons of northern Palawan.",
    points: ["Sunsets over the water", "Swimming and surf nearby", "Wind and sun: shade on the deck", "Typhoon season can change plans; rebooking is free"],
    sites: ["nasugbu-cove", "liwliwa-headland", "baler-shore", "el-nido-lagoon"],
    cabins: ["panorama", "basalt", "loft"],
    hero: "16",
  },
  {
    key: "farm",
    slug: "farms-and-fields",
    title: "Farms and fields",
    short: "Open pasture and plantations, fresh produce from the next town.",
    intro:
      "Working land: highland pasture in Bukidnon, coconut groves, pineapple and banana fields, and cacao under the trees. Quiet, open and close to farm towns.",
    points: ["Wide open views", "Buy fresh produce nearby", "Farm sounds at dawn", "Easy roads for the last stretch"],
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
      "Forest edges, river banks and lake shores: the man-made forest of Bohol and the misty uplands of Davao, with water close by.",
    points: ["Shade all day", "River or lake within walking distance", "Insect screens on every window; repellent in the cabin", "Rain on the roof"],
    sites: ["bilar-forest", "marilog-highlands"],
    cabins: ["barrel", "gable"],
    hero: "14",
  },
  {
    key: "road",
    slug: "on-the-road",
    title: "On the road",
    short: "Why on wheels: a cabin can follow the season to the next site.",
    intro:
      "Every Sthenara cabin is built on its own road trailer. A licensed hauler tows it behind a pickup or light truck, sets it on levelling jacks and connects it, so a cabin can open a new site or follow the best season.",
    points: [
      "Towed by a pickup or light truck, never by guests",
      "Trailer registered with the LTO",
      "Set up on site in about 2 hours",
      "A cabin stays at least one season; we tell you by message if yours will move",
    ],
    sites: [],
    cabins: ["gable", "panorama", "barrel", "loft", "basalt"],
    hero: "17",
  },
];

export const getSetting = (slug: string) => settings.find((s) => s.slug === slug);
export const settingFor = (key: ConceptSetting) => settings.find((s) => s.key === key);
