import { faker } from "@faker-js/faker";
import { test as base } from "@playwright/test";

import RegisterPage from "../pages/RegisterPage";

// Generate valid password
const generateValidPassword = (): string => {
  const upper = faker.string.alpha({ casing: "upper", length: 1 });
  const lower = faker.string.alpha({ casing: "lower", length: 1 });
  const digit = faker.number.int({ max: 9, min: 0 }).toString();
  const special = faker.helpers.arrayElement(["!", "@", "#", "$", "%"]);
  const rest = faker.string.alphanumeric(5);
  return `${upper}${lower}${digit}${special}${rest}`;
};

// Generate unique username
const generateUniqueUsername = (): string => {
  return faker.internet.userName().replace(/[^a-zA-Z0-9]/g, "") + Date.now().toString();
};

interface RegisterFixtures {
  debugRegisterPage: RegisterPage; // For debugging specific tests
  registerPage: RegisterPage;
  testUser: {
    firstName: string;
    lastName: string;
    password: string;
    userName: string;
  };
}

export const registerTest = base.extend<RegisterFixtures>({
  // DEBUG MODE - Enable when you need full debugging
  debugRegisterPage: async ({ page }, use) => {
    const registerPage = new RegisterPage(page);
    // Enable debug mode for specific tests that need detailed attachments
    registerPage.enableDebugMode();
    await use(registerPage);
  },

  // PERFORMANCE OPTIMIZED - Minimal attachments by default
  registerPage: async ({ page }, use) => {
    const registerPage = new RegisterPage(page);
    // Use minimal mode for faster execution
    registerPage.enableMinimalMode();
    await use(registerPage);
  },

  testUser: async ({}, use) => {
    const testUser = {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      password: generateValidPassword(),
      userName: generateUniqueUsername(),
    };
    await use(testUser);
  },
});

export { expect } from "@playwright/test";
