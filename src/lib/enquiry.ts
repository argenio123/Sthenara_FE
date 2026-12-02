import { site } from "@/content/site";
import { isKnown, type Fact } from "@/content/types";
import { formatNights } from "./format";

export type Enquiry = {
  site: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  name: string;
  contact: string;
  message?: string;
};
export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;
export type Handoff = {
  channel: "messenger" | "viber" | "email";
  label: string;
  href: string | null;
  pendingDecision: number | null;
};

const DAY = 86_400_000;

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = Date.parse(checkIn);
  const b = Date.parse(checkOut);
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return 0;
  return Math.round((b - a) / DAY);
}

export function validateEnquiry(e: Partial<Enquiry>): EnquiryErrors {
  const err: EnquiryErrors = {};
  if (!e.site) err.site = "Pick a site.";
  if (!e.checkIn) err.checkIn = "Pick a check-in date.";
  if (!e.checkOut) err.checkOut = "Pick a check-out date.";
  else if (e.checkIn && nightsBetween(e.checkIn, e.checkOut) === 0) err.checkOut = "Pick a check-out date after check-in.";
  if (!e.guests || e.guests < 1) err.guests = "Add at least 1 guest.";
  if (!e.name || !e.name.trim()) err.name = "Tell us your name.";
  if (!e.contact || !e.contact.trim()) err.contact = "Add a mobile number or email so we can reply.";
  return err;
}

export function buildEnquiryMessage(
  e: Enquiry,
  siteName: string,
  opening = "Hi Sthenara, I'd like to ask about a stay.",
): string {
  const lines = [
    opening,
    `Site: ${siteName}`,
    `Dates: ${e.checkIn} to ${e.checkOut} (${formatNights(nightsBetween(e.checkIn, e.checkOut))})`,
    `Guests: ${e.guests}`,
    `Name: ${e.name.trim()}`,
    `Contact: ${e.contact.trim()}`,
  ];
  if (e.message?.trim()) lines.push(`Message: ${e.message.trim()}`);
  return lines.join("\n");
}

function channel(
  name: Handoff["channel"],
  label: string,
  fact: Fact<string>,
  href: (v: string) => string,
): Handoff {
  return isKnown(fact)
    ? { channel: name, label, href: href(fact.value), pendingDecision: null }
    : { channel: name, label, href: null, pendingDecision: fact.decision };
}

/** Messenger cannot prefill text reliably, so the Book page also offers "Copy message". */
export function handoffs(message: string): Handoff[] {
  const c = site.contact;
  const text = encodeURIComponent(message);
  return [
    channel("messenger", "Send on Messenger", c.messengerPage, (v) => `https://m.me/${encodeURIComponent(v)}`),
    channel("viber", "Send on Viber", c.viberNumber, (v) => `viber://chat?number=${encodeURIComponent(v)}&draft=${text}`),
    channel("email", "Send by email", c.email, (v) => `mailto:${v}?subject=${encodeURIComponent("Stay inquiry")}&body=${text}`),
  ];
}
