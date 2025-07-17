// fixtures/webTables.fixture.ts
import { test as baseTest } from "@playwright/test";

import { WebTablesPage } from "../pages/WebTablesPage";

// eslint-disable-next-line perfectionist/sort-imports
import { TestDataFactory } from "./testDataFactory";

type WebTablesFixture = {
  testDataFactory: typeof TestDataFactory;
  webTablesPage: WebTablesPage;
};

export const webTablesTest = baseTest.extend<WebTablesFixture>({
  testDataFactory: async ({}, use) => {
    await use(TestDataFactory);
  },

  webTablesPage: async ({ page }, use) => {
    // ✅ AD BLOCKING
    await page.route("**/*", async (route) => {
      const url = route.request().url();
      const resourceType = route.request().resourceType();

      // ✅ Allowlist for essential assets
      const essentialPatterns = [
        /\/bundle\.js/,
        /\/main\.js/,
        /\/app\.js/,
        /\/index\.js/,
        /\/webtables/,
        /\/elements/,
        /demoqa\.com.*\.js$/,
        /bootstrap/,
        /jquery/,
        /react/,
        /webpack/,
        /\/static\//,
        /\/assets\//,
      ];

      if (essentialPatterns.some((pattern) => pattern.test(url))) {
        await route.continue();
        return;
      }

      // ✅ Domains to block
      const blockedDomains = [
        "googlesyndication.com",
        "doubleclick.net",
        "googletagmanager.com",
        "ad.plus",
        "mgid.com",
        "outbrain.com",
        "taboola.com",
        "amazon-adsystem.com",
        "googleadservices.com",
        "facebook.com/tr",
        "analytics.google.com",
      ];

      if (blockedDomains.some((domain) => url.includes(domain))) {
        console.log(`🚫 Blocked: ${resourceType} - ${url}`);
        await route.abort();
        return;
      }

      // ✅ Block based on URL patterns
      const adPatterns = [
        /adplus-advertising\.svg/,
        /\/ads\//,
        /\/advertisement\//,
        /\/banner\//,
        /\/tracking\//,
        /\/pixel/,
        /\/beacon/,
        /\/analytics/,
        /\/gtag/,
        /\/collect/,
      ];

      if (adPatterns.some((pattern) => pattern.test(url))) {
        console.log(`🚫 Blocked: ${resourceType} - ${url}`);
        await route.abort();
        return;
      }

      // ✅ Allow all others
      await route.continue();
    });

    // ✅ Browser config optimizations
    await page.setExtraHTTPHeaders({
      "Accept-Language": "en-US,en;q=0.9",
      "Cache-Control": "max-age=3600",
    });

    await page.addInitScript(() => {
      const style = document.createElement("style");
      style.textContent = `
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-delay: 0.01ms !important;
          transition-duration: 0.01ms !important;
          transition-delay: 0.01ms !important;
          scroll-behavior: auto !important;
        }

        .adsbygoogle,
        .ad-container,
        .advertisement,
        .ad-banner,
        .ad-header,
        .ad-footer {
          display: none !important;
        }
      `;
      document.head.appendChild(style);

      window.addEventListener("DOMContentLoaded", () => {
        const images = document.querySelectorAll("img");
        images.forEach((img) => {
          if (img.src.includes("ad") || img.src.includes("banner")) {
            img.style.display = "none";
          }
        });

        const adSelectors = [".adsbygoogle", ".ad-container", ".advertisement", ".ad-banner", ".ad-header", ".ad-footer"];
        adSelectors.forEach((selector) => {
          document.querySelectorAll(selector).forEach((el) => {
            el.remove();
          });
        });
      });
    });

    await page.setViewportSize({ height: 720, width: 1280 });
    page.setDefaultTimeout(30000);

    // ✅ Only log non-ad request failures
    page.on("requestfailed", (request) => {
      const url = request.url();
      const isAd = ["googlesyndication", "doubleclick", "ad.plus", "googletagmanager"].some((domain) => url.includes(domain));

      if (!isAd) {
        console.warn(`⚠️ Request failed: ${request.method()} ${url} - ${request.failure()?.errorText}`);
      }
    });

    page.on("pageerror", (error) => {
      console.warn(`⚠️ Page error: ${error.message}`);
    });

    const webTablesPage = new WebTablesPage(page);
    await use(webTablesPage);
  },
});

export { expect } from "@playwright/test";
