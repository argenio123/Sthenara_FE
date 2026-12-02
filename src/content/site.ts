/**
 * The single source of every fact on the Sthenara site.
 *
 * Settled facts come from the owner's answers of 1 Dec 2026
 * (soldoc/brand/owner-answers-2026-12-01.md). Everything else is pending, with
 * the decision number it waits on (soldoc/benchmark report "Owner decisions",
 * and soldoc/brand/brand-brain/00-README.md "Open items"):
 *   1 main guest · 2 region and first site · 3 land · 4 cabin spec · 5 rates
 *   6 booking method and contact · 7 deposit, cancellation, weather · 8 exact
 *   location before booking · 9 how often cabins move · 10 what sets Sthenara
 *   apart · 11 brand name meaning and who runs Sthenara
 *
 * SAMPLES (owner decision, 2 Dec 2026): every unknown fact now holds a sample(...)
 * value so the pages read as they will once filled. Samples are realistic examples
 * drawn from the Philippine market research (soldoc/benchmark/research/market.md).
 * They are NOT the owner's facts. Each one keeps the confirm text and decision number
 * it waits on, always renders with a visible "Sample" tag, and is never treated as
 * known: isKnown() is false for it, so no tel:, Messenger, Viber or email link is
 * ever built from a sample contact.
 *
 * When the owner answers, replace sample(...) (or pending(...)) with known(...).
 * Never present a sample as a fact.
 */
import { known, sample, type Fact } from "./types";

export type Location = {
  slug: string;
  name: Fact<string>;
  area: Fact<string>;
  /** Lower case, used mid-sentence: "about 3 hours from Manila". */
  driveFromManila: Fact<string>;
  cabins: Fact<number>;
  sleeps: Fact<string>;
  fromRate: Fact<number>;
  weather: Fact<string>;
  sentence: Fact<string>;
  lastMile: Fact<string>;
  parking: Fact<string>;
  publicTransport: Fact<string>;
  mapArea: Fact<string>;
};

// Shared facts: a location shows the cabin's guest count and the nightly rate, so both
// come from one place and cannot drift apart.
const cabinSleeps = sample("2 guests", "how many guests the cabin sleeps", 4) as Fact<string>;
const nightlyFor2 = sample(5000, "nightly rate for 2 guests", 5) as Fact<number>;

const firstSite: Location = {
  slug: "first-site",
  name: sample("Tanay Ridge", "name of the first site", 2),
  area: sample("Rizal", "province or area", 2),
  driveFromManila: sample("about 2 hours from Manila", "drive time from Manila", 2),
  cabins: sample(6, "number of cabins at the site", 2),
  sleeps: cabinSleeps,
  fromRate: nightlyFor2,
  weather: sample("Cool mornings, 18–28°C", "typical weather", 2),
  sentence: sample("Six cabins on a grassy ridge above the clouds, a short walk from parking.", "one line about the site", 2),
  lastMile: sample("The last 1 km is a rough road; most cars pass in dry weather.", "last-mile road condition", 2),
  parking: sample("A 200 m walk on a gravel path", "walk from parking to the cabin", 2),
  publicTransport: sample("Jeepney to Tanay town, then a pre-arranged tricycle", "nearest public transport drop-off", 2),
  mapArea: sample("Near Tanay, Rizal", "approximate area shown on the map", 8),
};

export const site = {
  brand: {
    name: "Sthenara",
    nameMeaning: sample("From the Greek sthenos, strength", "what the name Sthenara means", 11) as Fact<string>,
    whoRunsIt: sample("A small team based in the Philippines", "who runs Sthenara", 11) as Fact<string>,
  },
  contact: {
    phone: sample("+63 917 000 0000", "phone number", 6) as Fact<string>,
    messengerPage: sample("sthenara", "Messenger page", 6) as Fact<string>,
    viberNumber: sample("+63 917 000 0000", "Viber number", 6) as Fact<string>,
    email: sample("hello@sthenara.example", "email address", 6) as Fact<string>,
  },
  guest: {
    main: sample("Couples and small groups from Metro Manila", "main guest", 1) as Fact<string>,
    difference: sample("Drive time, the full cabin spec and clear terms on every page", "what sets Sthenara apart", 10) as Fact<string>,
  },
  land: sample("Leased from private landowners", "whose land the cabins stand on", 3) as Fact<string>,
  cabin: {
    name: known("The Sthenara cabin") as Fact<string>,
    sleeps: cabinSleeps,
    areaSqm: sample(20, "floor area in sqm", 4) as Fact<number>,
    beds: sample("1 queen bed", "bed sizes", 4) as Fact<string>,
    bathroom: sample("Private toilet and hot shower", "bathroom", 4) as Fact<string>,
    kitchen: sample("Kitchenette with a 2-burner stove, small fridge, kettle and basic cookware", "kitchen", 4) as Fact<string>,
    cooling: sample("Aircon", "aircon or fan", 4) as Fact<string>,
    power: sample("Mains power with a backup battery", "power", 4) as Fact<string>,
    water: sample("Running water from the site supply", "water", 4) as Fact<string>,
    signal: sample("Mobile signal (Globe and Smart); no Wi-Fi", "Wi-Fi and phone signal", 4) as Fact<string>,
    limits: sample("No Wi-Fi, no TV and no pool. Hot water can run short at busy times.", "what the cabin does not have", 4) as Fact<string>,
    towable: known("The cabin sits on wheels and can be towed to a new site.") as Fact<string>,
  },
  rates: {
    nightlyFor2,
    extraGuest: sample(500, "extra-guest fee per night", 5) as Fact<number>,
    weekend: sample(6000, "weekend and holiday rate", 5) as Fact<number>,
    breakfast: sample("Not included; you can cook in the cabin", "whether breakfast is included", 5) as Fact<string>,
  },
  policies: {
    checkIn: sample("2 PM", "check-in time", 7) as Fact<string>,
    checkOut: sample("11 AM", "check-out time", 7) as Fact<string>,
    deposit: sample("50% to confirm your dates, by GCash or bank transfer", "deposit amount and how to pay it", 7) as Fact<string>,
    cancellation: sample("Rebook for free with 7 days' notice. Deposits are not refunded.", "cancellation and rebooking window", 7) as Fact<string>,
    weather: sample("Free rebooking if a typhoon signal is raised for the area", "bad-weather rebooking rule", 7) as Fact<string>,
    pets: sample("Dogs welcome, ₱500 per stay", "pet rule", 7) as Fact<string>,
    payment: sample("GCash or bank transfer", "payment methods", 6) as Fact<string>,
    exactLocation: sample("We send the exact spot and directions 3 days before your stay.", "whether the exact location is shown before booking", 8) as Fact<string>,
    moves: sample("A cabin stays at a site for at least a season. If yours will move before your stay, we tell you by message.", "how often cabins move and how guests are told", 9) as Fact<string>,
    arrival: sample("Self check-in: we send you a door code on the day.", "how arrival works: self check-in or a host on site", 7) as Fact<string>,
  },
  packing: {
    siteItems: sample("Closed shoes for the path to the cabin", "items to bring for this site", 2) as Fact<string>,
    provided: sample("Linen, towels, soap and shampoo", "linen, towels and toiletries in the cabin", 4) as Fact<string>,
  },
  groups: {
    maxGuests: sample(12, "most guests per site", 4) as Fact<number>,
    minNights: sample(2, "minimum nights for groups", 7) as Fact<number>,
    packages: sample("Up to 6 guests (3 cabins) or up to 12 guests (the whole site)", "group packages by headcount", 5) as Fact<string>,
    buyout: sample("Book the whole site for up to 12 guests, 2-night minimum", "whole-site booking rules", 7) as Fact<string>,
  },
  locations: [firstSite] as Location[],
};

export function getLocation(slug: string): Location | undefined {
  return site.locations.find((l) => l.slug === slug);
}
