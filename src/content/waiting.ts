/**
 * EXAMPLES, NOT REAL PEOPLE (owner, 7 Dec 2026: "for the status of Planned Area, a review that they are waiting for
 * the new location to open", then "make it 25 for each location"). A planned area cannot have stay reviews (no one
 * has stayed), so its reviews block shows notes from people waiting for it to open instead: 25 per planned area.
 * Like the example reviews they are always shown with an "Example" label and a line saying they are not from real
 * people (Reviews.tsx), and they say nothing about the site that the site's page does not: only what the writer looks
 * forward to and their plans. Each note pairs one of five things to look forward to with one of five plans, so the 25
 * notes for an area are all different. Replace them with real notes, or remove them, once people can leave their own.
 */
export type WaitingNote = {
  id: string;
  /** areas.ts slug of a planned area */
  site: string;
  name: string;
  /** Where the writer lives */
  from: string;
  /** "YYYY-MM" */
  posted: string;
  text: string;
  /** An AI-generated portrait (owner, 7 Dec 2026), shown with an "AI" mark (Reviews.tsx). */
  photo: string;
};

type Seed = { site: string; hopes: string[]; plans: string[]; from: string[] };

const seeds: Seed[] = [
  {
    site: "itogon-pines",
    hopes: [
      "Can't wait to wake up in the pines and need a jacket in the morning.",
      "We love the cool air up in Benguet, so this one is at the top of our list.",
      "A quiet cabin among the pine trees sounds like the rest we need.",
      "Mist in the pines and a hot coffee on the deck: that's our dream weekend.",
      "We go up to the mountains every year and have been hoping for a stay like this.",
    ],
    plans: [
      "We'll book the first weekend it opens.",
      "Saving up for a long weekend there with my partner.",
      "Planning to bring my parents for their anniversary.",
      "Hoping to go in the cool months, December to February.",
      "Our barkada already has a group chat for this trip.",
    ],
    from: ["Quezon City", "Baguio", "Makati", "Pasig", "Dagupan"],
  },
  {
    site: "nasugbu-cove",
    hopes: [
      "A cabin a short walk from a quiet cove is exactly what we've been looking for.",
      "We love the Batangas beaches but always end up in crowded resorts. This looks calmer.",
      "Falling asleep to the sound of the waves would be perfect.",
      "Sunset over the water from the cabin window. Can't wait.",
      "Close enough to Manila for a weekend, which is all we can manage right now.",
    ],
    plans: [
      "We'll come down on a Friday after work.",
      "Planning a small birthday trip for my wife.",
      "Hoping to bring the kids during the summer break.",
      "Our team wants this for an end-of-year getaway.",
      "We'll check the dates as soon as it opens.",
    ],
    from: ["Manila", "Las Piñas", "Lipa", "Taguig", "Cavite"],
  },
  {
    site: "liwliwa-headland",
    hopes: [
      "Surf in the morning, cabin in the afternoon. Count us in.",
      "We go to Zambales every year and would love somewhere quieter to sleep.",
      "A cabin up on the headland, looking at the sea, sounds amazing.",
      "Waiting for this one since we heard about it from friends.",
      "We want a place to rest after long days at the beach.",
    ],
    plans: [
      "Hoping to bring our boards and stay two nights.",
      "Will plan a trip with my sister as soon as it opens.",
      "Saving this for our anniversary next year.",
      "Our barkada will drive up together.",
      "We'll go in the dry months for the best weather.",
    ],
    from: ["Olongapo", "Quezon City", "San Fernando", "Mandaluyong", "Angeles"],
  },
  {
    site: "baler-shore",
    hopes: [
      "Baler has been on our list for years. A cabin by the shore makes it easy to finally go.",
      "We love the long drive to Aurora and the quiet when you get there.",
      "Watching the waves roll in from a cabin is my idea of a holiday.",
      "A simple, clean place to stay near the surf is all we want.",
      "Can't wait to see the sunrise over the sea from there.",
    ],
    plans: [
      "Planning a road trip with friends for this.",
      "We'll take the kids for their first surf lesson.",
      "Hoping for a long weekend in the summer.",
      "My husband and I will go for our tenth anniversary.",
      "We'll book as soon as dates are open.",
    ],
    from: ["Cabanatuan", "Quezon City", "Marikina", "Tarlac", "Caloocan"],
  },
  {
    site: "el-nido-lagoon",
    hopes: [
      "El Nido has always been our dream trip. A cabin there would make it special.",
      "Clear blue water and a quiet cabin to come back to. Can't wait.",
      "We want to see the lagoons and then rest somewhere calm.",
      "Looking forward to slow mornings and island days.",
      "This would be our first trip to Palawan, and we're excited.",
    ],
    plans: [
      "Saving up for a week-long trip.",
      "Planning our honeymoon around this.",
      "We'll fly from Manila as soon as it opens.",
      "Hoping to bring my mom for her retirement trip.",
      "Our group of four is already counting down.",
    ],
    from: ["Puerto Princesa", "Manila", "Cebu City", "Pasay", "Iloilo"],
  },
  {
    site: "osmena-peak",
    hopes: [
      "Cool highland air in Cebu. We didn't think we'd find that so close to home.",
      "We love hiking up to the peaks and would love a cabin to stay in after.",
      "A night up in the hills, away from the city heat, sounds perfect.",
      "The views up there are amazing, and staying overnight would be even better.",
      "Waiting for a weekend trip that doesn't need a flight. This is it.",
    ],
    plans: [
      "Our hiking group will book together.",
      "Planning a quiet weekend with my partner.",
      "Hoping to take the kids to see the sunrise.",
      "We'll drive down from the city on a Saturday.",
      "Will book the first free weekend when it opens.",
    ],
    from: ["Cebu City", "Mandaue", "Lapu-Lapu", "Talisay", "Dumaguete"],
  },
  {
    site: "bilar-forest",
    hopes: [
      "Sleeping in the middle of the forest in Bohol sounds magical.",
      "We love the green and quiet of Bohol. Can't wait for this.",
      "A cabin among tall trees, far from the noise. That's what we need.",
      "We want to hear the forest at night and wake up to birds.",
      "Bohol is our favorite island, and this gives us a new reason to go back.",
    ],
    plans: [
      "Planning a family trip around the school holidays.",
      "We'll fly in from Manila for a long weekend.",
      "Hoping to make this our first trip as a couple.",
      "Our barkada wants to book two cabins.",
      "We'll check the dates the day it opens.",
    ],
    from: ["Tagbilaran", "Cebu City", "Manila", "Ormoc", "Davao City"],
  },
  {
    site: "dahilayan-pasture",
    hopes: [
      "Open fields and cool nights in Bukidnon. We've been waiting for something like this.",
      "We love the mountain views in Bukidnon and want to stay longer than a day trip.",
      "A cabin in the open grassland sounds so peaceful.",
      "Cold mornings and wide open views. Can't wait.",
      "This would be the perfect break from the heat in the city.",
    ],
    plans: [
      "We'll drive up from Cagayan de Oro on a weekend.",
      "Planning a trip with my parents.",
      "Hoping to bring our kids to see the stars.",
      "Our office team wants this for a quiet retreat.",
      "We'll book as soon as dates are posted.",
    ],
    from: ["Cagayan de Oro", "Malaybalay", "Iligan", "Valencia", "Davao City"],
  },
  {
    site: "marilog-highlands",
    hopes: [
      "Cool highlands so close to Davao City. That's a dream for us.",
      "We go up to Marilog for the views and would love to stay the night.",
      "A cabin in the hills, away from the city heat, sounds perfect.",
      "We want a quiet place in the mountains that doesn't take a full day to reach.",
      "Waking up to mountain views would be the best birthday gift.",
    ],
    plans: [
      "Planning a weekend trip with my partner.",
      "We'll bring the whole family for a short break.",
      "Hoping to go during the cool months.",
      "Our barkada is ready to book on day one.",
      "Will drive up as soon as it opens.",
    ],
    from: ["Davao City", "Tagum", "Digos", "General Santos", "Kidapawan"],
  },
];

/** First names and last initials, combined so no two notes for one area share a name. */
const firstNames = [
  "Andrea", "Ben", "Carla", "Dan", "Elaine", "Franco", "Gina", "Hector", "Iris", "Jun", "Karla", "Leo", "Mia",
  "Nina", "Oscar", "Pia", "Quino", "Rosa", "Sam", "Tess", "Ulysses", "Vida", "Wena", "Xian", "Yna",
];
const initials = ["A", "B", "C", "D", "E", "F", "G", "L", "M", "R", "S", "T", "V"];
const months = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];

export const exampleWaitingNotes: WaitingNote[] = seeds.flatMap((seed, s) =>
  seed.hopes.flatMap((hope, h) =>
    seed.plans.map((plan, p) => {
      const n = h * seed.plans.length + p;
      const nn = String(n + 1).padStart(2, "0");
      return {
        id: `WAITING-${seed.site}-${nn}`,
        photo: `/images/reviewers/waiting/${seed.site}-${nn}.webp`,
        site: seed.site,
        name: `${firstNames[(n + s * 7) % firstNames.length]} ${initials[(n * 3 + s) % initials.length]}.`,
        from: seed.from[(n + h) % seed.from.length],
        posted: months[(n + s) % months.length],
        // Rotate the plans so each hope is followed by every plan once, in a different order per hope.
        text: `${hope} ${seed.plans[(p + h) % seed.plans.length]}`,
      };
    }),
  ),
);

/** The example notes for one area, newest first. */
export function waitingNotesFor(site: string): WaitingNote[] {
  return exampleWaitingNotes.filter((n) => n.site === site).sort((a, b) => b.posted.localeCompare(a.posted));
}
