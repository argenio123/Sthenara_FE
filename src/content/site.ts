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
import { areas } from "./areas";

/** One group package and its rules (sample values in site.groups.packageList). */
export type GroupPackage = {
  name: string;
  guests: string;
  /** Price per night for the package. */
  price: number;
  cabins: number;
  maxGuests: number;
  guestsPerCabin: string;
  minStay: string;
  wholeSite: string;
  extraGuests: string;
  rebooking: string;
  leadTime: string;
  /** Line for the "Cabins at each site" box. */
  cabinNote: string;
};

/** One part of "A day here": a short title and a line or two (9 Dec 2026). */
export type DayPart = { title: string; text: string };
/** "A day here" on each location page: how a morning, an afternoon and an evening at the site can go. */
export type ADay = { morning: DayPart; afternoon: DayPart; evening: DayPart };

export type Location = {
  slug: string;
  /** "planned": an area shown with its own page but not open yet (src/content/areas.ts). Default: open. */
  status?: "open" | "planned";
  /** Towable concept image id for the page's photo (planned areas); the open site uses the "hero" image. */
  photo?: string;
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
  /** Added 2 Dec 2026 to reach the benchmark targets. */
  nearby: Fact<{ name: string; time: string }[]>;
  food: Fact<string>;
  pickup: Fact<string>;
  directions: Fact<string>;
  seasonDates: Fact<string>;
  /** "A day here" (owner, 9 Dec 2026), written from the site's nearby places and food. */
  day: Fact<ADay>;
};

// Shared facts: a location shows the cabin's guest count and the nightly rate, so both
// come from one place and cannot drift apart.
const cabinSleeps = sample("2 guests, up to 4 with floor mattresses", "how many guests the cabin sleeps", 4) as Fact<string>;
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
  sentence: sample("About 2 hours from Manila: cabins on a grassy ridge above the clouds, near Daranak Falls and the Masungi trails.", "one line about the site", 2),
  lastMile: sample("The last 1 km is a rough road; most cars pass in dry weather.", "last-mile road condition", 2),
  parking: sample("A 200 m walk on a gravel path", "walk from parking to the cabin", 2),
  publicTransport: sample("Jeepney to Tanay town, then a pre-arranged tricycle", "nearest public transport drop-off", 2),
  mapArea: sample("Near Tanay, Rizal", "approximate area shown on the map", 8),
  nearby: sample(
    [
      { name: "Daranak Falls", time: "15 minutes by car" },
      { name: "Tanay public market", time: "20 minutes by car" },
      { name: "Masungi Georeserve (book ahead)", time: "30 minutes by car" },
      { name: "Sunrise viewpoint on the ridge", time: "5-minute walk" },
    ],
    "things to do within 30 minutes",
    2,
  ),
  food: sample(
    "There is no restaurant on site. Buy groceries at the Tanay public market on the way; food delivery does not reach the ridge.",
    "where food comes from",
    2,
  ),
  pickup: sample("Tricycle from Tanay town to the site, ₱300 one way, booked through us", "pick-up from the drop-off", 2),
  directions: sample(
    "After the chapel with the blue roof, take the first gravel road on the left. If you reach the gas station, you have gone too far.",
    "last-mile directions with a landmark",
    8,
  ),
  seasonDates: sample("Open all year; cabins stay at this site at least through May 2027", "dates a cabin is at this site", 9),
  day: sample(
    {
      morning: {
        title: "Above the clouds",
        text: "On some mornings the clouds sit below the ridge. Take a coffee on the 5-minute walk to the sunrise viewpoint.",
      },
      afternoon: {
        title: "Falls and trails",
        text: "Swim at Daranak Falls, 15 minutes by car, or walk the Masungi trails if you booked ahead.",
      },
      evening: {
        title: "Lights below",
        text: "Cook what you bought at the Tanay market and watch the lights of the towns below come on.",
      },
    },
    "a day at the site: morning, afternoon and evening",
    2,
  ),
};

/**
 * Planned areas as location pages (3 Dec 2026). Every field is a SAMPLE (owner, 3 Dec: "input all of the
 * information for now"), the same rule as the first site: realistic, tagged as a sample in the code, never a
 * fact. Nearby places are real, well-known places near each area; their travel times are estimates. Directions
 * name no invented landmark: the exact spot and route go out before the stay (decision 8).
 * Planned areas are not in `site.locations`, so no form or list offers them for booking.
 */
type PlannedDetails = {
  cabins: number;
  rate: number;
  lastMile: string;
  parking: string;
  publicTransport: string;
  pickup: string;
  nearby: { name: string; time: string }[];
  food: string;
  day: ADay;
};

const PLANNED: Record<string, PlannedDetails> = {
  "itogon-pines": {
    cabins: 5, rate: 5500,
    lastMile: "Concrete road to the barangay, then 800 m of gravel through the pines; most cars pass, slowly after rain.",
    parking: "A 150 m walk on a pine-needle path",
    publicTransport: "Bus from Manila to Baguio, then a taxi to Itogon (about 40 minutes)",
    pickup: "Taxi from Baguio City to the site, about ₱600 one way, booked through us",
    nearby: [
      { name: "Baguio City centre and Session Road", time: "40 minutes by car" },
      { name: "Mines View Park", time: "35 minutes by car" },
      { name: "Camp John Hay", time: "40 minutes by car" },
      { name: "BenCab Museum", time: "1 hour by car" },
    ],
    food: "No restaurant on site. Buy groceries in Baguio on the way; the cabin has a kitchenette and the deck a grill.",
    day: {
      morning: { title: "Mist in the pines", text: "Wake to cool air and mist in the trees. Have coffee on the deck, then walk the path under the pines." },
      afternoon: { title: "Into Baguio", text: "Drive 40 minutes to Baguio for Session Road, Mines View Park or Camp John Hay, and buy groceries on the way back." },
      evening: { title: "A cold night in", text: "Nights are cool up here. Grill on the deck, then put on a jacket and look at the stars." },
    },
  },
  "nasugbu-cove": {
    cabins: 6, rate: 6000,
    lastMile: "Paved coastal road, then 500 m of packed dirt down to the cove; fine for any car in dry weather.",
    parking: "A 100 m walk on a grassy path",
    publicTransport: "Bus from Manila (Pasay) to Nasugbu town, then a tricycle",
    pickup: "Tricycle from Nasugbu town to the site, ₱250 one way, booked through us",
    nearby: [
      { name: "Nasugbu public market", time: "20 minutes by car" },
      { name: "Mount Batulao trailhead", time: "45 minutes by car" },
      { name: "Boat trips to Fortune Island (book ahead)", time: "30 minutes to the jump-off" },
      { name: "Swimming cove below the site", time: "5-minute walk" },
    ],
    food: "No restaurant on site. Buy fish and groceries at the Nasugbu market; the deck has a grill.",
    day: {
      morning: { title: "A swim before the heat", text: "Walk 5 minutes down to the cove and swim while the water is calm." },
      afternoon: { title: "Island or mountain", text: "Take a boat to Fortune Island (book ahead), or climb Mount Batulao, 45 minutes away." },
      evening: { title: "Sunset over the sea", text: "Grill fish from the Nasugbu market on the deck and watch the sun go down over the water." },
    },
  },
  "liwliwa-headland": {
    cabins: 4, rate: 5000,
    lastMile: "Paved road to Liwliwa, then 300 m of sand track; high cars are best when the sand is soft.",
    parking: "A 150 m walk on a sandy path",
    publicTransport: "Bus from Manila to San Felipe or San Narciso, then a tricycle to Liwliwa",
    pickup: "Tricycle from San Felipe town to the site, ₱200 one way, booked through us",
    nearby: [
      { name: "Liwliwa beach and surf schools", time: "5-minute walk" },
      { name: "Boats to Anawangin and Nagsasa coves (from Pundaquit)", time: "1 hour by car" },
      { name: "San Felipe town market", time: "15 minutes by car" },
    ],
    food: "Beach cafés at Liwliwa are a short walk away; buy groceries in San Felipe. The deck has a grill.",
    day: {
      morning: { title: "Learn to surf", text: "Walk 5 minutes to Liwliwa beach. The surf schools there teach beginners." },
      afternoon: { title: "Coves by boat", text: "Drive an hour to Pundaquit and take a boat to Anawangin or Nagsasa cove." },
      evening: { title: "Beach café evening", text: "Watch the sunset from the beach, then eat at one of the beach cafés a short walk away." },
    },
  },
  "baler-shore": {
    cabins: 6, rate: 5000,
    lastMile: "Paved road through Baler town, then 400 m of gravel behind the beach; any car passes.",
    parking: "A 100 m walk under coconut palms",
    publicTransport: "Bus from Manila (Cubao) to Baler, then a tricycle",
    pickup: "Tricycle from the Baler bus stop to the site, ₱150 one way, booked through us",
    nearby: [
      { name: "Sabang Beach surf breaks", time: "10 minutes by car" },
      { name: "Museo de Baler and the old church", time: "15 minutes by car" },
      { name: "Ditumabo Mother Falls", time: "40 minutes by car" },
      { name: "Dicasalarin Cove", time: "40 minutes by car, rough road" },
    ],
    food: "Restaurants in Baler town are 10 minutes away; buy groceries at the public market. The deck has a grill.",
    day: {
      morning: { title: "Sunrise over the Pacific", text: "The coast faces east, so the sun comes up over the sea. Sabang Beach, 10 minutes away, has waves for beginners." },
      afternoon: { title: "Falls and history", text: "Swim at Ditumabo Mother Falls, 40 minutes away, or visit the Museo de Baler and the old church in town." },
      evening: { title: "Dinner in town", text: "Eat in Baler town, 10 minutes away, then fall asleep to the sound of the sea." },
    },
  },
  "el-nido-lagoon": {
    cabins: 5, rate: 7500,
    lastMile: "Paved highway, then 1 km of gravel to the bluff; most cars pass in dry weather.",
    parking: "A 200 m walk on a stone path",
    publicTransport: "Van from Puerto Princesa to El Nido town (about 5 hours), then a tricycle",
    pickup: "Tricycle from El Nido town to the site, ₱300 one way, booked through us",
    nearby: [
      { name: "El Nido town and the island-hopping boats", time: "15 minutes by car" },
      { name: "Las Cabanas Beach at sunset", time: "20 minutes by car" },
      { name: "Nacpan Beach", time: "40 minutes by car" },
    ],
    food: "Restaurants in El Nido town are 15 minutes away; buy groceries there too. The cabin has a kitchenette.",
    day: {
      morning: { title: "Island hopping", text: "The island-hopping boats leave from El Nido town, 15 minutes away. Go early, before it gets hot." },
      afternoon: { title: "A long beach", text: "Spend the afternoon at Nacpan Beach, 40 minutes away." },
      evening: { title: "Sunset at Las Cabanas", text: "Watch the sun set at Las Cabanas Beach, 20 minutes away, then eat in El Nido town." },
    },
  },
  "osmena-peak": {
    cabins: 4, rate: 4500,
    lastMile: "Paved mountain road to Mantalongon, then 600 m of steep concrete; small cars pass in first gear.",
    parking: "A 100 m walk on a grassy ridge path",
    publicTransport: "Bus from Cebu South Bus Terminal to Dalaguete, then a habal-habal up to Mantalongon",
    pickup: "Habal-habal from Dalaguete to the site, ₱250 one way, booked through us",
    nearby: [
      { name: "Osmeña Peak trail (about a 30-minute walk up)", time: "15 minutes by car to the jump-off" },
      { name: "Mantalongon vegetable market", time: "10 minutes by car" },
      { name: "Dalaguete town and beach", time: "40 minutes by car" },
    ],
    food: "No restaurant on site. Buy fresh vegetables at the Mantalongon market; the deck has a grill.",
    day: {
      morning: { title: "Up the peak", text: "Leave early: 15 minutes by car to the trail, then about 30 minutes on foot to the top of Osmeña Peak." },
      afternoon: { title: "Market and coast", text: "Buy vegetables at the Mantalongon market, or drive 40 minutes down to the beach at Dalaguete." },
      evening: { title: "A cool evening", text: "Grill on the deck as the air cools. The highlands are colder than Cebu City." },
    },
  },
  "bilar-forest": {
    cabins: 5, rate: 4500,
    lastMile: "Paved highway, then 400 m of gravel into the forest edge; any car passes.",
    parking: "A 100 m walk under the trees",
    publicTransport: "Bus or van from Tagbilaran (Dao terminal) toward Carmen; get off in Bilar",
    pickup: "Tricycle from Bilar town to the site, ₱150 one way, booked through us",
    nearby: [
      { name: "Bilar Man-Made Forest", time: "10 minutes by car" },
      { name: "Loboc River", time: "25 minutes by car" },
      { name: "Chocolate Hills viewpoint, Carmen", time: "30 minutes by car" },
      { name: "Philippine Tarsier Sanctuary, Corella", time: "45 minutes by car" },
    ],
    food: "Eateries in Bilar and Loboc are nearby; buy groceries in Tagbilaran on the way. The deck has a grill.",
    day: {
      morning: { title: "Walk in the forest", text: "Walk under the tall trees of the Bilar Man-Made Forest, 10 minutes away, while it is still cool." },
      afternoon: { title: "Hills and tarsiers", text: "See the Chocolate Hills in Carmen, 30 minutes away, or the tarsiers at the sanctuary in Corella." },
      evening: { title: "By the river", text: "Eat in Loboc by the river, 25 minutes away, then come back to the quiet of the forest." },
    },
  },
  "dahilayan-pasture": {
    cabins: 6, rate: 5000,
    lastMile: "Paved road up to Dahilayan, then 700 m of gravel across the pasture; most cars pass.",
    parking: "A 150 m walk across the grass",
    publicTransport: "Bus or jeepney from Cagayan de Oro (Agora terminal) to Manolo Fortich, then a habal-habal",
    pickup: "Habal-habal from Manolo Fortich to the site, ₱250 one way, booked through us",
    nearby: [
      { name: "Dahilayan Adventure Park", time: "10 minutes by car" },
      { name: "Pineapple plantation viewpoints", time: "30 minutes by car" },
      { name: "Mount Kitanglad foothills", time: "20 minutes by car" },
    ],
    food: "Restaurants at the adventure park are 10 minutes away; buy groceries in Manolo Fortich. The deck has a grill.",
    day: {
      morning: { title: "Breakfast with a view", text: "Eat on the deck with the pasture in front of you and the Mount Kitanglad foothills behind." },
      afternoon: { title: "Zipline or pineapples", text: "Ride the zipline at Dahilayan Adventure Park, 10 minutes away, or drive to the pineapple plantation viewpoints." },
      evening: { title: "Stars over the pasture", text: "It gets cool after sunset at this height. Grill on the deck and look at the stars." },
    },
  },
  "marilog-highlands": {
    cabins: 4, rate: 4500,
    lastMile: "Paved highway, then 1 km of gravel through farms; high cars are best after rain.",
    parking: "A 200 m walk on a forest path",
    publicTransport: "Bus from Davao City (Ecoland terminal) toward Bukidnon; get off in Marilog",
    pickup: "Habal-habal from the Marilog highway stop to the site, ₱200 one way, booked through us",
    nearby: [
      { name: "Highland vegetable and coffee farms", time: "10 minutes by car" },
      { name: "Marilog district market", time: "15 minutes by car" },
      { name: "Davao City centre", time: "2 hours by car" },
    ],
    food: "No restaurant on site. Buy groceries in Davao City or at the Marilog market; the deck has a grill.",
    day: {
      morning: { title: "Coffee at the farm", text: "Visit the highland vegetable and coffee farms, 10 minutes away." },
      afternoon: { title: "Market or rest", text: "Buy fruit and vegetables at the Marilog market, 15 minutes away, or rest on the deck." },
      evening: { title: "A quiet night", text: "Grill on the deck and enjoy a cool, quiet night far from the city." },
    },
  },
};

const plannedLocations: Location[] = areas
  .filter((a) => a.status === "planned")
  .map((a) => {
    const d = PLANNED[a.slug];
    return {
      slug: a.slug,
      status: "planned",
      photo: a.image,
      name: sample(a.name, "name of this planned site", 2),
      area: sample(a.province, "province or area", 2),
      driveFromManila: sample(`about ${a.drive} from ${a.from}`, "drive time from the nearest main city", 2),
      cabins: sample(d.cabins, "number of cabins at this site", 2),
      sleeps: cabinSleeps,
      fromRate: sample(d.rate, "nightly rate for 2 at this site", 5),
      weather: sample(a.weather, "typical weather", 2),
      sentence: sample(a.sentence, "one line about the site", 2),
      lastMile: sample(d.lastMile, "last-mile road condition", 2),
      parking: sample(d.parking, "walk from parking to the cabin", 2),
      publicTransport: sample(d.publicTransport, "nearest public transport drop-off", 2),
      mapArea: sample(a.near, "approximate area shown on the map", 8),
      nearby: sample(d.nearby, "things to do within 30 minutes", 2),
      food: sample(d.food, "where food comes from", 2),
      pickup: sample(d.pickup, "pick-up from the drop-off", 2),
      directions: sample(
        "We send the exact spot, a pinned map and the last turns 3 days before your stay.",
        "last-mile directions",
        8,
      ),
      seasonDates: sample("Planned area: not open yet. Opening date to follow.", "when this site opens", 2),
      day: sample(d.day, "a day at this site: morning, afternoon and evening", 2),
    } satisfies Location;
  });

export const site = {
  brand: {
    name: "Sthenara",
    nameMeaning: sample("From the Greek sthenos, strength", "what the name Sthenara means", 11) as Fact<string>,
    whoRunsIt: sample("A small team based in the Philippines", "who runs Sthenara", 11) as Fact<string>,
    businessName: sample("Sthenara Stays (business registration to follow)", "registered business name", 11) as Fact<string>,
    ownerStory: sample(
      "We wanted a night outside Manila that did not mean a resort or a long flight. A cabin on wheels lets us put it on a ridge or beside a field that a building could never use, and look after you while you are there.",
      "the owner's own story",
      11,
    ) as Fact<string>,
    benefits: sample(
      [
        { title: "Sleep well", text: "A queen bed, aircon, and blackout curtains." },
        { title: "Cook your own", text: "A kitchenette inside and a grill outside." },
        { title: "Step outside", text: "A deck facing the view, and trails nearby." },
      ],
      "three short benefit labels",
      10,
    ) as Fact<{ title: string; text: string }[]>,
  },
  contact: {
    replyTime: sample("We reply the same day, 8 AM to 8 PM", "when Sthenara replies", 6) as Fact<string>,
    phone: sample("+63 917 000 0000", "phone number", 6) as Fact<string>,
    messengerPage: sample("sthenara", "Messenger page", 6) as Fact<string>,
    viberNumber: sample("+63 917 000 0000", "Viber number", 6) as Fact<string>,
    email: sample("hello@sthenara.example", "email address", 6) as Fact<string>,
  },
  guest: {
    main: sample("Couples and small groups from Metro Manila", "main guest", 1) as Fact<string>,
    difference: sample(
      "A cabin you can reach in an afternoon, with the drive time, the full cabin spec, and the terms written down before you book",
      "what sets Sthenara apart",
      10,
    ) as Fact<string>,
  },
  land: sample("Leased from private landowners", "whose land the cabins stand on", 3) as Fact<string>,
  cabin: {
    name: known("The Sthenara cabin") as Fact<string>,
    sleeps: cabinSleeps,
    areaSqm: sample(20, "floor area in sqm", 4) as Fact<number>,
    beds: sample("1 queen bed", "bed sizes", 4) as Fact<string>,
    bathroom: sample("Private toilet and hot shower", "bathroom", 4) as Fact<string>,
    kitchen: sample("Kitchenette with a 2-burner stove, small fridge, kettle, and basic cookware", "kitchen", 4) as Fact<string>,
    outdoorCooking: sample("Charcoal grill, outdoor table, and 2 chairs on the deck", "outdoor cooking setup", 4) as Fact<string>,
    inventory: sample(
      [
        "Pot, pan, kettle, plates, cups, and cutlery for 4",
        "Bed linen, 2 bath towels per guest, and a beach towel",
        "Soap, shampoo, and toilet paper",
        "First-aid kit, flashlight, and insect repellent",
        "Drinking water dispenser with a 5-gallon refill",
      ],
      "what is in the cabin",
      4,
    ) as Fact<string[]>,
    limitDetails: sample(
      [
        { q: "Hot water", a: "Hot shower from an electric heater; it can run short if two people shower back to back." },
        { q: "Power cuts", a: "A backup battery keeps the lights, fan, and phone charging going for about 8 hours; aircon stops until power returns." },
        { q: "Insects", a: "Screens on every window and the door; we leave repellent in the cabin." },
      ],
      "practical limits",
      4,
    ) as Fact<{ q: string; a: string }[]>,
    cooling: sample("Aircon", "aircon or fan", 4) as Fact<string>,
    power: sample("Mains power with a backup battery", "power", 4) as Fact<string>,
    water: sample("Running water from the site supply", "water", 4) as Fact<string>,
    signal: sample("Mobile signal (Globe and Smart); no Wi-Fi", "Wi-Fi and phone signal", 4) as Fact<string>,
    limits: sample("No Wi-Fi, no TV, and no pool. Hot water can run short at busy times.", "what the cabin does not have", 4) as Fact<string>,
    towable: known("The cabin sits on wheels and can be towed to a new site.") as Fact<string>,
  },
  rates: {
    nightlyFor2,
    extraGuest: sample(500, "extra-guest fee per night (up to 2 extra guests, on floor mattresses)", 5) as Fact<number>,
    weekend: sample(6000, "weekend and holiday rate", 5) as Fact<number>,
    breakfast: sample("Not included; you can cook in the cabin", "whether breakfast is included", 5) as Fact<string>,
    promo: sample(
      "Weekday stays, Sunday to Thursday night: 10% off. Book by January 31, 2027, for stays through March 31, 2027.",
      "current promotion",
      5,
    ) as Fact<string>,
    rateTypes: sample(
      [
        { name: "Flexible", rule: "Rebook for free with 7 days' notice." },
        { name: "Saver", rule: "10% less; no rebooking or refund." },
      ],
      "rate types",
      5,
    ) as Fact<{ name: string; rule: string }[]>,
  },
  policies: {
    /**
     * The law, not a sample (decision 16, 4 Dec 2026): RA 9994 (Expanded Senior Citizens Act) and RA 10754 (PWD
     * benefits) give a 20% discount and VAT exemption on lodging for the holder's own use. Shown on /book (check step
     * and terms box) and /before-you-go.
     */
    seniorPwd: known(
      "Senior citizens and persons with disability get 20% off their own share of the stay, with no VAT on it (RA 9994 and RA 10754). Show your senior citizen or PWD ID at check-in.",
    ) as Fact<string>,
    checkIn: sample("2 PM", "check-in time", 7) as Fact<string>,
    checkOut: sample("11 AM", "check-out time", 7) as Fact<string>,
    deposit: sample("50% to confirm your dates, by GCash or bank transfer", "deposit amount and how to pay it", 7) as Fact<string>,
    cancellation: sample("Rebook for free with 7 days' notice. Deposits are not refunded.", "cancellation and rebooking window", 7) as Fact<string>,
    weather: sample("Free rebooking if a typhoon signal is raised for the area", "bad-weather rebooking rule", 7) as Fact<string>,
    pets: sample("Dogs welcome, ₱500 per stay", "pet rule", 7) as Fact<string>,
    payment: sample("GCash or bank transfer", "payment methods", 6) as Fact<string>,
    exactLocation: sample("We send the exact spot and directions 3 days before your stay.", "whether the exact location is shown before booking", 8) as Fact<string>,
    moves: sample("A cabin stays at a site for at least a season. If yours will move before your stay, we tell you by message.", "how often cabins move and how guests are told", 9) as Fact<string>,
    /** How reviews are checked and shown (4 Dec 2026, decision 7, house policies). Published reviews live in content/reviews.ts. */
    reviews: sample(
      "Only guests who stayed can write a review. We check each one against a booking, then show it whether it is good or bad. We never edit reviews or pay for them, and we may reply.",
      "how reviews are checked and shown",
      7,
    ) as Fact<string>,
    arrival: sample("Self check-in: we send you a door code on the day.", "how arrival works: self check-in or a host on site", 7) as Fact<string>,
    minStay: sample("1 night on weekdays, 2 nights on weekends and holidays", "minimum stay", 7) as Fact<string>,
    children: sample("Children welcome; a floor mattress for up to 2 extra guests, ₱500 each per night", "children and extra bedding", 7) as Fact<string>,
    smoking: sample("No smoking inside the cabin; outside on the deck only", "smoking rule", 7) as Fact<string>,
    quietHours: sample("10 PM to 7 AM", "quiet hours", 7) as Fact<string>,
    fires: sample("Grill only in the grill; no open fires in the dry season (March to May)", "fires and outdoor cooking rule", 7) as Fact<string>,
  },
  packing: {
    siteItems: sample("Closed shoes for the path to the cabin", "items to bring for this site", 2) as Fact<string>,
    provided: sample("Linen, towels, soap, and shampoo", "linen, towels and toiletries in the cabin", 4) as Fact<string>,
  },
  groups: {
    maxGuests: sample(12, "most guests per site", 4) as Fact<number>,
    minNights: sample(2, "minimum nights for groups", 7) as Fact<number>,
    packages: sample("Up to 6 guests (3 cabins) or up to 12 guests (the whole site)", "group packages by headcount", 5) as Fact<string>,
    buyout: sample("Book the whole site for up to 12 guests, 2-night minimum", "whole-site booking rules", 7) as Fact<string>,
    /**
     * Group packages (samples, decision 5). Each package carries its own rules, so choosing one on /groups shows
     * its numbers (owner, 3 Dec 2026).
     */
    packageList: sample(
      [
        {
          name: "3 cabins",
          guests: "Up to 6 guests",
          price: 13500,
          cabins: 3,
          maxGuests: 6,
          guestsPerCabin: "2 guests per cabin, 6 in all",
          minStay: "1 night (2 nights on weekends and holidays)",
          wholeSite: "No: the other 3 cabins stay open to other guests",
          extraGuests: "₱500 per head per night, 1 per cabin on a floor mattress (up to 9 guests in all)",
          rebooking: "Rebook for free with 7 days' notice. Deposits are not refunded.",
          leadTime: "Ask at least 4 weeks ahead",
          cabinNote: "3 of the site's 6 cabins, placed side by side",
        },
        {
          name: "The whole site (6 cabins)",
          guests: "Up to 12 guests",
          price: 27000,
          cabins: 6,
          maxGuests: 12,
          guestsPerCabin: "2 guests per cabin, 12 in all",
          minStay: "2 nights",
          wholeSite: "Yes: all 6 cabins and the grounds are yours, with no other guests",
          extraGuests: "Not available: 12 guests is the site's limit",
          rebooking: "Rebook for free with 30 days' notice. Deposits are not refunded.",
          leadTime: "Ask at least 3 months ahead",
          cabinNote: "All 6 cabins at the site",
        },
      ],
      "group packages by headcount, price per night",
      5,
    ) as Fact<GroupPackage[]>,
    leadTime: sample("Ask at least 4 weeks ahead; whole-site bookings 3 months ahead", "how far ahead groups should ask", 7) as Fact<string>,
  },
  /** Bookable sites: forms, lists and Book buttons use only these. */
  locations: [firstSite] as Location[],
  /** Planned areas: each has a page, none can be booked yet. */
  plannedLocations,
};

/** Every location page: bookable sites first, then planned areas. */
export const locationPages: Location[] = [...site.locations, ...site.plannedLocations];

export function getLocation(slug: string): Location | undefined {
  return locationPages.find((l) => l.slug === slug);
}
