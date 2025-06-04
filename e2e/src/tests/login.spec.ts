// new version

import { loginTest as test, expect } from "../fixtures/loginPage.fixture";
import { faker } from '@faker-js/faker';

test("should show error for invalid (random) username", async ({ LoginPage }) => {
  // Generate a random username that almost certainly doesn't exist
  const randomUsername = faker.internet.userName();
  await LoginPage.fillUsername(randomUsername);
  await LoginPage.fillPassword("wrongpassword");
  await LoginPage.submit();
  await expect(LoginPage.errorMessage).toHaveText(/invalid username or password/i);
});

test("should show error for invalid (random) password", async ({ LoginPage }) => {
  await LoginPage.fillUsername("john_doe");
  // Generate a random password
  const randomPassword = faker.internet.password();
  await LoginPage.fillPassword(randomPassword);
  await LoginPage.submit();
  await expect(LoginPage.errorMessage).toHaveText(/invalid username or password/i);
});

test("should show browser validation for empty username", async ({ LoginPage }) => {
  await LoginPage.fillUsername("");
  await LoginPage.fillPassword("pass123");
  await LoginPage.submit();

  const usernameInput = LoginPage.usernameInput;
  await expect(usernameInput).toBeVisible();
  const isInvalid = await usernameInput.evaluate((el: HTMLInputElement) => el.validity.valueMissing);
  expect(isInvalid).toBe(true);
});

test("should show browser validation for empty password", async ({ LoginPage }) => {
  await LoginPage.fillUsername("john_doe");
  await LoginPage.fillPassword("");
  await LoginPage.submit();

  const passwordInput = LoginPage.passwordInput;
  await expect(passwordInput).toBeVisible();
  const isInvalid = await passwordInput.evaluate((el: HTMLInputElement) => el.validity.valueMissing);
  expect(isInvalid).toBe(true);
});

test("should show error for short password", async ({ LoginPage }) => {
  await LoginPage.fillUsername("john_doe");
  await LoginPage.fillPassword("12"); // Intentionally too short
  await LoginPage.submit();
  await expect(LoginPage.errorMessage).toHaveText(/invalid username or password/i);
});