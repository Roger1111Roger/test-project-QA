import { test as base } from "@playwright/test";
import RegisterPage from "../pages/RegisterPage";

type RegisterFixtures = {
  RegisterPage: RegisterPage;
};

export const registerTest = base.extend<RegisterFixtures>({
  RegisterPage: async ({ page }, use) => {
    const registerPage = new RegisterPage(page);

    await registerPage.goto();

    await use(registerPage);
  },
});

export { expect } from "@playwright/test";