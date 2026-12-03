/**
 * Cabin types (3 Dec 2026), one page each at /the-cabin/<slug>, as the top benchmark sites give each unit
 * type (cabin, tent or room) its own page (soldoc/benchmark, card "Cabin and room pages").
 *
 * Every Sthenara cabin is a timber cabin built on a road trailer, on wheels, and towed by a pickup or light
 * truck (owner, 1 and 3 Dec 2026). The types differ in shape, size and sleeping layout.
 *
 * SAMPLES, NOT FACTS (decision 4, cabin spec): names, sizes, weights, beds and rates are planned designs drafted
 * from the concept images, to be replaced by the supplier's figures. The supplier is never named. Images are
 * concept images from the towable gallery and are always captioned as concepts.
 */
export type CabinType = {
  slug: string;
  name: string;
  /** One line under the name. */
  tagline: string;
  sleeps: string;
  /** Short form for cards: "2 guests". */
  guests: string;
  beds: string;
  areaSqm: number;
  /** Trailer length × width in metres. */
  lengthM: number;
  widthM: number;
  axles: number;
  /** Weight when empty, in tonnes. */
  weightT: number;
  towedBy: string;
  bathroom: string;
  kitchen: string;
  cooling: string;
  /** 3-5 short points that set this type apart. */
  highlights: string[];
  /** Nightly rate for 2 (sample, decision 5). */
  rate: number;
  /** Towable concept image ids; the first is the hero. */
  images: string[];
  /** Location page slugs (src/content/areas.ts) where this type stands. */
  sites: string[];
  plan: FloorPlan;
};

/**
 * Floor plan of one cabin type, in metres along the cabin's length (x = 0 at the bed end, the tow bar at the
 * far end). Each type has its own layout and feature, so no two plans look alike (owner, 3 Dec 2026).
 */
export type Zone =
  | { kind: "bed"; from: number; to: number; bed: "queen" | "double" }
  | { kind: "living"; from: number; to: number; item: "bench" | "table" | "daybed"; label: string }
  | { kind: "kitchen"; from: number; to: number; burners: boolean; label: string }
  | { kind: "bath"; from: number; to: number };

export type FloorPlan = {
  zones: Zone[];
  /** Door: x position of its centre, and the long wall it sits in. */
  door: { at: number; side: "top" | "bottom" };
  /** Deck outside the door: length along the wall. */
  deck: number;
  /** Ordinary windows: [from, to] on a long wall. */
  windows: { side: "top" | "bottom"; from: number; to: number }[];
  /** Glass wall on a long wall or the bed-end wall. */
  glass?: { side: "top" | "bottom" | "end"; from?: number; to?: number };
  /** Round porthole on the bed-end wall. */
  porthole?: boolean;
  /** Sleeping loft above part of the cabin, with a ladder at `ladder`. */
  loft?: { from: number; to: number; ladder: number };
  /** Axle centres from the bed end, in metres. */
  axles: number[];
};

/** Hitched-to-a-pickup concept images, used in every "On wheels" section. */
export const towImages = ["17", "24"] as const;

export const cabinTypes: CabinType[] = [
  {
    slug: "gable",
    name: "Gable",
    tagline: "The classic Sthenara cabin: a pitched roof, a big window by the bed, and a deck for the grill.",
    sleeps: "2 guests, up to 4 with floor mattresses",
    guests: "2 guests",
    beds: "1 queen bed",
    areaSqm: 20,
    lengthM: 6.0,
    widthM: 2.5,
    axles: 2,
    weightT: 3.0,
    towedBy: "A pickup truck with a 3.5-tonne towing rating",
    bathroom: "Private toilet and hot shower",
    kitchen: "Kitchenette with a 2-burner stove, small fridge and kettle",
    cooling: "Aircon",
    highlights: ["Window beside the bed", "Covered deck with a charcoal grill", "Room for 2 floor mattresses", "Our most-placed cabin"],
    rate: 5000,
    images: ["02", "10", "07", "17"],
    sites: ["first-site", "itogon-pines", "dahilayan-pasture"],
    plan: {
      zones: [
        { kind: "bed", from: 0, to: 2.3, bed: "queen" },
        { kind: "kitchen", from: 2.3, to: 4.7, burners: true, label: "Kitchenette" },
        { kind: "bath", from: 4.7, to: 6.0 },
      ],
      door: { at: 3.5, side: "bottom" },
      deck: 2.4,
      windows: [{ side: "top", from: 0.5, to: 1.8 }, { side: "bottom", from: 0.4, to: 1.6 }],
      axles: [2.6, 3.4],
    },
  },
  {
    slug: "panorama",
    name: "Panorama",
    tagline: "A slanted roof over a wall of glass, so the view fills the room from the bed.",
    sleeps: "2 guests",
    guests: "2 guests",
    beds: "1 queen bed facing the glass wall",
    areaSqm: 22,
    lengthM: 7.2,
    widthM: 2.5,
    axles: 2,
    weightT: 3.2,
    towedBy: "A pickup truck with a 3.5-tonne towing rating",
    bathroom: "Private toilet and rain shower",
    kitchen: "Kitchenette with a 2-burner stove, small fridge and kettle",
    cooling: "Aircon",
    highlights: ["Floor-to-ceiling glass on the view side", "Blackout curtains", "Bench seat at the window", "Best for sunrise and sunset sites"],
    rate: 6000,
    images: ["11", "01", "16", "26"],
    sites: ["first-site", "nasugbu-cove", "baler-shore", "el-nido-lagoon"],
    plan: {
      zones: [
        { kind: "bed", from: 0, to: 2.4, bed: "queen" },
        { kind: "living", from: 2.4, to: 4.3, item: "bench", label: "Window bench" },
        { kind: "kitchen", from: 4.3, to: 5.9, burners: true, label: "Kitchenette" },
        { kind: "bath", from: 5.9, to: 7.2 },
      ],
      door: { at: 5.1, side: "bottom" },
      deck: 1.8,
      windows: [{ side: "top", from: 4.5, to: 5.5 }],
      glass: { side: "bottom", from: 0.1, to: 4.3 },
      axles: [3.2, 4.0],
    },
  },
  {
    slug: "barrel",
    name: "Barrel",
    tagline: "A curved timber roof and a round window: our smallest, cosiest cabin, made for rain on the roof.",
    sleeps: "2 guests",
    guests: "2 guests",
    beds: "1 double bed under the curved roof",
    areaSqm: 16,
    lengthM: 5.4,
    widthM: 2.4,
    axles: 2,
    weightT: 2.6,
    towedBy: "A pickup truck",
    bathroom: "Private toilet and hot shower",
    kitchen: "Kettle, small fridge and an outdoor grill",
    cooling: "Ceiling fan (cool sites only)",
    highlights: ["Curved roof, round porthole window", "Smallest and lightest: reaches forest and river sites", "Fan instead of aircon, for cool upland sites"],
    rate: 4500,
    images: ["14", "23", "28"],
    sites: ["itogon-pines", "osmena-peak", "bilar-forest", "marilog-highlands"],
    plan: {
      zones: [
        { kind: "bed", from: 0, to: 2.1, bed: "double" },
        { kind: "kitchen", from: 2.1, to: 4.1, burners: false, label: "Kettle and fridge" },
        { kind: "bath", from: 4.1, to: 5.4 },
      ],
      door: { at: 3.1, side: "bottom" },
      deck: 1.6,
      windows: [{ side: "top", from: 2.4, to: 3.4 }],
      porthole: true,
      axles: [2.3, 3.0],
    },
  },
  {
    slug: "loft",
    name: "Loft",
    tagline: "A glass gable end and a sleeping loft: room for a family or a small barkada.",
    sleeps: "4 guests",
    guests: "4 guests",
    beds: "1 queen bed below, 1 double bed in the loft",
    areaSqm: 24,
    lengthM: 7.8,
    widthM: 2.55,
    axles: 2,
    weightT: 3.6,
    towedBy: "A light truck (over 3.5 tonnes, so not a pickup)",
    bathroom: "Private toilet and hot shower",
    kitchen: "Full kitchenette with a 2-burner stove, fridge, sink and dining table for 4",
    cooling: "Aircon",
    highlights: ["Glass gable end with a view from the loft", "Ladder to the loft (not for small children alone)", "Dining table for 4", "Our longest frame, on heavy-duty axles"],
    rate: 7000,
    images: ["05", "24", "27", "29"],
    sites: ["nasugbu-cove", "el-nido-lagoon", "dahilayan-pasture"],
    plan: {
      zones: [
        { kind: "bed", from: 0, to: 2.3, bed: "queen" },
        { kind: "living", from: 2.3, to: 4.3, item: "table", label: "Dining for 4" },
        { kind: "kitchen", from: 4.3, to: 6.3, burners: true, label: "Kitchenette" },
        { kind: "bath", from: 6.3, to: 7.8 },
      ],
      door: { at: 3.3, side: "bottom" },
      deck: 2.6,
      windows: [{ side: "top", from: 4.6, to: 5.8 }],
      glass: { side: "end" },
      loft: { from: 0, to: 2.6, ladder: 2.45 },
      axles: [3.4, 4.3],
    },
  },
  {
    slug: "basalt",
    name: "Basalt",
    tagline: "A black, modern box with one long window: simple, quiet and built for wind and sun.",
    sleeps: "2 guests, a third on the daybed",
    guests: "2-3 guests",
    beds: "1 queen bed and 1 daybed",
    areaSqm: 20,
    lengthM: 6.6,
    widthM: 2.5,
    axles: 2,
    weightT: 3.1,
    towedBy: "A pickup truck with a 3.5-tonne towing rating",
    bathroom: "Private toilet and hot shower",
    kitchen: "Kitchenette with a 2-burner stove, small fridge and kettle",
    cooling: "Aircon",
    highlights: ["Charred-black timber outside, pale wood inside", "Daybed for a third guest", "Long window at eye level", "Made for exposed coast and headland sites"],
    rate: 5500,
    images: ["09", "22", "25", "30"],
    sites: ["liwliwa-headland", "osmena-peak", "marilog-highlands"],
    plan: {
      zones: [
        { kind: "bed", from: 0, to: 2.3, bed: "queen" },
        { kind: "living", from: 2.3, to: 4.0, item: "daybed", label: "Daybed" },
        { kind: "kitchen", from: 4.0, to: 5.3, burners: true, label: "Kitchenette" },
        { kind: "bath", from: 5.3, to: 6.6 },
      ],
      door: { at: 4.65, side: "bottom" },
      deck: 1.8,
      windows: [{ side: "top", from: 0.4, to: 3.8 }],
      axles: [2.9, 3.7],
    },
  },
];

export const getCabinType = (slug: string) => cabinTypes.find((c) => c.slug === slug);
export const cabinImage = (id: string) => `/images/concept/towable-gallery/towable-${id}.webp`;
