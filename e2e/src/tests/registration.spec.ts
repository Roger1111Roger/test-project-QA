import { test, expect } from "@playwright/test";

test("should display all required registration UI elements", async ({ page }) => {
  await page.goto("https://demoqa.com/register");
  await expect(page.locator('#firstname')).toBeVisible();
  await expect(page.locator('#lastname')).toBeVisible();
  await expect(page.locator('#userName')).toBeVisible();
  await expect(page.locator('#password')).toBeVisible();
  await expect(page.locator('#register')).toBeVisible();
});

// The rest of your registration tests...