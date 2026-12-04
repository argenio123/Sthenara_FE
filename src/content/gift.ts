import { cabinTypes } from "./cabins";

/**
 * Gift a stay (4 Dec 2026), /gift. A gift card is a fixed peso value that comes off the total of any stay.
 *
 * SAMPLES (decision 5): the amounts follow the sample cabin rates in cabins.ts, so each card can say what it covers.
 * The terms follow the Gift Check Act of 2017 (RA 10962): a gift card bought for money has no expiry and is honoured
 * until its value is used up. That part is the law, not a sample.
 */
export type GiftAmount = { amount: number; covers: string };

const rate = (slug: string) => cabinTypes.find((c) => c.slug === slug)?.rate ?? 0;

export const giftAmounts: GiftAmount[] = [
  { amount: rate("barrel"), covers: "A weeknight for 2 in the Barrel" },
  { amount: rate("gable"), covers: "A weeknight for 2 in the Gable" },
  { amount: rate("panorama"), covers: "A weeknight for 2 in the Panorama" },
  { amount: rate("gable") * 2, covers: "Two weeknights for 2 in the Gable" },
];

export const giftTerms: string[] = [
  "No expiry: a gift card you pay for is valid until its value is used up (Gift Check Act of 2017, RA 10962).",
  "Use it for any stay at an open site, in any cabin; the value comes off the total and you pay any difference.",
  "If the stay costs less, the rest stays on the card for next time.",
  "It cannot be exchanged for cash.",
  "Anyone who has the gift code can use it, so share it only with the person it is for. Lost it? We can send it again.",
];
