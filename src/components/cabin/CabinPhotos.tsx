import type { ImageKey } from "@/content/images";
import { PhotoSlot } from "@/components/ui/Slots";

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

/** Labelled interior and exterior shots (01-brand-kit §5 shot list): 2 across on phone, 4 on desktop. */
export function CabinPhotos() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {shots.map(({ label, image }) => (
        <li key={label}>
          <PhotoSlot
            label={label}
            ratio="4/5"
            image={image}
            sizes="(min-width: 1152px) 264px, (min-width: 1024px) 25vw, 50vw"
          />
        </li>
      ))}
    </ul>
  );
}
