/**
 * This file sets up the test fixtures for Playwright tests.
 * In order to have this fixtures included you must:
    - Import test and expect from this file in your test files.
      For example: `import { test, expect } from "../fixtures/testSetup";`
*/

import { test as base } from "@playwright/test";
import { LoginPage } from "../pages/loginPage";
import { RegisterPage } from "../pages/registerPage";
import { TablesPage } from "../pages/tablesPage";

// Define the fixtures for the test setup
type TestFixtures = {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  tablesPage: TablesPage;
};

// Extend the base test with the defined fixtures
// Export the extended test with fixtures to use instead of the one provided by playwright
export const test = base.extend<TestFixtures>({
  loginPage: [
    async ({ baseURL, page }, use) => {
      // Navigate to the login page.
      const loginPage = new LoginPage(page);
      await loginPage.goto(baseURL);

      // Use the fixture value in the test.
      await use(loginPage);
    },
    { timeout: 120_000 },
  ],
  registerPage: [
    async ({ baseURL, page }, use) => {
      // Navigate to the register page.
      const registerPage = new RegisterPage(page);
      await registerPage.goto(baseURL);

      // Use the fixture value in the test.
      await use(registerPage);
    },
    { timeout: 120_000 },
  ],
  tablesPage: [
    async ({ baseURL, page }, use) => {
      // Navigate to the tables page.
      const tablesPage = new TablesPage(page);
      await tablesPage.goto(baseURL);

      // Use the fixture value in the test.
      await use(tablesPage);
    },
    { timeout: 120_000 },
  ],
});

// Export the expect function from Playwright for assertions
export { expect } from "@playwright/test";
