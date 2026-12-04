import { expect, test, type Page } from "@playwright/test";
import { expectPrivacyNotice, manilaDate, savedInquiries, sentReference } from "./helpers";

/** /groups: the group inquiry under "Ask about groups". Form, then "Send inquiry" (saved by /api/inquiries). */
async function fillGroup(page: Page, guests: string, name = "Dela Cruz family") {
  await page.getByLabel("Check-in").fill(manilaDate(60));
  await page.getByLabel("Check-out").fill(manilaDate(62));
  await page.getByLabel("Guests in total").fill(guests);
  await page.getByLabel("Your name").fill(name);
  await page.getByLabel("Mobile or email").fill("0917 555 0000");
}

test.describe("Groups form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/groups#ask");
    await expect(page.getByRole("heading", { name: "Ask about groups" })).toBeVisible();
  });

  test("names every missing field and moves focus to the first one", async ({ page }) => {
    await expectPrivacyNotice(page);
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page.getByText("Pick a check-in date.")).toBeVisible();
    await expect(page.getByText("Tell us your name.")).toBeVisible();
    await expect(page.getByText("Add a mobile number or email so we can reply.")).toBeVisible();
    await expect(page.getByLabel("Check-in")).toBeFocused();
  });

  test("refuses a check-out on or before check-in", async ({ page }) => {
    await fillGroup(page, "8");
    await page.getByLabel("Check-out").fill(manilaDate(60));
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Pick a check-out date after check-in.")).toBeVisible();
    await expect(page.getByLabel("Check-out")).toBeFocused();
  });

  test("sends a group inquiry, shows its reference and saves it", async ({ page }) => {
    await fillGroup(page, "12");
    await page.getByLabel("Anything else (optional)").fill("Two families, one birthday.");
    await page.getByRole("button", { name: "Continue" }).click();

    const heading = page.getByRole("heading", { name: "Send your inquiry" });
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();
    await page.getByRole("button", { name: "Send inquiry" }).click();
    const reference = await sentReference(page);

    expect(savedInquiries().find((r) => r.reference === reference)).toMatchObject({
      type: "group",
      site: "first-site",
      checkIn: manilaDate(60),
      checkOut: manilaDate(62),
      guests: 12,
      name: "Dela Cruz family",
      contact: "0917 555 0000",
      message: "Two families, one birthday.",
    });
  });

  test("shows the server's answer when it refuses an inquiry, and saves nothing", async ({ page }) => {
    const before = savedInquiries().length;
    await fillGroup(page, "61", "Too many guests test");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Send inquiry" }).click();

    await expect(page.getByRole("alert").filter({ hasText: "For more than 60 guests, message us directly." })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Inquiry sent" })).toHaveCount(0);
    expect(savedInquiries().length).toBe(before);
  });

  test("group packages: arrow keys choose a package", async ({ page }) => {
    await page.goto("/groups");
    const group = page.getByRole("radiogroup", { name: "Group packages" });
    const radios = group.getByRole("radio");
    const checked = async () => (await radios.evaluateAll((els) => els.findIndex((e) => e.getAttribute("aria-checked") === "true")));

    const start = await checked();
    await radios.nth(start).focus();
    await page.keyboard.press("ArrowRight");
    const count = await radios.count();
    expect(await checked()).toBe((start + 1) % count);
    await expect(radios.nth((start + 1) % count)).toBeFocused();
    await page.keyboard.press("End");
    expect(await checked()).toBe(count - 1);
    // Only the chosen package is a Tab stop.
    await expect(group.locator('[role="radio"][tabindex="0"]')).toHaveCount(1);
  });
});
