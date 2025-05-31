import { test, expect, type Page } from "@playwright/test";
import { chromium } from 'playwright'; // or 'firefox' or 'webkit'

(async () => {
  const browser = await chromium.launch({ headless: false }); // set headless: false to see the browser
  const context = await browser.newContext();
  const page = await context.newPage();


//let page: Page;

test.describe("Create User", () => {
  test.beforeAll(async ({ browser }) => {
     test.setTimeout(120000); // Set timeout to 120 seconds
   // page = await browser.newPage();
    await page.goto("https://demoqa.com/");
    await page.getByText("Book Store Application").click();
    await page.getByRole("button", { name: "Login" }).click();
    await page.getByRole("button", { name: "New User" }).click();
  });

  test("test I", async ({}) => {
    await expect(
      page.getByRole("heading", { name: "Register to Book Store" })
    ).toBeVisible();
  });

  test("test II", async ({}) => {
    await page.getByPlaceholder("First Name").fill("David");
    await page.getByPlaceholder("Last Name").fill("Monte");
    await page.getByPlaceholder("UserName").fill("Monte@2019");
    await page.getByPlaceholder("Password").fill("Qwerty_123");

    // // Wait for manual CAPTCHA completion
    // console.log("Please complete the CAPTCHA manually within 60 seconds...");
    // await page.waitForTimeout(60000);

    await page.getByRole("button", { name: "Register" }).click();
  });
});
})();
