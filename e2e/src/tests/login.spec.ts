import { loginTest as test, expect } from "../fixtures/loginPage.fixture";

test("should show error for invalid password", async ({ LoginPage }) => {
  await LoginPage.fillUsername("john_doe");
  await LoginPage.fillPassword("wrongpassword");
  await LoginPage.submit();
  await expect(LoginPage.page.locator('#name')).toHaveText(/invalid username or password/i);
});

test("should show browser validation for empty username", async ({ LoginPage }) => {
  await LoginPage.fillUsername("");
  await LoginPage.fillPassword("pass123");
  await LoginPage.submit();

  const usernameInput = LoginPage.page.locator('#userName');
  await expect(usernameInput).toBeVisible();
  const isInvalid = await usernameInput.evaluate((el: HTMLInputElement) => el.validity.valueMissing);
  expect(isInvalid).toBe(true);
});

test("should show browser validation for empty password", async ({ LoginPage }) => {
  await LoginPage.fillUsername("john_doe");
  await LoginPage.fillPassword("");
  await LoginPage.submit();

  const passwordInput = LoginPage.page.locator('#password');
  await expect(passwordInput).toBeVisible();
  const isInvalid = await passwordInput.evaluate((el: HTMLInputElement) => el.validity.valueMissing);
  expect(isInvalid).toBe(true);
});

test("should show error for short password", async ({ LoginPage }) => {
  await LoginPage.fillUsername("john_doe");
  await LoginPage.fillPassword("12"); // Intentionally too short
  await LoginPage.submit();
  await expect(LoginPage.page.locator('#name')).toHaveText(/invalid username or password/i);
});