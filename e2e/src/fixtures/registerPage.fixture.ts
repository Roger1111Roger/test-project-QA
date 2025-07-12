import { test as base } from "@playwright/test";
import { faker } from "@faker-js/faker";
import RegisterPage from "../pages/RegisterPage";

interface RegisterFixtures {
  registerPage: RegisterPage;
  testUser: {
    firstName: string;
    lastName: string;
    userName: string;
    password: string;
  };
}

export const registerTest = base.extend<RegisterFixtures>({
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },

  testUser: async ({}, use) => {
    const testUser = {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      userName: generateUniqueUsername(),
      password: generateValidPassword()
    };
    await use(testUser);
  }
});

function generateValidPassword(): string {
  const upper = faker.string.alpha({ casing: "upper", length: 1 });
  const lower = faker.string.alpha({ casing: "lower", length: 1 });
  const digit = faker.number.int({ min: 0, max: 9 }).toString();
  const special = faker.helpers.arrayElement(["!", "@", "#", "$", "%"]);
  const rest = faker.string.alphanumeric(5);
  return `${upper}${lower}${digit}${special}${rest}`;
}

function generateUniqueUsername(): string {
  return (
    faker.internet.username().replace(/[^a-zA-Z0-9]/g, "") + Date.now()
  );
}

export { expect } from "@playwright/test";
