import { PhotoSlot } from "@/components/ui/Slots";

const shots = ["the bed", "inside the cabin", "the cabin from outside", "the cabin on its site"];

/** Labelled interior and exterior slots (01-brand-kit §5 shot list): 2 across on phone, 4 on desktop. */
export function CabinPhotos() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {shots.map((label) => (
        <li key={label}>
          <PhotoSlot label={label} ratio="4/5" />
        </li>
      ))}
    </ul>
  );
}
