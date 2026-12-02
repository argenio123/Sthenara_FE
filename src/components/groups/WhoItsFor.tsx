/**
 * Who group stays suit. PROPOSED: segments S2, S3 and S7 in 03-brand-dna.md §1.
 * The owner has not chosen a main guest yet (decision 1).
 */
const groups = [
  { title: "Barkada trips", text: "Friends who travel together and split the cost." },
  { title: "Families", text: "Parents, kids and grandparents on one trip." },
  { title: "Small teams", text: "A team that wants a few days together, away from the office." },
];

export function WhoItsFor() {
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {groups.map((g) => (
        <li key={g.title} className="rounded-lg border border-slate/30 bg-white p-5">
          <h3 className="text-xl">{g.title}</h3>
          <p className="mt-2">{g.text}</p>
        </li>
      ))}
    </ul>
  );
}
