// fixtures/loginPage.fixture.ts (updated)
import { test as base } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { faker } from "@faker-js/faker";

export interface TestUser {
  userName: string;
  password: string;
  
}

export const loginTest = base.extend<{
  loginPage: LoginPage;
  validTestUser: TestUser;
  invalidPasswordUser: TestUser;
  randomTestUser: TestUser;
  emptyFieldsUser: TestUser;
}>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  // Use known working credentials - these should match a user you've registered
  validTestUser: async ({}, use) => {
    await use({
      userName: "testuser123", // Replace with actual registered username
      password: "TestPassword123!" // Replace with actual password
    });
  },

  invalidPasswordUser: async ({}, use) => {
    await use({
      userName: "testuser123", // Same username as valid user
      password: "WrongPassword123!" // Different password
    });
  },

  randomTestUser: async ({}, use) => {
    await use({
      userName: faker.internet.username(),
      password: faker.internet.password({ length: 10 })
    });
  },

  emptyFieldsUser: async ({}, use) => {
    await use({
      userName: "",
      password: ""
    });
  }
});