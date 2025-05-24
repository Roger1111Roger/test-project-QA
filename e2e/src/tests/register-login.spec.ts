import { test, expect } from "@playwright/test";

test("should register and login successfully (manual captcha step)", async ({ page }) => {
  const uniqueUser = `user${Date.now()}`;
  const password = "StrongPassw0rd!";

  // Go to registration page
  await page.goto("https://demoqa.com/register");
  await page.fill('#firstname', 'Test');
  await page.fill('#lastname', 'User');
  await page.fill('#userName', uniqueUser);
  await page.fill('#password', password);

  // Pause for manual captcha and registration
  console.log("Please solve the captcha and click Register manually, then press 'Enter' here to continue...");
  await page.pause(); // This will open Playwright Inspector so you can complete registration
  
  // Go to login page
  await page.goto("https://demoqa.com/login");
  await page.fill('#userName', uniqueUser);
  await page.fill('#password', password);
  await page.click('#login');

  // Assert successful login (user profile is visible with username)
  await expect(page.locator('#userName-value')).toHaveText(uniqueUser);
});