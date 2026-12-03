import { orderByMainGuest } from "@/components/before/guestOrder";

/**
 * Who group stays suit. PROPOSED: segments S2, S3, and S7 in 03-brand-dna.md §1.
 * Ordered by the owner's main guest (site.guest.main, decision 1); written order while it is pending.
 */
const groups = orderByMainGuest([
  { title: "Barkada trips", text: "Friends who travel together and split the cost.", match: /barkada|friend|group/ },
  { title: "Families", text: "Parents, kids, and grandparents on one trip.", match: /famil|kid|child/ },
  {
    title: "Small teams",
    text: "A team that wants a few days together, away from the office.",
    match: /team|office|compan|work/,
  },
]);

export function WhoItsFor() {
  return (
    <ul className="grid gap-4 sm:grid-cols-3" data-reveal="stagger">
      {groups.map((g) => (
        <li key={g.title} className="lift rounded-lg border border-slate/30 bg-white p-5">
          <h3 className="text-xl">{g.title}</h3>
          <p className="mt-2">{g.text}</p>
        </li>
      ))}
    </ul>
  );
}
