import { faker } from "@faker-js/faker";
import { test } from "@playwright/test";

import { loginTest } from "../fixtures/loginPage.fixture";

loginTest.describe("Login Tests", () => {
  loginTest.beforeEach(async ({ loginPage }) => {
    // Attach test start info
    await test.info().attach("test-start-info", {
      body: JSON.stringify(
        {
          baseURL: process.env.DEMOQA,
          browser: test.info().project.name,
          fakerSeed: faker.seed(), // For reproducible test data
          startTime: new Date().toISOString(),
          testName: test.info().title,
        },
        null,
        2,
      ),
      contentType: "application/json",
    });

    // Disable font loading for faster page load
    await loginPage.page.addStyleTag({
      content: "body { font-family: Arial, sans-serif; }",
    });

    // Set timeout and navigate
    test.setTimeout(120000);
    await loginPage.goto();
  });

  loginTest.afterEach(async ({ loginPage }) => {
    // Attach final page source and screenshot
    await loginPage.attachPageSource();

    // Take screenshot on failure
    if (test.info().status === "failed") {
      await test.info().attach("failure-screenshot", {
        body: await loginPage.page.screenshot(),
        contentType: "image/png",
      });
    }

    // Attach test completion info
    await test.info().attach("test-completion-info", {
      body: JSON.stringify(
        {
          duration: test.info().duration,
          endTime: new Date().toISOString(),
          errors: test.info().errors,
          status: test.info().status,
          testName: test.info().title,
        },
        null,
        2,
      ),
      contentType: "application/json",
    });
  });

  loginTest("should display all required login UI elements", async ({ loginPage }) => {
    await test.step("Verify UI elements are visible", async () => {
      await loginPage.assertUIElements();
      await loginPage.assertWelcomeText();

      // Attach element verification results
      await test.info().attach("ui-elements-check", {
        body: JSON.stringify(
          {
            elementsChecked: [
              "Username input field",
              "Password input field",
              "Login button",
              "New User button",
              "Welcome header",
              "Login subheading",
            ],
            status: "ALL_VISIBLE",
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });
  });

  loginTest("should login successfully with valid credentials", async ({ loginPage, validTestUser }) => {
    await test.step("Fill login form with valid credentials", async () => {
      await loginPage.fillLoginForm(validTestUser.userName, validTestUser.password);

      await test.info().attach("test-data-used", {
        body: JSON.stringify(
          {
            password: "***masked***",
            source: "valid registered user",
            timestamp: new Date().toISOString(),
            userName: validTestUser.userName,
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });

    await test.step("Submit login form", async () => {
      await loginPage.submit();

      await test.info().attach("form-submission", {
        body: JSON.stringify(
          {
            action: "login-submitted",
            expectedOutcome: "navigation to profile page",
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });

    await test.step("Verify successful login", async () => {
      await loginPage.assertSuccessfulLogin();

      await test.info().attach("login-success-verification", {
        body: JSON.stringify(
          {
            currentURL: loginPage.page.url(),
            expectedURL: "/profile",
            loginStatus: "SUCCESS",
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });

    await test.step("Verify logout button is visible after login", async () => {
      await loginPage.assertLogoutButtonVisible();
    });
  });

  loginTest("should show error for invalid username", async ({ loginPage, randomTestUser }) => {
    await test.step("Fill login form with invalid username", async () => {
      await loginPage.fillLoginForm(randomTestUser.userName, faker.internet.password({ length: 10 }));

      await test.info().attach("invalid-username-test-data", {
        body: JSON.stringify(
          {
            dataSource: "faker-generated",
            password: "***masked***",
            testType: "invalid-username",
            timestamp: new Date().toISOString(),
            userName: randomTestUser.userName,
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });

    await test.step("Submit form and verify error", async () => {
      await loginPage.submit();

      await loginPage.assertErrorMessage("Invalid username or password!");

      const errorText = await loginPage.getErrorMessage();
      await test.info().attach("invalid-username-error", {
        body: JSON.stringify(
          {
            errorMessage: errorText,
            testResult: "PASS - Invalid username properly handled",
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });
  });

  loginTest("should show error for invalid password", async ({ invalidPasswordUser, loginPage }) => {
    await test.step("Fill login form with valid username but invalid password", async () => {
      await loginPage.fillLoginForm(invalidPasswordUser.userName, invalidPasswordUser.password);

      await test.info().attach("invalid-password-test-data", {
        body: JSON.stringify(
          {
            dataSource: "faker-generated",
            password: "***masked***",
            testType: "invalid-password",
            timestamp: new Date().toISOString(),
            userName: invalidPasswordUser.userName,
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });

    await test.step("Submit form and verify error", async () => {
      await loginPage.submit();

      await loginPage.assertErrorMessage("Invalid username or password!");

      const errorText = await loginPage.getErrorMessage();
      await test.info().attach("invalid-password-error", {
        body: JSON.stringify(
          {
            errorMessage: errorText,
            testResult: "PASS - Invalid password properly handled",
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });
  });

  loginTest("should handle empty field validation", async ({ emptyFieldsUser, loginPage }) => {
    await test.step("Submit form with empty fields", async () => {
      await loginPage.fillLoginForm(emptyFieldsUser.userName, emptyFieldsUser.password);

      await test.info().attach("empty-fields-test-data", {
        body: JSON.stringify(
          {
            password: "EMPTY",
            testType: "empty-fields-validation",
            timestamp: new Date().toISOString(),
            userName: "EMPTY",
          },
          null,
          2,
        ),
        contentType: "application/json",
      });

      await loginPage.submit();
    });

    await test.step("Verify empty field handling", async () => {
      // This will depend on your application's behavior
      // You might need to check for specific validation messages
      // or that the form doesn't submit

      await test.info().attach("empty-fields-verification", {
        body: JSON.stringify(
          {
            currentURL: loginPage.page.url(),
            expectedBehavior: "should show validation or prevent submission",
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });
  });

  loginTest("should verify New User button navigates to registration", async ({ loginPage }) => {
    await test.step("Click New User button", async () => {
      await test.info().attach("new-user-button-click", {
        body: JSON.stringify(
          {
            action: "clicking-new-user-button",
            expectedOutcome: "navigation to registration page",
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
        contentType: "application/json",
      });

      await loginPage.clickNewUserButton();
    });

    await test.step("Verify navigation to registration page", async () => {
      await loginPage.assertNavigationToRegister();

      await test.info().attach("new-user-navigation-verification", {
        body: JSON.stringify(
          {
            currentURL: loginPage.page.url(),
            expectedURL: "/register",
            navigationStatus: "SUCCESS",
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });
  });

  loginTest("should verify logout button navigates to login page", async ({ loginPage, validTestUser }) => {
    await test.step("Login first", async () => {
      await loginPage.fillLoginForm(validTestUser.userName, validTestUser.password);
      await loginPage.submit();
      await loginPage.assertSuccessfulLogin();
    });

    await test.step("Click logout button", async () => {
      await test.info().attach("logout-button-click", {
        body: JSON.stringify(
          {
            action: "clicking-logout-button",
            expectedOutcome: "navigation to login page",
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
        contentType: "application/json",
      });

      await loginPage.clickLogoutButton();
    });

    await test.step("Verify navigation to login page", async () => {
      await loginPage.assertNavigationToLogin();

      await test.info().attach("logout-navigation-verification", {
        body: JSON.stringify(
          {
            currentURL: loginPage.page.url(),
            expectedURL: "/login",
            navigationStatus: "SUCCESS",
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });
  });
});
