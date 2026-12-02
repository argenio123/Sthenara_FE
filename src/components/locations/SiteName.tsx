import type { Location } from "@/content/site";
import { isKnown, isSample } from "@/content/types";
import { SampleTag, ToConfirm } from "@/components/ui/ToConfirm";

/**
 * The site's name; a sample name with its "Sample" tag; or, while the owner has not
 * named it and no sample is set (decision 2), a plain stand-in plus its To-confirm
 * slot. The stand-in keeps headings readable when NEXT_PUBLIC_HIDE_PENDING=1 hides the chip.
 */
export function SiteName({ location, chipClassName = "" }: { location: Location; chipClassName?: string }) {
  const name = location.name;
  if (isKnown(name)) return <>{name.value}</>;
  if (isSample(name))
    return (
      <>
        {name.sample}
        <span className={`align-middle font-sans font-normal ${chipClassName}`}>
          <SampleTag decision={name.decision} />
        </span>
      </>
    );
  return (
    <>
      A Sthenara site{" "}
      <span className={`align-middle font-sans font-normal ${chipClassName}`}>
        <ToConfirm item={name} />
      </span>
    </>
  );
}
