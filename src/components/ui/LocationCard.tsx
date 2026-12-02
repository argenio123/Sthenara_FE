import type { ImageKey } from "@/content/images";
import type { Location } from "@/content/site";
import { Button } from "./Button";
import { StatLine } from "./Facts";
import { PhotoSlot } from "./Slots";
import { FactText } from "./ToConfirm";
import { capitalize } from "@/lib/format";
import { SiteName } from "@/components/locations/SiteName";

/**
 * Neutral captions per concept image: they say what the picture shows and never call it
 * this site or a Sthenara site (02-voice-rules §6 rule 9).
 */
const captions: Record<ImageKey, string> = {
  hero: "a cabin on a highland ridge",
  interior: "a bed by a window in the rain",
  coast: "a cabin among palms by a beach",
  exterior: "a timber cabin with a small deck",
  towable: "a cabin on a trailer",
  kitchenette: "a small cabin kitchenette",
};

/**
 * Card order: area label → name → drive time → stat line → season dates → sentence → action
 * (01-brand-kit U4). The sentence starts with the drive time and two things nearby
 * (benchmark card "Place cards"). `image` defaults to the highland concept image (the
 * sample first site is a highland ridge); pass another where the page already shows that one.
 */
export function LocationCard({ location, image = "hero" }: { location: Location; image?: ImageKey }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-slate/30 bg-white">
      <PhotoSlot
        label={captions[image]}
        ratio="4/3"
        className="rounded-none border-0"
        image={image}
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
      />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="label-caps text-terrace">
          <FactText fact={location.area} />
        </p>
        <h3 className="text-2xl">
          <SiteName location={location} chipClassName="text-sm" />
        </h3>
        <p className="font-semibold">
          <FactText fact={location.driveFromManila} format={capitalize} />
        </p>
        <StatLine cabins={location.cabins} from={location.fromRate} sleeps={location.sleeps} />
        <p className="text-sm text-slate">
          <FactText fact={location.seasonDates} />
        </p>
        <p className="text-basalt">
          <FactText fact={location.sentence} />
        </p>
        <div className="mt-auto pt-3">
          <Button href={`/locations/${location.slug}`} variant="secondary">
            See the site
          </Button>
        </div>
      </div>
    </article>
  );
}
