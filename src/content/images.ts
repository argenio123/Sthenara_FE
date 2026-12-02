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
    alt: "A dark timber tiny cabin on a two-axle trailer with a visible tow hitch on a grassy ridge above a sea of clouds at first light.",
    width: 1448,
    height: 1086,
  },
  interior: {
    src: "/images/concept/interior-window-rain.jpg",
    alt: "A made bed in front of a wide window looking out on rice terraces in the rain.",
    width: 1280,
    height: 1600,
  },
  coast: {
    src: "/images/concept/coast-blue-hour-towable.webp",
    alt: "A timber tiny cabin on a two-axle trailer with a tow bar beside coconut palms and a beach at blue hour.",
    width: 1254,
    height: 1254,
  },
  exterior: {
    src: "/images/concept/cabin-exterior-towable.webp",
    alt: "A dark timber tiny cabin on a two-axle trailer with visible wheels and a tow hitch in warm tropical light.",
    width: 1122,
    height: 1402,
  },
  /** Regenerated 2 Dec 2026 in Philippine scenery (owner request). A concept image: never caption it as a Sthenara site. */
  towable: {
    src: "/images/concept/cabin-towable-ph.jpg",
    alt: "A small timber cabin on a two-axle trailer, hitched to an SUV on a provincial road beside rice fields and coconut palms.",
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
