import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against a production build (`npm run test:e2e` builds
// first) on its own port, with the test-only AI provider.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PORT = 3200;
const BASE_URL = `http://localhost:${PORT}`;
// Same build with AI turned off, used by e2e/ai-off.spec.ts.
const AI_OFF_PORT = 3201;
const AI_OFF_URL = `http://localhost:${AI_OFF_PORT}`;

export default defineConfig({
  testDir: "e2e",
  // One shared remote dev database: run serially to keep it predictable.
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: `npx next start -p ${PORT}`,
      url: `${BASE_URL}/login`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        AI_PROVIDER: "mock",
        CERTNEST_E2E: "true",
        SITE_URL: BASE_URL,
      },
    },
    {
      command: `npx next start -p ${AI_OFF_PORT}`,
      url: `${AI_OFF_URL}/login`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        AI_PROVIDER: "off",
        SITE_URL: AI_OFF_URL,
      },
    },
  ],
});
