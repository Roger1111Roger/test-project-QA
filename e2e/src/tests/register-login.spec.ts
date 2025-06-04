import { test, expect } from "@playwright/test";
import { faker } from '@faker-js/faker';
import RegisterPage from "../pages/RegisterPage";
import LoginPage from "../pages/LoginPage";

test("should register and login successfully", async ({ page }) => {
  const registerPage = new RegisterPage(page);
  const loginPage = new LoginPage(page);
  const uniqueUser = faker.internet.userName();
  const password = faker.internet.password({ length: 12, memorable: true });

  await registerPage.goto();
  await registerPage.fillFirstName("Test");
  await registerPage.fillLastName("User");
  await registerPage.fillUserName(uniqueUser);
  await registerPage.fillPassword(password);

  // Pause for manual captcha
  await page.pause();

  // Optionally, click register if not done manually
  // await registerPage.submit();

  await loginPage.goto();
  await loginPage.fillUsername(uniqueUser);
  await loginPage.fillPassword(password);
  await loginPage.submit();

  await expect(page.locator('#userName-value')).toHaveText(uniqueUser);
});