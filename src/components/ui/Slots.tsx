import Image from "next/image";
import { conceptImages, type ImageKey } from "@/content/images";
import { site } from "@/content/site";
import type { Fact } from "@/content/types";
import { FactText } from "./ToConfirm";
import type { Area } from "@/content/areas";
import { AreaMap } from "@/components/locations/AreaMap";
import { CROP, photoFocusStyle, type PhotoShape } from "@/lib/photoStyle";

type PhotoSlotProps = {
  label: string;
  ratio?: string;
  /** The site-wide crop for this kind of slot (src/lib/photoStyle.ts); it replaces `ratio`. */
  shape?: PhotoShape;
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
export function PhotoSlot({ label, ratio = "16/9", shape, className = "", image, sizes = "100vw", preload = false }: PhotoSlotProps) {
  const shapeStyle = shape ? undefined : { aspectRatio: ratio };
  const shapeClass = shape ? CROP[shape] : "";
  if (image) {
    const img = conceptImages[image];
    return (
      <figure
        style={shapeStyle}
        className={`zoom-img relative max-h-[85svh] w-full overflow-hidden rounded-lg bg-tide ${shapeClass} ${className}`}
      >
        <Image
          src={img.src}
          alt={img.alt}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover"
          style={shape ? photoFocusStyle(img.src, shape) : undefined}
        />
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
      style={shapeStyle}
      className={`flex w-full items-end rounded-lg border border-dashed border-slate/50 bg-tide p-4 ${shapeClass} ${className}`}
    >
      <span className="text-sm text-slate">Photo to come: {label}</span>
    </div>
  );
}

type MapDrawing = { src: string; alt: string; width: number; height: number };

/**
 * Approximate area before booking, exact spot after (05 §6 benchmark pattern).
 * With `map`, a drawn approximate-area map (a shaded area, never a pin), labelled
 * "Sample map" because it is a drawing of a sample area. Without one, a labelled
 * "Map to come" box, so nothing claims a map that is not there.
 */
export function MapSlot({ area, id = "map", map, live }: { area: Fact<string>; id?: string; map?: MapDrawing; live?: Area }) {
  return (
    <div id={id} className="rounded-lg border border-slate/40 bg-white p-5">
      <p className="label-caps text-terrace">General area</p>
      <p className="mt-2">
        <FactText fact={area} />
      </p>
      {live ? (
        <figure className="mt-4">
          {/* Real map (3 Dec 2026): the area as a shaded circle, never the exact spot. */}
          <div className="h-80 sm:h-[26rem]">
            <AreaMap areas={[live]} mode="site" label={`Map of the general area of ${live.name}. The exact spot is not shown.`} />
          </div>
          <figcaption className="mt-3 text-sm text-slate">
            General area only. <FactText fact={site.policies.exactLocation} />
          </figcaption>
        </figure>
      ) : map ? (
        <figure className="mt-4">
          <div className="relative">
            <Image
              src={map.src}
              alt={map.alt}
              width={map.width}
              height={map.height}
              unoptimized
              style={{ aspectRatio: `${map.width} / ${map.height}` }}
              className="h-auto w-full rounded-md border border-slate/30 bg-shell"
            />
            <span className="absolute bottom-2 left-2 rounded bg-basalt/80 px-2 py-1 text-xs text-shell">Not to scale</span>
          </div>
          <figcaption className="mt-3 text-sm text-slate">
            General area only. <FactText fact={site.policies.exactLocation} />
          </figcaption>
        </figure>
      ) : (
        <>
          <div className="mt-4 flex h-40 items-end rounded-md border border-dashed border-slate/40 bg-tide p-4">
            <span className="text-sm text-slate">Map to come</span>
          </div>
          <p className="mt-3 text-sm text-slate">
            <FactText fact={site.policies.exactLocation} />
          </p>
        </>
      )}
    </div>
  );
}
