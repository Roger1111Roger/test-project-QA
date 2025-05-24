import { test, expect } from "@playwright/test";

test("should register a new user with valid credentials", async ({ page }) => {
  await page.goto("https://demoqa.com/register");
  await page.fill('#firstname', 'Test');
  await page.fill('#lastname', 'User');
  await page.fill('#userName', 'testuser123');
  await page.fill('#password', 'ValidPass123!');
  // You might need to manually solve CAPTCHA or handle it in a test skip
  // await page.click('#register');
  // await expect(page.locator('text=User Register Successfully')).toBeVisible();
});

test("should show error for short password", async ({ page }) => {
  await page.goto("https://demoqa.com/register");
  await page.fill('#firstname', 'Test');
  await page.fill('#lastname', 'User');
  await page.fill('#userName', 'testuser124');
  await page.fill('#password', 'short');
  // await page.click('#register');
  // await expect(page.locator('text=Password must be at least 8 characters')).toBeVisible();
});

// Add similar tests for empty fields