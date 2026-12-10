import type { Location } from "@/content/site";
import { site } from "@/content/site";
import { isKnown } from "@/content/types";
import { Button } from "@/components/ui/Button";
import { FactText } from "@/components/ui/ToConfirm";
import { formatPeso } from "@/lib/format";
import { ShortTerms } from "./ShortTerms";
import { SiteName } from "./SiteName";
import { ShowAfterHero } from "./ShowAfterHero";
import { TermsMenu } from "./TermsMenu";

const link = "inline-flex min-h-11 items-center font-semibold text-lagoon underline-offset-4 hover:underline";

/**
 * Desktop sticky bar under the header on a location page: site name, map, call (Book is in the header)
 * (01-brand-kit U1, U8; benchmark "Location page": "Sticky bar: name, map, call, Book"),
 * One slim row (owner, 7 Dec 2026: the terms on a second and third row got in the way): the short terms (deposit,
 * rebooking, weather) sit behind a "Terms" button that opens a small panel (TermsMenu). It appears only once the
 * hero is scrolled past (ShowAfterHero), so it never pushes the full-screen hero down.
 * Phones get the BottomBookBar instead.
 * 10 Dec 2026 (task 41): the from-price sits here too, as it does in the phone bar. The hero stays without it (owner,
 * 7 Dec 2026, figures strip removed).
 */
/** `planned`: an area that is not open yet; it gets "Ask about this area" (to /book?area=, which names the area). */
export function SiteBar({ location, planned = false }: { location: Location; planned?: boolean }) {
  const phone = site.contact.phone;
  return (
    <ShowAfterHero label="This site">
      <div className="mx-auto max-w-6xl px-6 py-1">
        <div className="flex items-center justify-between gap-6">
          <p className="min-w-0 truncate font-serif text-lg">
            <SiteName location={location} chipClassName="text-sm" />
          </p>
          <ul className="flex shrink-0 items-center gap-6">
            <li className="whitespace-nowrap">
              From <FactText fact={location.fromRate} format={formatPeso} /> per night for 2
            </li>
            <li>
              <a href="#map" className={link}>
                View map
              </a>
            </li>
            <li className="flex items-center gap-2" data-allow-copy>
              <span className="font-semibold">Call</span>
              {/* Only a known number becomes a tel: link; a sample number is shown as text with its tag. */}
              {isKnown(phone) ? (
                <a href={`tel:${phone.value.replace(/\s+/g, "")}`} className={link}>
                  {phone.value}
                </a>
              ) : (
                <FactText fact={phone} />
              )}
            </li>
            <li>
              <TermsMenu>
                <ShortTerms variant="bar" />
              </TermsMenu>
            </li>
            {/* The header already has Book, and the form pre-selects the only bookable site, so an open site
                shows no second Book here (owner, 3 Dec 2026). A planned area keeps its different action. */}
            {planned && (
              <li>
                <Button href={`/book?area=${location.slug}`} variant="secondary">
                  Ask about this area
                </Button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </ShowAfterHero>
  );
}
