import { test, expect, type Page } from "@playwright/test";

let page: Page;

test.describe("Log In", () => {
  test.beforeAll(async ({ browser }) => {
    test.setTimeout(120000); // Set timeout to 120 seconds
    page = await browser.newPage();
    await page.goto("https://demoqa.com/");
    await page.getByText("Book Store Application").click();
    await page.getByRole("button", { name: "Login" }).click();
  });

  test("test I", async ({}) => {
    await expect(
      page.getByRole("heading", { name: "Login in Book Store" })
    ).toBeVisible();
  });

  test("test II", async ({}) => {
    await page.getByPlaceholder("UserName").fill("Monte@2019");
    await page.getByPlaceholder("Password").fill("Qwerty_123");
    await page.getByRole("button", { name: "Login" }).click();
  });
});
