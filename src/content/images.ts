/**
 * Concept images (01-brand-kit §5). No real photo of a Sthenara cabin or site exists,
 * so every image here is a concept image: PhotoSlot always captions it "Concept image",
 * and nothing may present it as the real cabin, site or view a guest gets.
 * Alt text says what is shown, nothing more.
 */
export type ConceptImage = {
  src: string;
  alt: string;
  /** Intrinsic pixel size of the file. */
  width: number;
  height: number;
};

export const conceptImages = {
  hero: {
    src: "/images/concept/hero-highland-towable.webp",
    alt: "A dark timber tiny cabin on a two-axle trailer with a tow hitch you can see, on a grassy ridge above a sea of clouds at dawn.",
    width: 1448,
    height: 1086,
  },
  interior: {
    src: "/images/concept/interior-window-rain.webp",
    alt: "A made bed in front of a wide window looking out on rice terraces in the rain.",
    width: 1280,
    height: 1600,
  },
  coast: {
    src: "/images/concept/coast-blue-hour-towable.webp",
    alt: "A timber tiny cabin on a two-axle trailer with a tow bar beside coconut palms and a beach at dusk.",
    width: 1254,
    height: 1254,
  },
  exterior: {
    src: "/images/concept/cabin-exterior-towable.webp",
    alt: "A dark timber tiny cabin on a two-axle trailer with its wheels and tow hitch showing, in warm tropical light.",
    width: 1122,
    height: 1402,
  },
  /** Regenerated 2 Dec 2026 in Philippine scenery (owner request). A concept image: never caption it as a Sthenara site. */
  towable: {
    src: "/images/concept/cabin-towable-ph.webp",
    alt: "A small timber cabin on a two-axle trailer, hooked to an SUV on a country road beside rice fields and coconut palms.",
    width: 1600,
    height: 1600,
  },
  kitchenette: {
    src: "/images/concept/interior-kitchenette.webp",
    alt: "A small kitchenette with a two-burner stove, small fridge and kettle under a window.",
    width: 1280,
    height: 1600,
  },
} as const satisfies Record<string, ConceptImage>;

export type ImageKey = keyof typeof conceptImages;

/**
 * Towable cabin concept gallery (added 2 Dec 2026, first used 3 Dec 2026).
 * Thirty AI concept images of small timber cabins on trailers in Philippine-style
 * settings. The cabin designs differ from one image to the next, so none of them may be
 * presented as the Sthenara cabin, a Sthenara site or a view a guest gets: every use
 * carries a "Concept" label (ConceptGallery, SceneryStrip).
 */
export type ConceptSetting = "highland" | "coast" | "farm" | "forest" | "road";

export const conceptSettings: { key: ConceptSetting; label: string }[] = [
  { key: "highland", label: "Highlands" },
  { key: "coast", label: "Coast" },
  { key: "farm", label: "Farms and fields" },
  { key: "forest", label: "Forest and water" },
  { key: "road", label: "On the road" },
];

export type TowableConcept = ConceptImage & { id: string; setting: ConceptSetting; caption: string };

const g = (
  n: number,
  setting: ConceptSetting,
  caption: string,
  alt: string,
  width: number,
  height: number,
): TowableConcept => {
  const id = String(n).padStart(2, "0");
  return { id, setting, caption, alt, width, height, src: `/images/concept/towable-gallery/towable-${id}.webp` };
};

export const towableConcepts: TowableConcept[] = [
  g(1, "highland", "Above the clouds at sunset", "A dark timber cabin on a two-axle trailer on a grassy ridge, a sea of clouds and a setting sun behind it.", 1536, 1024),
  g(2, "highland", "Rice terraces in the mist", "A timber cabin with a gable roof on a trailer beside misty rice terraces.", 1122, 1402),
  g(3, "farm", "Under coconut palms", "A dark cabin with a V-shaped roof and wide windows on a trailer among coconut trees in the sun.", 1536, 1024),
  g(4, "coast", "Over a bay with an island", "A timber cabin on a trailer on a grassy slope looking over a bay with a small island.", 1536, 1024),
  g(5, "coast", "Cliff at dusk", "A timber cabin with a glass end wall on a trailer on a cliff above the sea at dusk.", 1122, 1402),
  g(6, "farm", "Cacao trees after rain", "A black cabin with high windows on a trailer among cacao trees on wet ground.", 1122, 1402),
  g(7, "highland", "Coffee slopes at sunrise", "A timber cabin with a long window on a trailer among coffee plants on misty hills at sunrise.", 1600, 900),
  g(8, "forest", "In a bamboo grove", "A timber cabin with a curved roof and a round window on a three-axle trailer in a bamboo grove.", 1199, 1312),
  g(9, "farm", "By the sugarcane", "A dark cabin with a split roof and two tall windows on a trailer beside sugarcane fields.", 1600, 900),
  g(10, "farm", "Pineapple field", "A timber cabin with a gable roof on a trailer at the edge of a pineapple field with palms behind.", 1122, 1402),
  g(11, "highland", "Green hills, glass corner", "A cabin with a glass corner and a flat roof on a trailer on a lawn facing green hills.", 1536, 1024),
  g(12, "farm", "Among fruit trees", "A small dark cabin with a gable roof on a trailer among fruit trees in warm light.", 1122, 1402),
  g(13, "highland", "Grassland at sunset", "A long dark cabin with a strip window on a trailer in dry grassland at sunset.", 1600, 900),
  g(14, "forest", "Beside a river", "A timber cabin with a curved roof on a trailer on a gravel bank beside a rocky river.", 1536, 1024),
  g(15, "forest", "On gravel at dusk", "A small dark cabin on a trailer on a patch of gravel among trees at dusk, lit from inside.", 1122, 1402),
  g(16, "coast", "Beach with palm trees", "A timber cabin with a glass end wall on a trailer by a beach lined with palm trees.", 1536, 1024),
  g(17, "road", "Towed past rice fields", "A timber cabin on a trailer hooked to a green pickup on a road beside rice fields and mountains.", 1600, 900),
  g(18, "highland", "Below a volcano", "A black cabin with an angled roof on a trailer on dark ground, a cone-shaped volcano in the distance.", 1600, 900),
  g(19, "highland", "Among pine trees", "A timber cabin with a large window on a trailer among pine trees, mountains at dusk behind.", 1199, 1312),
  g(20, "farm", "Banana plants in the rain", "A dark cabin with a porch roof on a trailer among banana plants, reflected in a puddle.", 1122, 1402),
  g(21, "forest", "Open spot in the forest", "A timber cabin with a zigzag roof on a trailer in a sunny open spot in the forest.", 1122, 1402),
  g(22, "coast", "High point over the sea", "A black cabin with a wide window on a trailer on a grassy point high above the sea.", 1600, 900),
  g(23, "forest", "Rainforest edge", "A timber cabin with a curved roof on a trailer at the edge of a misty rainforest.", 1122, 1402),
  g(24, "road", "Hooked up on a farm road", "A timber cabin with a glass end wall on a trailer hooked to a silver pickup on a farm road.", 1122, 1402),
  g(25, "farm", "By the rice paddies", "A black flat-roofed cabin on a trailer on gravel beside rice paddies.", 1199, 1312),
  g(26, "farm", "Grassland with cattle", "A long timber cabin with two wide windows on a trailer in a grass field, cattle and hills behind.", 1536, 1024),
  g(27, "forest", "Under a big tree", "A dark cabin with a glass end wall and small steps on a trailer under a large tree in late-afternoon light.", 1122, 1402),
  g(28, "forest", "Pebbles by a lake", "A timber cabin with a curved roof on a trailer on a pebble shore beside a calm lake.", 1536, 1024),
  g(29, "coast", "Lagoon and limestone cliffs", "A timber cabin with a glass end wall on a trailer above a blue-green lagoon between limestone cliffs.", 1536, 1024),
  g(30, "forest", "Misty rainforest", "A black cabin with a gable roof on a trailer in a misty rainforest.", 1122, 1402),
];
