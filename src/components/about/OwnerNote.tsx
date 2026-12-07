import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { cormorant } from "@/lib/displayType";

/**
 * The owner's own story as a short signed note (benchmark card "Brand story", d=15).
 * No person image until a real photo exists (audit: no empty photo slot). Decision 11.
 * 7 Dec 2026: set as a signed letter (on the About page's white card over a photo), the way a leading cabin brand's co-founders sign theirs:
 * a narrow column in the logo's typeface, then a signature block. The copy is unchanged.
 */
export function OwnerNote() {
  return (
    <figure className="relative">
      <blockquote className="relative" style={{ ...cormorant, fontWeight: 500, fontSize: "clamp(1.35rem, 2vw, 1.65rem)", lineHeight: 1.4 }}>
        <p>
          <FactText fact={site.brand.ownerStory} />
        </p>
      </blockquote>
      <figcaption className="mt-8 flex flex-col gap-1 border-t border-slate/25 pt-5">
        <span aria-hidden="true" className="text-lagoon" style={{ ...cormorant, fontStyle: "italic", fontSize: "1.75rem", lineHeight: 1 }}>
          Sthenara
        </span>
        <span className="font-semibold">
          <FactText fact={site.brand.whoRunsIt} />
        </span>
      </figcaption>
    </figure>
  );
}
