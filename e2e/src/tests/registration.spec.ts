import { test } from "@playwright/test";
import RegisterPage from "../pages/RegisterPage";

test("should display all required registration UI elements", async ({ page }) => {
  const registerPage = new RegisterPage(page);
  await registerPage.goto();
  await registerPage.assertUIElements();
});