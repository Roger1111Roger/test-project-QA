import { expect, test } from "@playwright/test";

test("should display all required login UI elements", async ({ page }) => {
  await page.goto("https://demoqa.com/login");
  console.log("Playwright baseURL:", process.env.DEMOQA);
  await expect(page.locator("#userName")).toBeVisible();
  await expect(page.locator("#password")).toBeVisible();
  await expect(page.locator("#login")).toBeVisible();
  await expect(page.locator("#newUser")).toBeVisible();
});
