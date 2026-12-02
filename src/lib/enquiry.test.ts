import { describe, expect, it } from "vitest";
import { site } from "@/content/site";
import { isSample } from "@/content/types";
import { buildEnquiryMessage, handoffs, nightsBetween, validateEnquiry } from "./enquiry";

const ok = {
  site: "first-site",
  checkIn: "2027-01-08",
  checkOut: "2027-01-10",
  guests: 2,
  name: "Ana",
  contact: "0917 000 0000",
};

describe("nightsBetween", () => {
  it("counts nights", () => expect(nightsBetween("2027-01-08", "2027-01-10")).toBe(2));
  it("is 0 when check-out is not after check-in", () => expect(nightsBetween("2027-01-10", "2027-01-10")).toBe(0));
  it("is 0 for an invalid date", () => expect(nightsBetween("", "2027-01-10")).toBe(0));
});

describe("validateEnquiry", () => {
  it("accepts a complete enquiry", () => expect(validateEnquiry(ok)).toEqual({}));
  it("asks for check-out after check-in", () =>
    expect(validateEnquiry({ ...ok, checkOut: "2027-01-07" }).checkOut).toBe("Pick a check-out date after check-in."));
  it("asks for a name", () => expect(validateEnquiry({ ...ok, name: " " }).name).toBe("Tell us your name."));
  it("asks for at least one guest", () => expect(validateEnquiry({ ...ok, guests: 0 }).guests).toBe("Add at least 1 guest."));
  it("asks for a way to reply", () =>
    expect(validateEnquiry({ ...ok, contact: "" }).contact).toBe("Add a mobile number or email so we can reply."));
});

describe("buildEnquiryMessage", () => {
  it("lists the stay in plain lines", () => {
    const m = buildEnquiryMessage(ok, "First site");
    expect(m).toContain("Site: First site");
    expect(m).toContain("Dates: 2027-01-08 to 2027-01-10 (2 nights)");
    expect(m).toContain("Guests: 2");
    expect(m).toContain("Name: Ana");
    expect(m).not.toContain("Message:");
  });
  it("adds the optional message", () =>
    expect(buildEnquiryMessage({ ...ok, message: "Arriving late" }, "First site")).toContain("Message: Arriving late"));
  it("uses a custom opening line", () =>
    expect(buildEnquiryMessage(ok, "First site", "Group enquiry").split("\n")[0]).toBe("Group enquiry"));
});

describe("handoffs", () => {
  it("returns three channels, disabled while contact details are only samples", () => {
    const h = handoffs("hello");
    expect(h.map((x) => x.channel)).toEqual(["messenger", "viber", "email"]);
    expect(h.every((x) => x.href === null && x.pendingDecision === 6)).toBe(true);
  });
  it("never builds a link from a sample Messenger page", () => {
    expect(isSample(site.contact.messengerPage)).toBe(true);
    expect(handoffs("hello").find((x) => x.channel === "messenger")?.href).toBeNull();
  });
});
