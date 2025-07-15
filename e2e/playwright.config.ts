import { defineConfig, devices } from "@playwright/test";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

export default defineConfig({
  testDir: "./src/tests",
  forbidOnly: !!process.env.CI,
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["html", { open: process.env.CI ? "never" : "on-failure" }]],
  
  use: {
    baseURL: process.env.DEMOQA || "https://demoqa.com",
    actionTimeout: 30000,
    navigationTimeout: 60000,
    screenshot: {
      fullPage: true,
      mode: "only-on-failure",
    },
    trace: "retain-on-failure",
    video: "retain-on-failure",
  },
  
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});