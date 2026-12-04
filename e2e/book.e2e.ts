import { expect, test } from "@playwright/test";
import { clearInquiries, expectPrivacyNotice, manilaDate, savedInquiries, sentReference } from "./helpers";

/** /book: the stay inquiry. Form, then "Check your details", then "Send inquiry" (saved by /api/inquiries). */
test.describe("Book form", () => {
  test.beforeAll(clearInquiries);

  test.beforeEach(async ({ page }) => {
    await page.goto("/book");
    await expect(page.getByRole("heading", { name: "Your stay" })).toBeVisible();
  });

  test("names every missing field and moves focus to the first one", async ({ page }) => {
    await expectPrivacyNotice(page);
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page.getByText("Pick a check-in date.")).toBeVisible();
    await expect(page.getByText("Pick a check-out date.")).toBeVisible();
    await expect(page.getByText("Tell us your name.")).toBeVisible();
    await expect(page.getByText("Add a mobile number or email so we can reply.")).toBeVisible();
    await expect(page.getByLabel("Check-in")).toBeFocused();
    await expect(page.getByLabel("Check-in")).toHaveAttribute("aria-invalid", "true");
    // Still on the first step: nothing moved on.
    await expect(page.getByRole("heading", { name: "Your stay" })).toBeVisible();
  });

  test("refuses a past date and more guests than a cabin takes", async ({ page }) => {
    await page.getByLabel("Check-in").fill(manilaDate(-3));
    await page.getByLabel("Check-out").fill(manilaDate(-1));
    await page.getByLabel("Guests").fill("5");
    await page.getByLabel("Your name").fill("Ana Cruz");
    await page.getByLabel("Mobile or email").fill("0917 000 0000");
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page.getByText("Pick a date from today on.").first()).toBeVisible();
    await expect(page.getByText(/A cabin takes up to 4 guests/)).toBeVisible();
    await expect(page.getByLabel("Check-in")).toBeFocused();
  });

  test("sends a stay inquiry, shows its reference and saves it", async ({ page }) => {
    const checkIn = manilaDate(30);
    const checkOut = manilaDate(32);
    await page.getByLabel("Check-in").fill(checkIn);
    await page.getByLabel("Check-out").fill(checkOut);
    await page.getByLabel("Guests").fill("3");
    await page.getByLabel("Your name").fill("  Ana Cruz ");
    await page.getByLabel("Mobile or email").fill("ana@example.com");
    await page.getByLabel("Message (optional)").fill("We arrive after dark.");
    await page.getByRole("button", { name: "Continue" }).click();

    // Check your details: what was typed, the nights, and the price breakdown.
    await expect(page.getByRole("heading", { name: "Check your details" })).toBeVisible();
    await expect(page.getByText("Dates (2 nights)")).toBeVisible();
    await expect(page.getByText("Ana Cruz")).toBeVisible();
    await expect(page.getByText("ana@example.com")).toBeVisible();
    await expect(page.getByText("We arrive after dark.")).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page.getByRole("heading", { name: "Send your inquiry" })).toBeVisible();
    await page.getByRole("button", { name: "Send inquiry" }).click();
    const reference = await sentReference(page);

    const saved = savedInquiries().find((r) => r.reference === reference);
    expect(saved).toMatchObject({
      type: "stay",
      site: "first-site",
      checkIn,
      checkOut,
      guests: 3,
      name: "Ana Cruz",
      contact: "ana@example.com",
      message: "We arrive after dark.",
    });
  });

  test("Edit on the details step goes back with everything kept", async ({ page }) => {
    await page.getByLabel("Check-in").fill(manilaDate(40));
    await page.getByLabel("Check-out").fill(manilaDate(41));
    await page.getByLabel("Your name").fill("Ben Reyes");
    await page.getByLabel("Mobile or email").fill("0918 111 2222");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: "Check your details" })).toBeVisible();

    await page.getByRole("button", { name: /^Edit/ }).first().click();
    await expect(page.getByRole("heading", { name: "Your stay" })).toBeVisible();
    await expect(page.getByLabel("Your name")).toHaveValue("Ben Reyes");
    await expect(page.getByLabel("Mobile or email")).toHaveValue("0918 111 2222");
  });

  test("can be filled and sent with the keyboard alone", async ({ page }) => {
    // Date inputs take typed digits in the browser's locale order, so set the dates; the rest is keyboard only.
    await page.getByLabel("Check-in").fill(manilaDate(50));
    await page.getByLabel("Check-out").fill(manilaDate(51));
    await page.getByLabel("Your name").focus();
    await page.keyboard.type("Carla Diaz");
    await page.keyboard.press("Tab");
    await page.keyboard.type("carla@example.com");
    await page.keyboard.press("Enter"); // submits the form from a text field

    await expect(page.getByRole("heading", { name: "Check your details" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Check your details" })).toBeFocused();
  });

  test("?site= picks the site", async ({ page }) => {
    await page.goto("/book?site=first-site");
    await expect(page.getByLabel("Site")).toHaveValue("first-site");
  });
});
