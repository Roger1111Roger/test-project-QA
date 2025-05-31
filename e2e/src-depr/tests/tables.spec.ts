import { test, expect, type Page } from "@playwright/test";

let page: Page;

test.describe("Web Tables", () => {
  test.beforeAll(async ({ browser }) => {
    test.setTimeout(120000); // Set timeout to 120 seconds
    page = await browser.newPage();
    await page.goto("https://demoqa.com/");
    await page.getByText("Elements").click();
    await page.getByText("Web Tables").click();
  });

  test("test I", async ({}) => {
    await expect(
      page.getByRole("heading", { name: "Web Tables" })
    ).toBeVisible();
  });

  test("test II", async ({}) => {
    await page.getByRole("button", { name: "Add" }).click();

    await page.getByPlaceholder("First Name").fill("David");
    await page.getByPlaceholder("Last Name").fill("Monte");
    await page.getByPlaceholder("name@example.com").fill("monte@gmail.com");
    await page.getByPlaceholder("Age").fill("98");
    await page.getByPlaceholder("Salary").fill("98");
    await page.getByPlaceholder("Department").fill("Kitchen");

    await page.getByRole("button", { name: "Submit" }).click();
  });
});
