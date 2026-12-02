import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { PhotoSlot } from "@/components/ui/Slots";
import { FactText } from "@/components/ui/ToConfirm";

/** Short look at the cabin; the full spec lives on /the-cabin. */
export function CabinTeaser() {
  const c = site.cabin;
  return (
    <Section id="the-cabin" title="The cabin">
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        <PhotoSlot
          label="inside the cabin, bed and window"
          ratio="4/3"
          image="interior"
          sizes="(min-width: 1152px) 552px, (min-width: 768px) 50vw, 100vw"
        />
        <div className="flex flex-col items-start gap-5">
          <dl className="w-full divide-y divide-slate/25 border-y border-slate/25">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
              <dt className="font-semibold">Sleeps</dt>
              <dd>
                <FactText fact={c.sleeps} />
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
              <dt className="font-semibold">Floor area</dt>
              <dd>
                <FactText fact={c.areaSqm} format={(n) => `${n} m²`} />
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
              <dt className="font-semibold">Beds</dt>
              <dd>
                <FactText fact={c.beds} />
              </dd>
            </div>
          </dl>
          <p>
            <FactText fact={c.towable} />
          </p>
          <Button href="/the-cabin" variant="secondary">
            See the cabin
          </Button>
        </div>
      </div>
    </Section>
  );
}
