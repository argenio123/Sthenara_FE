import type { Location } from "@/content/site";
import { isKnown } from "@/content/types";
import { ToConfirm } from "@/components/ui/ToConfirm";

/**
 * The site's name, or a plain stand-in plus its To-confirm slot while the owner
 * has not named it (decision 2). The stand-in keeps headings readable when
 * NEXT_PUBLIC_HIDE_PENDING=1 hides the chip.
 */
export function SiteName({ location, chipClassName = "" }: { location: Location; chipClassName?: string }) {
  if (isKnown(location.name)) return <>{location.name.value}</>;
  return (
    <>
      A Sthenara site{" "}
      <span className={`align-middle font-sans font-normal ${chipClassName}`}>
        <ToConfirm item={location.name} />
      </span>
    </>
  );
}
