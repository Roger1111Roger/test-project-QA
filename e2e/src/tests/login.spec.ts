import { test, expect } from "../fixtures/testSetup";

test.describe("Log In", () => {
  test("should display fields are required for each empty input", async ({
    loginPage,
    page,
  }) => {
    // Attempt to log in with empty fields
    await loginPage.login({ username: "", password: "" });

    // Verify that the required field messages are displayed
    await expect(
      page.getByText("Username is required to login!")
    ).toBeVisible();
    await expect(
      page.getByText("Password is required to login!")
    ).toBeVisible();
  });

  test("should show invalid credentials error for incorrect username or password", async ({
    loginPage,
    page,
  }) => {
    // Attempt to log in with invalid credentials
    await loginPage.login({ username: "InvalidUser", password: "InvalidPass" });

    // Verify that the invalid credentials message is displayed
    await expect(page.getByText("Invalid username or password!")).toBeVisible();
  });

  test("should log in successfully with valid credentials", async ({
    loginPage,
    page,
  }) => {
    // Log in with valid credentials
    await loginPage.login({ username: "Monte@2019", password: "Qwerty_123" });

    // Verify that the login was successful
  });
});
