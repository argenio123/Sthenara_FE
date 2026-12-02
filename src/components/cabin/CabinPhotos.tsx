import type { ImageKey } from "@/content/images";
import { PhotoSlot } from "@/components/ui/Slots";
import { PhotoGallery } from "./PhotoGallery";

/**
 * Each concept image appears once on the page; a shot with no matching image keeps its
 * "Photo to come" slot rather than repeating one.
 */
const shots: { label: string; image?: ImageKey }[] = [
  { label: "the bed", image: "interior" },
  { label: "inside the cabin, kitchenette", image: "kitchenette" },
  { label: "the cabin from outside", image: "exterior" },
  { label: "the cabin on its site", image: "hero" },
];

/**
 * Labelled interior and exterior shots (01-brand-kit §5 shot list) as a gallery with a
 * position counter. The slides render here on the server, each with its own
 * "Concept image" caption from PhotoSlot; PhotoGallery only switches between them.
 */
export function CabinPhotos() {
  return (
    <PhotoGallery
      label="Cabin photos"
      slides={shots.map(({ label, image }) => ({
        label,
        node: (
          <PhotoSlot
            label={label}
            ratio="4/5"
            image={image}
            sizes="(min-width: 480px) 448px, calc(100vw - 2rem)"
          />
        ),
      }))}
    />
  );
}
