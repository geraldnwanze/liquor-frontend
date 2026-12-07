import { defineConfig, devices } from "@playwright/test";

// The tests run against a production build, as shoppers get it. Their own ports and build folder let them run while
// the everyday dev servers are up.
const WEB_PORT = 3100;
const API_PORT = 8100;

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./e2e/.tmp/results",
  // One database and one web server are shared, and the staff test changes the account it signs in with.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${WEB_PORT}`, trace: "retain-on-failure", serviceWorkers: "block" },
  webServer: [
    {
      command: "node e2e/start-api.mjs",
      url: `http://localhost:${API_PORT}/api/v1/settings/public`,
      env: { E2E_API_PORT: String(API_PORT), E2E_WEB_PORT: String(WEB_PORT) },
      // Always a fresh database.
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      // Built after the API is up, because the build reads the catalogue from it. The old build folder goes first: its
      // cache would still hold products from the last run's database.
      command: `rm -rf .next-e2e && npx next build && npx next start --port ${WEB_PORT}`,
      url: `http://localhost:${WEB_PORT}/robots.txt`,
      env: {
        NEXT_DIST_DIR: ".next-e2e",
        API_BASE_URL: `http://localhost:${API_PORT}/api/v1`,
        NEXT_PUBLIC_SITE_URL: `http://localhost:${WEB_PORT}`,
        ENABLE_FAKE_PAYMENTS: "1",
      },
      reuseExistingServer: false,
      timeout: 300_000,
    },
  ],
});
