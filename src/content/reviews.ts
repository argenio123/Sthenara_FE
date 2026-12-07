/**
 * Published guest reviews (4 Dec 2026). EMPTY until the first guests stay, so every reviews block says "No reviews yet".
 *
 * Only add a review here after it came in through the review form (data/reviews.jsonl, status "pending") and was
 * checked against a real booking. Copy the guest's words as sent; never edit them, never add a made-up or sample
 * review, and publish low ratings as well as high ones (site.policies.reviews).
 */
export type Review = {
  /** The reference the form gave, e.g. "REV-7K2Q" */
  id: string;
  /** areas.ts slug of an open site */
  site: string;
  /** cabins.ts slug */
  cabin: string;
  /** "YYYY-MM" */
  stayed: string;
  rating: 1 | 2 | 3 | 4 | 5;
  name: string;
  text: string;
  /** An optional reply from Sthenara, shown under the review. */
  reply?: string;
  /**
   * An optional picture of the reviewer (public/images/reviewers). The example reviews use AI-generated portraits
   * (owner, 7 Dec 2026), always shown with an "AI" mark and named as AI images in the example note (Reviews.tsx).
   */
  photo?: string;
};

export const reviews: Review[] = [];

/**
 * EXAMPLES, NOT REVIEWS (owner's request, 4 Dec 2026; 30 since the owner asked for more the same day): shown only while `reviews` has none for that page, and always
 * with a visible "Example" label and a line saying they are not from real guests (Reviews.tsx). They exist to show the
 * layout before the first stays. Never move one into `reviews`, and never show them without the label.
 */
export const exampleReviews: Review[] = [
  {
    id: "EXAMPLE-1",
    photo: "/images/reviewers/example-01.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-11",
    rating: 5,
    name: "Ana R.",
    text: "We drove up after work on a Friday and woke above the clouds. The cabin was spotless, the bed was better than ours at home, and the door code came exactly when they said it would.",
  },
  {
    id: "EXAMPLE-2",
    photo: "/images/reviewers/example-02.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-10",
    rating: 5,
    name: "Paolo M.",
    text: "The glass wall is the whole point: we watched the fog lift off the ridge with coffee in bed. Quiet at night and cool enough for the blanket. We are already planning the next site.",
  },
  {
    id: "EXAMPLE-3",
    photo: "/images/reviewers/example-03.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-09",
    rating: 4,
    name: "Celine T.",
    text: "A calm stay and easy to book. The last stretch of road is rough, so take it slowly in a small car, and bring a light jacket for the morning.",
    reply: "Thank you, Celine. Good advice on the road: we now mention it in the directions we send before every stay.",
  },
  {
    id: "EXAMPLE-4",
    photo: "/images/reviewers/example-04.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-11",
    rating: 5,
    name: "Miguel S.",
    text: "Booked it for our anniversary and it was exactly what we needed: quiet, cool at night, and the sunrise viewpoint is a five-minute walk. We didn't open our laptops once.",
  },
  {
    id: "EXAMPLE-5",
    photo: "/images/reviewers/example-05.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-11",
    rating: 4,
    name: "Jasmine L.",
    text: "Waking up to the fog in the valley through the glass wall was unreal. Only small thing: the last kilometre of road is rough, so go slowly. Worth it.",
  },
  {
    id: "EXAMPLE-6",
    photo: "/images/reviewers/example-06.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-10",
    rating: 5,
    name: "Carlo B.",
    text: "Easy self check-in, the code arrived on the day as promised. The deck with the grill was our favourite spot, especially after dinner.",
  },
  {
    id: "EXAMPLE-7",
    photo: "/images/reviewers/example-07.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-10",
    rating: 5,
    name: "Rhea D.",
    text: "Our first time staying in a cabin on wheels and we loved it. Clean, cosy, and the aircon was barely needed because the mornings are so cool.",
  },
  {
    id: "EXAMPLE-8",
    photo: "/images/reviewers/example-08.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-10",
    rating: 3,
    name: "Mark V.",
    text: "The cabin itself is lovely, but we arrived in the rain and carried our bags the 200 m from parking on a wet gravel path. Pack light and bring an umbrella.",
    reply: "Thank you, Mark. You're right about the walk in the rain; we now say so on the site page and in the directions we send before the stay.",
  },
  {
    id: "EXAMPLE-9",
    photo: "/images/reviewers/example-09.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-09",
    rating: 5,
    name: "Trisha G.",
    text: "Came with my sister for a quick break. We bought groceries at the Tanay market on the way and cooked simple meals in the kitchenette. Perfect two nights.",
  },
  {
    id: "EXAMPLE-10",
    photo: "/images/reviewers/example-10.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-09",
    rating: 4,
    name: "Joaquin P.",
    text: "Great stay with our dog, who loved the grass. The small pet fee was fair. Would be nice to have a second chair on the deck.",
  },
  {
    id: "EXAMPLE-11",
    photo: "/images/reviewers/example-11.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-09",
    rating: 5,
    name: "Lea A.",
    text: "Daranak Falls in the morning, back to the cabin for a nap, then sunset from bed. That glass wall is everything.",
  },
  {
    id: "EXAMPLE-12",
    photo: "/images/reviewers/example-12.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-08",
    rating: 4,
    name: "Nico F.",
    text: "We were four, two on the floor mattresses. Comfortable enough for a barkada weekend, though the bed is clearly the better spot.",
  },
  {
    id: "EXAMPLE-13",
    photo: "/images/reviewers/example-13.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-08",
    rating: 5,
    name: "Bianca C.",
    text: "Surprised my partner for his birthday. The team answered my questions the same day and helped plan the drive. He's still talking about the view.",
  },
  {
    id: "EXAMPLE-14",
    photo: "/images/reviewers/example-14.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-08",
    rating: 2,
    name: "Ramon E.",
    text: "Heavy rain on arrival and the last stretch was muddy; our sedan struggled, so we parked early and walked. The cabin was fine, but the arrival spoiled the start for us.",
    reply: "We're sorry, Ramon. In heavy rain we now suggest the tricycle pick-up from Tanay town, which we can book for you, so you don't have to drive the last stretch.",
  },
  {
    id: "EXAMPLE-15",
    photo: "/images/reviewers/example-15.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-07",
    rating: 4,
    name: "Kim T.",
    text: "Rainy-season stay, which turned out to be cosy: rain on the roof, coffee, a book. The kettle and stove are basic but enough.",
  },
  {
    id: "EXAMPLE-16",
    photo: "/images/reviewers/example-16.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-07",
    rating: 5,
    name: "Jerome Q.",
    text: "Two hours from Manila and it feels much further. Clear instructions, a spotless cabin, and a sky full of stars at night.",
  },
  {
    id: "EXAMPLE-17",
    photo: "/images/reviewers/example-17.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-07",
    rating: 5,
    name: "Patricia N.",
    text: "I worked from the cabin for a day and then just sat and watched the clouds. Wish we'd booked three nights instead of two.",
  },
  {
    id: "EXAMPLE-18",
    photo: "/images/reviewers/example-18.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-06",
    rating: 4,
    name: "Dennis O.",
    text: "Solid little cabin, warm wood inside and a very good bed. There's no restaurant, so plan your food; the market in Tanay has everything.",
  },
  {
    id: "EXAMPLE-19",
    photo: "/images/reviewers/example-19.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-06",
    rating: 5,
    name: "Aya M.",
    text: "We hiked Masungi in the morning (book ahead!) and came back to the cabin very tired. Best shower and nap of the year.",
  },
  {
    id: "EXAMPLE-20",
    photo: "/images/reviewers/example-20.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-05",
    rating: 3,
    name: "Gelo R.",
    text: "Nice cabin and view, but it was hotter than we expected in May, so the aircon ran most of the afternoon. Evenings were lovely.",
    reply: "Thank you, Gelo. Summer afternoons can be warm on the ridge; the cabin's aircon is there for exactly that, and the mornings stay cool.",
  },
  {
    id: "EXAMPLE-21",
    photo: "/images/reviewers/example-21.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-05",
    rating: 5,
    name: "Hannah Y.",
    text: "Everything was ready when we arrived and the instructions were exactly right. The kind of quiet you can't find in the city.",
  },
  {
    id: "EXAMPLE-22",
    photo: "/images/reviewers/example-22.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-04",
    rating: 5,
    name: "Vince U.",
    text: "Holy Week break with my wife. We watched the sunrise from the ridge every morning and grilled on the deck every night.",
  },
  {
    id: "EXAMPLE-23",
    photo: "/images/reviewers/example-23.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-04",
    rating: 4,
    name: "Marielle K.",
    text: "Beautiful light in the morning and the bed faces the view. The bathroom is small, as you'd expect in a cabin this size.",
  },
  {
    id: "EXAMPLE-24",
    photo: "/images/reviewers/example-24.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-03",
    rating: 5,
    name: "Tonyo S.",
    text: "My parents are in their sixties and found it easy: short walk from parking, simple check-in, and a comfortable bed. They want to go back.",
  },
  {
    id: "EXAMPLE-25",
    photo: "/images/reviewers/example-25.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-03",
    rating: 5,
    name: "Isabel F.",
    text: "Celebrated finishing my board exams here. Fog in the morning, sun in the afternoon, stars at night. Sulit!",
  },
  {
    id: "EXAMPLE-26",
    photo: "/images/reviewers/example-26.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-02",
    rating: 4,
    name: "Ricardo L.",
    text: "Cold enough in February to need the blanket, which we loved. Bring a jacket for the sunrise walk.",
  },
  {
    id: "EXAMPLE-27",
    photo: "/images/reviewers/example-27.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-02",
    rating: 3,
    name: "Joy D.",
    text: "The cabin is gorgeous, but there's no food delivery up here and we forgot to shop. Learn from us and stop at the market first.",
    reply: "Thank you, Joy. We now put the market stop at the top of the directions we send before every stay.",
  },
  {
    id: "EXAMPLE-28",
    photo: "/images/reviewers/example-28.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2026-01",
    rating: 5,
    name: "Enzo V.",
    text: "First trip of the year and it set the tone. Easy, calm and clean, with a view that changes every hour.",
  },
  {
    id: "EXAMPLE-29",
    photo: "/images/reviewers/example-29.webp",
    site: "first-site",
    cabin: "panorama",
    stayed: "2026-01",
    rating: 5,
    name: "Camille H.",
    text: "The glass corner makes it feel like you're sleeping outside, but warm and dry. Already recommended it to three friends.",
  },
  {
    id: "EXAMPLE-30",
    photo: "/images/reviewers/example-30.webp",
    site: "first-site",
    cabin: "gable",
    stayed: "2025-12",
    rating: 4,
    name: "Bea and Luis",
    text: "Spent a quiet Christmas weekend here. Simple kitchen, good grill, and the ridge was all ours. Would love a few more mugs in the cupboard.",
  },
];

/** Real reviews for a page, or the labelled examples when there are none yet. */
export function reviewsOrExamples(
  scope: ReviewScope | "all",
  real: Review[] = reviews,
  examples: Review[] = exampleReviews,
): { list: Review[]; examples: boolean } {
  const pick = (l: Review[]) => (scope === "all" ? [...l].sort((a, b) => b.stayed.localeCompare(a.stayed)) : reviewsFor(scope, l));
  const found = pick(real);
  if (found.length > 0) return { list: found, examples: false };
  const ex = pick(examples);
  return { list: ex, examples: ex.length > 0 };
}

export type ReviewScope = { site: string } | { cabin: string };

/** Newest stay first. */
export function reviewsFor(scope: ReviewScope, list: Review[] = reviews): Review[] {
  return list
    .filter((r) => ("site" in scope ? r.site === scope.site : r.cabin === scope.cabin))
    .sort((a, b) => b.stayed.localeCompare(a.stayed));
}

export type ReviewSummary = {
  count: number;
  /** Rounded to one decimal; 0 when there are no reviews. */
  average: number;
  /** How many reviews gave 5, 4, 3, 2 and 1 stars, in that order. */
  byStars: number[];
};

export function summarize(list: Review[]): ReviewSummary {
  const byStars = [5, 4, 3, 2, 1].map((s) => list.filter((r) => r.rating === s).length);
  const total = list.reduce((sum, r) => sum + r.rating, 0);
  return { count: list.length, average: list.length ? Math.round((total / list.length) * 10) / 10 : 0, byStars };
}
