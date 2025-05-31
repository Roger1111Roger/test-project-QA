import { test, expect } from "../fixtures/testSetup";
test.setTimeout(120_000); // Set a global timeout for the tests
test.describe("Register", () => {

  test("should display reCAPTCHA error message when not verified", async ({
    registerPage,
    page,
  }) => {
    // Add a new user without checking reCAPTCHA
    await registerPage.register({
      firstName: "David",
      lastName: "MOnte",
      username: "Monte@2019",
      password: "Qwerty_123",
    });

    // Verify that the reCAPTCHA error message is displayed
    await expect(
      page.getByText("Please verify reCaptcha to register!")
    ).toBeVisible();
  });
});
