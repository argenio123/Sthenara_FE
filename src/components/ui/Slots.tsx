import Image from "next/image";
import { conceptImages, type ImageKey } from "@/content/images";
import { site } from "@/content/site";
import { isKnown, type Fact } from "@/content/types";
import { FactText } from "./ToConfirm";

type PhotoSlotProps = {
  label: string;
  ratio?: string;
  className?: string;
  /** A concept image for this slot; without one, the dashed "Photo to come" slot shows. */
  image?: ImageKey;
  /** The rendered width at each breakpoint, for the srcset (next/image `sizes`). */
  sizes?: string;
  /** Home hero only: the one LCP image above the fold (Next 16 `preload`, which replaced `priority`). */
  preload?: boolean;
};

/**
 * No real photographs exist yet (01-brand-kit §5). With `image`, a concept image captioned
 * "Concept image: <label>"; without, a labelled slot. Never taller than the phone screen.
 */
export function PhotoSlot({ label, ratio = "16/9", className = "", image, sizes = "100vw", preload = false }: PhotoSlotProps) {
  if (image) {
    const img = conceptImages[image];
    return (
      <figure
        style={{ aspectRatio: ratio }}
        className={`relative max-h-[85svh] w-full overflow-hidden rounded-lg bg-tide ${className}`}
      >
        <Image src={img.src} alt={img.alt} fill sizes={sizes} preload={preload} className="object-cover" />
        <figcaption className="absolute bottom-2 left-2 right-2 w-fit rounded bg-basalt/80 px-2 py-1 text-xs text-shell">
          Concept image: {label}
        </figcaption>
      </figure>
    );
  }
  return (
    <div
      role="img"
      aria-label={`Photo to come: ${label}`}
      style={{ aspectRatio: ratio }}
      className={`flex w-full items-end rounded-lg border border-dashed border-slate/50 bg-tide p-4 ${className}`}
    >
      <span className="text-sm text-slate">Photo to come: {label}</span>
    </div>
  );
}

/** Approximate area before booking, exact spot after (05 §6 benchmark pattern). */
export function MapSlot({ area, id = "map" }: { area: Fact<string>; id?: string }) {
  return (
    <div id={id} className="rounded-lg border border-slate/40 bg-white p-5">
      <p className="label-caps text-terrace">Approximate area</p>
      <p className="mt-2">
        <FactText fact={area} />
      </p>
      <div aria-hidden="true" className="mt-4 h-40 rounded-md border border-dashed border-slate/40 bg-tide" />
      <p className="mt-3 text-sm text-slate">
        The map shows the general area.{" "}
        {isKnown(site.policies.exactLocation) ? (
          site.policies.exactLocation.value
        ) : (
          <FactText fact={site.policies.exactLocation} />
        )}
      </p>
    </div>
  );
}
