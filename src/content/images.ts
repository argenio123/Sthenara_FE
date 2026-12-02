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
    src: "/images/concept/hero-highland-dawn.jpg",
    alt: "A small dark timber cabin on a grassy ridge above a sea of clouds at first light.",
    width: 1600,
    height: 1200,
  },
  interior: {
    src: "/images/concept/interior-window-rain.jpg",
    alt: "A made bed in front of a wide window looking out on rice terraces in the rain.",
    width: 1280,
    height: 1600,
  },
  coast: {
    src: "/images/concept/coast-blue-hour.jpg",
    alt: "A small timber cabin with lit windows among coconut palms behind a beach at blue hour.",
    width: 1600,
    height: 1600,
  },
  exterior: {
    src: "/images/concept/cabin-exterior.jpg",
    alt: "Close view of a cabin's dark board cladding, picture window and small deck in late-afternoon light.",
    width: 1280,
    height: 1600,
  },
  /** Not Philippine scenery: never caption it as a Sthenara site. */
  towable: {
    src: "/images/concept/cabin-towable.jpg",
    alt: "A small timber cabin on a two-axle trailer, hitched to an SUV, parked by a lake at sunset.",
    width: 1600,
    height: 1600,
  },
  kitchenette: {
    src: "/images/concept/interior-kitchenette.jpg",
    alt: "A compact kitchenette with a two-burner stove, small fridge and kettle under a window.",
    width: 1280,
    height: 1600,
  },
} as const satisfies Record<string, ConceptImage>;

export type ImageKey = keyof typeof conceptImages;
