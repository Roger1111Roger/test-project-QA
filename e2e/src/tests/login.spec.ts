import { loginTest as test, expect } from "../fixtures/loginPage.fixture";

test("should display all required UI elements", async ({ LoginPage }) => {
  await LoginPage.assertCurrentPage();
  await expect(LoginPage.page.locator('#userName')).toBeVisible();
  await expect(LoginPage.page.locator('#password')).toBeVisible();
  await expect(LoginPage.page.locator('#login')).toBeVisible();
});