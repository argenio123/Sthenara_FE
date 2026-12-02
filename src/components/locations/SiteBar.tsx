import type { Location } from "@/content/site";
import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { FactText } from "@/components/ui/ToConfirm";
import { SiteName } from "./SiteName";

const link = "inline-flex min-h-11 items-center font-semibold text-lagoon underline-offset-4 hover:underline";

/**
 * Desktop sticky bar under the header on a location page: site name, map, call, Book
 * (01-brand-kit U1, U8; benchmark "Location page": "Sticky bar: name, map, call, Book").
 * Phones get the BottomBookBar instead.
 */
export function SiteBar({ location }: { location: Location }) {
  return (
    <nav
      aria-label="This site"
      className="sticky top-[65px] z-30 hidden border-b border-slate/25 bg-shell/95 backdrop-blur md:block"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-2">
        <p className="min-w-0 truncate font-serif text-xl">
          <SiteName location={location} chipClassName="text-sm" />
        </p>
        <ul className="flex shrink-0 items-center gap-6">
          <li>
            <a href="#map" className={link}>
              View map
            </a>
          </li>
          <li className="flex items-center gap-2">
            <span className="font-semibold">Call</span>
            <FactText
              fact={site.contact.phone}
              format={(n) => (
                <a href={`tel:${n.replace(/\s+/g, "")}`} className={link}>
                  {n}
                </a>
              )}
            />
          </li>
          <li>
            <Button href={`/book?site=${location.slug}`}>Book</Button>
          </li>
        </ul>
      </div>
    </nav>
  );
}
