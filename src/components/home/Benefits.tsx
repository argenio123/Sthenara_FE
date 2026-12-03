import { site } from "@/content/site";
import { isPending, isSample, shownValue } from "@/content/types";
import { Section } from "@/components/ui/Section";
import { SampleTag, ToConfirm, showSampleMarks } from "@/components/ui/ToConfirm";

/**
 * Three short benefit labels with one line each (benchmark card "Labels and microcopy",
 * d=4), between "How a stay works" and "The cabin". Decisions 4 and 10, samples for now.
 */
export function Benefits() {
  const fact = site.brand.benefits;
  const items = shownValue(fact) ?? [];
  return (
    <Section id="the-stay" title="The stay in short">
      {isPending(fact) ? (
        <ToConfirm item={fact} />
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-3" data-reveal="stagger">
            {items.map((b) => (
              <li key={b.title} className="lift rounded-lg border border-slate/30 bg-white p-5">
                <h3 className="text-xl">{b.title}</h3>
                <p className="mt-2">{b.text}</p>
              </li>
            ))}
          </ul>
          {isSample(fact) && showSampleMarks && (
            <p className="mt-3 text-sm text-slate">
              These three lines are examples until the cabin spec is final.
              <SampleTag decision={fact.decision} />
            </p>
          )}
        </>
      )}
    </Section>
  );
}
