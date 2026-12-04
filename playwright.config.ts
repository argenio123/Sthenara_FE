import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests for the inquiry forms (Book, Groups, Host), 4 Dec 2026. Run with `npm run test:e2e`.
 *
 * Playwright builds the site and starts it on its own port (3100), so the dev server on 3000 is untouched, and
 * points INQUIRIES_FILE at .e2e/inquiries.jsonl, so test inquiries never land among real ones in data/. One worker:
 * the API allows 5 inquiries a minute from one address, and the tests read back the saved file in order.
 */
const PORT = 3100;

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  timeout: 30_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 300_000,
    env: { INQUIRIES_FILE: ".e2e/inquiries.jsonl" },
  },
});
