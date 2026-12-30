import { defineConfig, devices } from "@playwright/test";

const launchOptions = process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH }
  : {};

// Tests run against the built site served by the real Worker.
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: { baseURL: "http://localhost:8790" },
  projects: [
    {
      name: "chrome",
      use: { ...devices["Desktop Chrome"], launchOptions },
    },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "safari", use: { ...devices["Desktop Safari"] } },
    { name: "iphone", use: { ...devices["iPhone 15"] } },
  ],
  webServer: {
    command: "pnpm exec wrangler dev --port 8790",
    url: "http://localhost:8790",
    timeout: 60_000,
  },
});
