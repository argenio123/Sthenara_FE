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
 * When the owner answers, replace pending(...) with known(...). Never invent a value.
 */
import { known, pending, type Fact } from "./types";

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
const cabinSleeps = pending("how many guests the cabin sleeps", 4) as Fact<string>;
const nightlyFor2 = pending("nightly rate for 2 guests", 5) as Fact<number>;

const firstSite: Location = {
  slug: "first-site",
  name: pending("name of the first site", 2),
  area: pending("province or area", 2),
  driveFromManila: pending("drive time from Manila", 2),
  cabins: pending("number of cabins at the site", 2),
  sleeps: cabinSleeps,
  fromRate: nightlyFor2,
  weather: pending("typical weather", 2),
  sentence: pending("one line about the site", 2),
  lastMile: pending("last-mile road condition", 2),
  parking: pending("walk from parking to the cabin", 2),
  publicTransport: pending("nearest public transport drop-off", 2),
  mapArea: pending("approximate area shown on the map", 8),
};

export const site = {
  brand: {
    name: "Sthenara",
    nameMeaning: pending("what the name Sthenara means", 11) as Fact<string>,
    whoRunsIt: pending("who runs Sthenara", 11) as Fact<string>,
  },
  contact: {
    phone: pending("phone number", 6) as Fact<string>,
    messengerPage: pending("Messenger page", 6) as Fact<string>,
    viberNumber: pending("Viber number", 6) as Fact<string>,
    email: pending("email address", 6) as Fact<string>,
  },
  guest: {
    main: pending("main guest", 1) as Fact<string>,
    difference: pending("what sets Sthenara apart", 10) as Fact<string>,
  },
  land: pending("whose land the cabins stand on", 3) as Fact<string>,
  cabin: {
    name: known("The Sthenara cabin") as Fact<string>,
    sleeps: cabinSleeps,
    areaSqm: pending("floor area in sqm", 4) as Fact<number>,
    beds: pending("bed sizes", 4) as Fact<string>,
    bathroom: pending("bathroom", 4) as Fact<string>,
    kitchen: pending("kitchen", 4) as Fact<string>,
    cooling: pending("aircon or fan", 4) as Fact<string>,
    power: pending("power", 4) as Fact<string>,
    water: pending("water", 4) as Fact<string>,
    signal: pending("Wi-Fi and phone signal", 4) as Fact<string>,
    limits: pending("what the cabin does not have", 4) as Fact<string>,
    towable: known("The cabin sits on wheels and can be towed to a new site.") as Fact<string>,
  },
  rates: {
    nightlyFor2,
    extraGuest: pending("extra-guest fee per night", 5) as Fact<number>,
    weekend: pending("weekend and holiday rate", 5) as Fact<number>,
    breakfast: pending("whether breakfast is included", 5) as Fact<string>,
  },
  policies: {
    checkIn: pending("check-in time", 7) as Fact<string>,
    checkOut: pending("check-out time", 7) as Fact<string>,
    deposit: pending("deposit amount and how to pay it", 7) as Fact<string>,
    cancellation: pending("cancellation and rebooking window", 7) as Fact<string>,
    weather: pending("bad-weather rebooking rule", 7) as Fact<string>,
    pets: pending("pet rule", 7) as Fact<string>,
    payment: pending("payment methods", 6) as Fact<string>,
    exactLocation: pending("whether the exact location is shown before booking", 8) as Fact<string>,
    moves: pending("how often cabins move and how guests are told", 9) as Fact<string>,
    arrival: pending("how arrival works: self check-in or a host on site", 7) as Fact<string>,
  },
  packing: {
    siteItems: pending("items to bring for this site", 2) as Fact<string>,
    provided: pending("linen, towels and toiletries in the cabin", 4) as Fact<string>,
  },
  groups: {
    maxGuests: pending("most guests per site", 4) as Fact<number>,
    minNights: pending("minimum nights for groups", 7) as Fact<number>,
    packages: pending("group packages by headcount", 5) as Fact<string>,
    buyout: pending("whole-site booking rules", 7) as Fact<string>,
  },
  locations: [firstSite] as Location[],
};

export function getLocation(slug: string): Location | undefined {
  return site.locations.find((l) => l.slug === slug);
}
