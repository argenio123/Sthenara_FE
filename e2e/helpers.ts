import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { expect, type Page } from "@playwright/test";

/** The throwaway file the test server saves inquiries to (playwright.config.ts). */
export const INQUIRIES_FILE = path.join(process.cwd(), ".e2e", "inquiries.jsonl");

export type SavedInquiry = {
  reference: string;
  type: "stay" | "group";
  site: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  name: string;
  contact: string;
  message?: string;
};

export function clearInquiries() {
  rmSync(INQUIRIES_FILE, { force: true });
}

export function savedInquiries(): SavedInquiry[] {
  if (!existsSync(INQUIRIES_FILE)) return [];
  return readFileSync(INQUIRIES_FILE, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as SavedInquiry);
}

/** A date `days` from today in Manila, as yyyy-mm-dd (the forms check dates against Manila time). */
export function manilaDate(days: number): string {
  const now = new Date(Date.now() + 8 * 60 * 60 * 1000);
  now.setUTCDate(now.getUTCDate() + days);
  return now.toISOString().slice(0, 10);
}

/** Every form shows the short privacy notice, linking to /privacy. */
export async function expectPrivacyNotice(page: Page) {
  await expect(page.getByRole("link", { name: "Privacy notice" }).first()).toHaveAttribute("href", "/privacy");
}

/** The reference shown after "Send inquiry", e.g. STH-7K2Q. */
export async function sentReference(page: Page): Promise<string> {
  await expect(page.getByRole("heading", { name: "Inquiry sent" })).toBeVisible();
  const ref = (await page.locator("strong.font-mono").first().textContent())?.trim() ?? "";
  expect(ref).toMatch(/^STH-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/); // inquiryStore REF_ALPHABET
  return ref;
}
