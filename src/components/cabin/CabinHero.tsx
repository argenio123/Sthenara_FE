import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { FactText } from "@/components/ui/ToConfirm";

/**
 * First screen of the cabin page: name, one plain line, the headline facts
 * (guests · floor area · beds) in one line, then Book (01-brand-kit U10).
 */
export function CabinHero() {
  const c = site.cabin;
  return (
    <section className="bg-shell text-basalt">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16">
        <h1 className="text-4xl sm:text-5xl">
          <FactText fact={c.name} />
        </h1>
        <p className="mt-4 max-w-2xl text-lg">
          Here&rsquo;s what&rsquo;s inside the cabin, what a night costs, and what it doesn&rsquo;t have.
        </p>
        <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-lg font-semibold">
          <span>
            Sleeps <FactText fact={c.sleeps} />
          </span>
          <span aria-hidden="true" className="text-slate">
            ·
          </span>
          <span>
            <FactText fact={c.areaSqm} format={(n) => `${n} m²`} />
          </span>
          <span aria-hidden="true" className="text-slate">
            ·
          </span>
          <span>
            <FactText fact={c.beds} />
          </span>
        </p>
        <div className="mt-8">
          <Button href="/book">Book</Button>
        </div>
      </div>
    </section>
  );
}
