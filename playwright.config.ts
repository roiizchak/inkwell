import { defineConfig, devices } from "@playwright/test";

// E2E runs against the LOCAL Supabase stack + a dev server. globalSetup verifies the stack
// is up and resets the DB for a known-clean state. See DEPLOY.md "Running E2E locally".
export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  // Single worker + serial: the RLS spec depends on the order created by the happy-path spec
  // (shared DB), so tests must not run in parallel.
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: "list",
  // Generous: each spec chains several navigations against a cold dev server, some with
  // their own 15s sub-waits.
  timeout: 60_000,
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
