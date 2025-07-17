import { faker } from "@faker-js/faker";
// fixtures/loginPage.fixture.ts (updated)
import { test as base } from "@playwright/test";

import { LoginPage } from "../pages/LoginPage";

export interface TestUser {
  password: string;
  userName: string;
}

export const loginTest = base.extend<{
  emptyFieldsUser: TestUser;
  invalidPasswordUser: TestUser;
  loginPage: LoginPage;
  randomTestUser: TestUser;
  validTestUser: TestUser;
}>({
  emptyFieldsUser: async ({}, use) => {
    await use({
      password: "",
      userName: "",
    });
  },

  invalidPasswordUser: async ({}, use) => {
    await use({
      password: "WrongPassword123!", // Different password
      userName: "testuser123",
    });
  },

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  randomTestUser: async ({}, use) => {
    await use({
      password: faker.internet.password({ length: 10 }),
      userName: faker.internet.userName(),
    });
  },

  // Use known working credentials - these should match a user you've registered
  validTestUser: async ({}, use) => {
    await use({
      password: "TestPassword123!", // Replace with actual password
      userName: "testuser123", // Replace with actual registered username
    });
  },
});
