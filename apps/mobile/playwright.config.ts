import { defineConfig, devices } from "@playwright/test";

// End-to-end tests of the main journeys, run in a real browser against the web preview of the app
// and the real API with its local Postgres database. This tests the WEB build of the app: it
// proves the screens, the flows and the saved data work together, but it is not the iPhone (the
// iPhone is still checked by hand through Expo Go).
//
// Run with `pnpm test:e2e` from the repo root. It needs Postgres running. It starts the API (or
// reuses one already running on port 4000) and the Expo web preview on port 8091 by itself.
const WEB_PORT = 8091;
const API_URL = "http://127.0.0.1:4000";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  globalSetup: "./e2e/global-setup.ts",
  // One at a time: the first request makes Expo build the app (can take a minute), and the tests
  // share one database that is only read.
  workers: 1,
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 20_000 },
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${WEB_PORT}`,
    // A phone-sized window, like the app is designed for (after the preset, so it wins).
    viewport: { width: 430, height: 932 },
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      command: "npx tsx --env-file-if-exists=.env src/index.ts",
      cwd: "../api",
      url: `${API_URL}/api/health`,
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      command: `npx expo start --web --port ${WEB_PORT}`,
      url: `http://localhost:${WEB_PORT}`,
      // Not reused: it must be started with the API address below, and CI=1 keeps Expo from
      // asking questions.
      reuseExistingServer: false,
      timeout: 180_000,
      env: { EXPO_PUBLIC_API_URL: API_URL, CI: "1" },
    },
  ],
});
