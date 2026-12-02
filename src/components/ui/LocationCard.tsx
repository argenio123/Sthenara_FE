import type { Location } from "@/content/site";
import { Button } from "./Button";
import { StatLine } from "./Facts";
import { PhotoSlot } from "./Slots";
import { FactText } from "./ToConfirm";
import { SiteName } from "@/components/locations/SiteName";

/** Card order: area label → name → drive time → stat line → sentence → action (01-brand-kit U4). */
export function LocationCard({ location }: { location: Location }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-slate/30 bg-white">
      <PhotoSlot label="the cabin at this site" ratio="4/3" className="rounded-none border-0" />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="label-caps text-terrace">
          <FactText fact={location.area} />
        </p>
        <h3 className="text-2xl">
          <SiteName location={location} chipClassName="text-sm" />
        </h3>
        <p className="font-semibold">
          <FactText fact={location.driveFromManila} />
        </p>
        <StatLine cabins={location.cabins} from={location.fromRate} sleeps={location.sleeps} />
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
