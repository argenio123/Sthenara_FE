import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";

/**
 * The owner's own story as a short signed note (benchmark card "Brand story", d=15).
 * No person image until a real photo exists (audit: no empty photo slot). Decision 11.
 */
export function OwnerNote() {
  return (
    <figure className="max-w-2xl rounded-lg border border-slate/30 bg-white p-6 sm:p-8">
      <blockquote className="font-serif text-xl leading-relaxed sm:text-2xl">
        <p>
          <FactText fact={site.brand.ownerStory} />
        </p>
      </blockquote>
      <figcaption className="mt-5 border-t border-slate/25 pt-4">
        <span className="font-semibold">
          <FactText fact={site.brand.whoRunsIt} />
        </span>
      </figcaption>
    </figure>
  );
}
