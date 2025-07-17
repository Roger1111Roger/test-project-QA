import dotenvx from "@dotenvx/dotenvx";
import { defineConfig, devices } from "@playwright/test";

dotenvx.config({
  path: `${__dirname}/.env`,
});

declare global {
  interface BigInt {
    toJSON(): string;
  }
}

BigInt.prototype.toJSON = function (): string {
  return this.toString();
};

/**
 * Optimized Playwright Configuration
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  /* Assertion timeout */
  expect: {
    timeout: 15000,
  },

  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,

  /* Run tests in files in parallel */
  fullyParallel: true,

  /* Test output configuration */
  outputDir: "test-results/",

  /* Configure projects for major browsers */
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],

        /* Optimized launch options for performance */
        launchOptions: {
          args: [
            "--disable-web-security",
            "--disable-features=TranslateUI",
            "--disable-dev-shm-usage",
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-extensions",
            "--disable-plugins",
            "--disable-default-apps",
            "--disable-background-timer-throttling",
            "--disable-renderer-backgrounding",
            "--disable-backgrounding-occluded-windows",
            "--disable-restore-session-state",
            "--disable-translate",
            "--disable-sync",
            "--aggressive-cache-discard",
            "--memory-pressure-off",
            // Only disable GPU in CI environments
            ...(process.env.CI ? ["--disable-gpu"] : []),
          ],
          ignoreDefaultArgs: ["--enable-automation"],
        },
      },
    },
  ],

  /* Reporter to use */
  reporter: [["html", { open: process.env.CI ? "never" : "on-failure" }], ["list"], ["junit", { outputFile: "test-results/results.xml" }]],

  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,

  testDir: "./src/tests",

  /* Global timeout settings */
  timeout: 60000, // 60 seconds per test

  /* Shared settings for all projects */
  use: {
    actionTimeout: 30000,

    /* Base URL */
    baseURL: process.env.DEMOQA ?? "https://demoqa.com",
    /* Context options */
    contextOptions: {
      reducedMotion: "reduce", // Disable animations for faster tests
    },

    /* Ignore HTTPS errors */
    ignoreHTTPSErrors: true,
    /* Timeout settings */
    navigationTimeout: 60000,
    screenshot: {
      fullPage: true,
      mode: "only-on-failure",
    },

    /* Test artifacts */
    trace: "retain-on-failure",

    video: "retain-on-failure",

    /* Viewport optimization */
    viewport: { height: 720, width: 1280 },
  },

  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,

  /* Global setup if needed */
  // globalSetup: require.resolve('./global-setup.ts'),
});
