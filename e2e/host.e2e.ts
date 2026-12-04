import { expect, test } from "@playwright/test";
import { expectPrivacyNotice } from "./helpers";

/**
 * /host: "Host a cabin" for landowners. The form builds a message the visitor sends through their own app; nothing
 * is posted to the site.
 */
test.describe("Host form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/host");
    await expect(page.getByRole("heading", { name: "Tell us about your land" })).toBeVisible();
  });

  test("names every missing field and moves focus to the first one", async ({ page }) => {
    await expectPrivacyNotice(page);
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page.getByText("Enter your name.")).toBeVisible();
    await expect(page.getByText("Enter a phone number or email so we can reply.")).toBeVisible();
    await expect(page.getByText("Enter the town and province where the land is.")).toBeVisible();
    await expect(page.getByLabel("Your name")).toBeFocused();
    await expect(page.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");
  });

  test("builds the message from what was typed, without posting anything", async ({ page }) => {
    const posted: string[] = [];
    page.on("request", (r) => {
      if (r.method() === "POST") posted.push(r.url());
    });

    await page.getByLabel("Your name").fill("Rosa Santos");
    await page.getByLabel("Phone or email").fill("rosa@example.com");
    await page.getByLabel("Where the land is").fill("Lucban, Quezon");
    await page.getByLabel("About the land (optional)").fill("Two hectares, a gravel road, a view of Mount Banahaw.");
    await page.getByRole("button", { name: "Continue" }).click();

    const heading = page.getByRole("heading", { name: "Send your message" });
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();

    const message = page.getByLabel("Your message");
    for (const part of ["Rosa Santos", "rosa@example.com", "Lucban, Quezon", "Mount Banahaw"]) {
      await expect(message).toHaveValue(new RegExp(part));
    }
    await expect(page.getByRole("button", { name: "Copy message" })).toBeVisible();
    expect(posted.filter((u) => u.includes("/api/"))).toEqual([]);
  });

  test("Edit goes back to the form with everything kept", async ({ page }) => {
    await page.getByLabel("Your name").fill("Rosa Santos");
    await page.getByLabel("Phone or email").fill("rosa@example.com");
    await page.getByLabel("Where the land is").fill("Lucban, Quezon");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: "Send your message" })).toBeVisible();

    await page.getByRole("button", { name: /^Edit/ }).click();
    await expect(page.getByRole("heading", { name: "Tell us about your land" })).toBeVisible();
    await expect(page.getByLabel("Your name")).toHaveValue("Rosa Santos");
    await expect(page.getByLabel("Where the land is")).toHaveValue("Lucban, Quezon");
  });
});
