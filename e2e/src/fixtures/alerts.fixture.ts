import { test as base } from "@playwright/test";
import * as dotenv from "dotenv";

import { AlertsPage } from "../pages/AlertsPage";

// Load environment variables
dotenv.config();

type AlertsFixture = {
  alertsPage: AlertsPage;
};

export const test = base.extend<AlertsFixture>({
  alertsPage: async ({ context, page }, use) => {
    let alertsPage: AlertsPage | null = null;

    try {
      // Configure page settings
      await page.setViewportSize({ height: 720, width: 1280 });
      page.setDefaultTimeout(30000);
      page.setDefaultNavigationTimeout(60000);

      // Set up resource blocking at context level for better performance
      await context.route("**/*", async (route) => {
        const url = route.request().url();
        const resourceType = route.request().resourceType();

        // Optimized blocking patterns
        const blockedPatterns = [
          "doubleclick.net",
          "googletagmanager.com",
          "google-analytics.com",
          "googlesyndication.com",
          "facebook.net",
          "securepubads.g.doubleclick.net",
          "adsystem.com",
          "amazon-adsystem.com",
          "media.net",
          "outbrain.com",
          "taboola.com",
          "criteo.com",
          "adnxs.com",
          "rubiconproject.com",
        ];

        const shouldBlock =
          blockedPatterns.some((pattern) => url.includes(pattern)) ||
          (resourceType === "font" && !url.includes("googleapis.com")) ||
          (resourceType === "image" && url.includes("ad"));

        if (shouldBlock) {
          console.log(`Blocking: ${url}`);
          await route.abort();
        } else {
          await route.continue();
        }
      });

      // Set up error handling with improved filtering
      page.on("console", (msg) => {
        if (msg.type() === "error") {
          const text = msg.text();
          // Filter out known non-critical errors
          if (
            !text.includes("Failed to load resource") &&
            !text.includes("net::ERR_FAILED") &&
            !text.includes("advertisement") &&
            !text.includes("doubleclick") &&
            !text.includes("analytics") &&
            !text.includes("gtag") &&
            !text.includes("fbevents")
          ) {
            console.log("Console error:", text);
          }
        }
      });

      page.on("pageerror", (error) => {
        const errorMessage = error.message;
        // Enhanced error filtering to reduce noise
        const ignoredErrorPatterns = [
          "Cannot read properties of null",
          "ResizeObserver loop limit exceeded",
          "setup is not a function",
          "gtag is not defined",
          "fbq is not defined",
          "ga is not defined",
          "Non-Error promise rejection captured",
          "Script error",
        ];

        const shouldIgnore = ignoredErrorPatterns.some((pattern) => errorMessage.includes(pattern));

        if (!shouldIgnore) {
          console.log("Page error:", errorMessage);
        }
      });

      // Initialize page object
      alertsPage = new AlertsPage(page);
      console.log("Initializing AlertsPage...");

      await alertsPage.navigate();

      // Verify page is ready
      const isReady = await alertsPage.isPageReady();
      if (!isReady) {
        throw new Error("AlertsPage failed to initialize properly");
      }

      console.log("AlertsPage initialized successfully");

      // Provide the page object to tests
      await use(alertsPage);
    } catch (error) {
      console.error("Error in AlertsPage fixture:", error);

      // Take screenshot on failure for debugging
      try {
        await page.screenshot({
          fullPage: true,
          path: `test-results/fixture-error-${Date.now()}.png`,
        });
      } catch (screenshotError) {
        console.error("Failed to take screenshot:", screenshotError);
      }

      // If alertsPage wasn't created, create a minimal one to prevent null reference
      if (!alertsPage) {
        alertsPage = new AlertsPage(page);
      }

      throw error;
    } finally {
      // Cleanup resources
      if (alertsPage) {
        console.log("Cleaning up AlertsPage fixture...");
        try {
          // Remove all event listeners
          page.removeAllListeners("dialog");
          page.removeAllListeners("pageerror");
          page.removeAllListeners("console");

          await page.evaluate(() => {
            try {
              // Clear a reasonable range of timeout IDs
              for (let i = 1; i <= 100; i++) {
                clearTimeout(i);
                clearInterval(i);
              }
            } catch {
              // Just catch the error, without using the error object
              console.error("Error during cleanup.");
            }
          });
        } catch (cleanupError) {
          console.error("Cleanup error:", cleanupError);
        }
      }
    }
  },
});

export { expect } from "@playwright/test";
