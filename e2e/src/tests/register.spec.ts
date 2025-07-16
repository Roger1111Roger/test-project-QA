/* eslint-disable playwright/no-standalone-expect */
/* eslint-disable playwright/no-wait-for-timeout */
import { expect, test } from "@playwright/test";

import { registerTest } from "../fixtures/registerPage.fixture";

registerTest.describe("Registration Tests", () => {
  registerTest.beforeEach(async ({ registerPage }) => {
    // Attach test start info
    await test.info().attach("test-start-info", {
      body: JSON.stringify(
        {
          baseURL: process.env.DEMOQA,
          browser: test.info().project.name,
          startTime: new Date().toISOString(),
          testName: test.info().title,
        },
        null,
        2,
      ),
      contentType: "application/json",
    });

    // Disable font loading for faster page load
    await registerPage.page.addStyleTag({ content: "body { font-family: Arial, sans-serif; }" });

    // Increase timeout for page.goto() if necessary
    // Use a proper delay function instead of setTimeout
    await registerPage.page.waitForTimeout(12000); // Waits for 12 seconds
    await registerPage.goto(); // Awaits the navigation to complete
  });

  registerTest.afterEach(async ({ registerPage }) => {
    // Attach final page source and screenshot
    await registerPage.attachPageSource();

    // Attach test completion info
    await test.info().attach("test-completion-info", {
      body: JSON.stringify(
        {
          duration: test.info().duration,
          endTime: new Date().toISOString(),
          status: test.info().status,
          testName: test.info().title,
        },
        null,
        2,
      ),
      contentType: "application/json",
    });
  });

  registerTest("should display all required registration UI elements", async ({ registerPage }) => {
    await test.step("Verify UI elements are visible", async () => {
      await registerPage.assertUIElements();

      // Attach element verification results
      await test.info().attach("ui-elements-check", {
        body: "All required UI elements are visible and accessible",
        contentType: "text/plain",
      });
    });
  });

  registerTest("should register successfully with valid data", async ({ page, registerPage, testUser }) => {
    await test.step("Fill registration form with valid data", async () => {
      await registerPage.fillRegistrationForm(testUser.firstName, testUser.lastName, testUser.userName, testUser.password);

      // Attach test data used
      await test.info().attach("test-data-used", {
        body: JSON.stringify(
          {
            firstName: testUser.firstName,
            generatedAt: new Date().toISOString(),
            lastName: testUser.lastName,
            password: "***masked***",
            userName: testUser.userName,
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });

    await test.step("Handle CAPTCHA manually", async () => {
      // Attach CAPTCHA info
      await test.info().attach("captcha-info", {
        body: "CAPTCHA requires manual intervention - test paused for user interaction",
        contentType: "text/plain",
      });

      // Manually complete CAPTCHA
      await page.pause();
    });

    await test.step("Submit registration form", async () => {
      await registerPage.submit();

      // Attach submission info
      await test.info().attach("form-submission", {
        body: JSON.stringify(
          {
            action: "form-submitted",
            expectedOutcome: "successful registration",
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });
  });

  registerTest("should show validation errors for empty required fields", async ({ registerPage }) => {
    await test.step("Submit empty form", async () => {
      await registerPage.submit();

      // Attach validation test info
      await test.info().attach("validation-test-info", {
        body: "Testing form validation with empty required fields",
        contentType: "text/plain",
      });
    });

    await test.step("Verify validation errors", async () => {
      const invalidFields = registerPage.page.locator("input:invalid");
      // eslint-disable-next-line playwright/no-standalone-expect
      await expect(invalidFields).toHaveCount(4); // firstname, lastname, username, password

      // Attach validation results
      const fieldCount = await invalidFields.count();
      await test.info().attach("validation-results", {
        body: JSON.stringify(
          {
            actualInvalidFields: fieldCount,
            expectedInvalidFields: 4,
            timestamp: new Date().toISOString(),
            validationPassed: fieldCount === 4,
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });
  });

  registerTest("should handle duplicate username registration", async ({ page, registerPage, testUser }) => {
    await test.step("First registration attempt", async () => {
      await registerPage.fillRegistrationForm(testUser.firstName, testUser.lastName, testUser.userName, testUser.password);

      await page.pause(); // Manually complete CAPTCHA
      await registerPage.submit({ expectNavigation: false });

      // Wait for registration to complete
      // eslint-disable-next-line playwright/no-wait-for-timeout
      await page.waitForTimeout(15000);
    });

    await test.step("Second registration with duplicate username", async () => {
      await registerPage.goto();

      await registerPage.fillRegistrationForm(
        "Another",
        "User",
        testUser.userName, // Duplicate username
        testUser.password,
      );

      await page.pause(); // Manually complete CAPTCHA
      await registerPage.submit({ expectNavigation: false });
    });

    await test.step("Verify duplicate username error", async () => {
      // Wait for the page to process the request
      // eslint-disable-next-line playwright/no-wait-for-timeout
      await page.waitForTimeout(150000);

      // Direct approach - wait for the specific error element
      const errorElement = page.locator("p#name");
      await expect(errorElement).toBeVisible({ timeout: 150000 });
      await expect(errorElement).toContainText("User exists!");
      // Now verify it's visible and has the right content
      await expect(errorElement).toBeVisible({ timeout: 150000 });
      await expect(errorElement).toContainText("User exists!");

      // Additional verification - check the styling matches what we saw in screenshot
      await expect(errorElement).toHaveClass(/mb-1/);

      const errorText = await errorElement.textContent();

      await test.info().attach("duplicate-username-error", {
        body: JSON.stringify(
          {
            elementClass: await errorElement.getAttribute("class"),
            errorMessage: errorText,
            errorVisible: await errorElement.isVisible(),
            testResult: "PASS - Duplicate username properly handled",
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });
  });

  registerTest("should verify all form fields accept input", async ({ registerPage, testUser }) => {
    const inputVerificationData: Record<string, string> = {};

    await test.step("Fill individual fields and verify", async () => {
      await registerPage.fillFirstName(testUser.firstName);
      await registerPage.fillLastName(testUser.lastName);
      await registerPage.fillUserName(testUser.userName);
      await registerPage.fillPassword(testUser.password);

      // Verify field values
      const firstNameValue = await registerPage.page.locator("#firstname").inputValue();
      const lastNameValue = await registerPage.page.locator("#lastname").inputValue();
      const userNameValue = await registerPage.page.locator("#userName").inputValue();
      // eslint-disable-next-line unused-imports/no-unused-vars
      const passwordValue = await registerPage.page.locator("#password").inputValue();

      inputVerificationData.firstName = `Expected: ${testUser.firstName}, Actual: ${firstNameValue}`;
      inputVerificationData.lastName = `Expected: ${testUser.lastName}, Actual: ${lastNameValue}`;
      inputVerificationData.userName = `Expected: ${testUser.userName}, Actual: ${userNameValue}`;
      inputVerificationData.password = "Expected: ***masked***, Actual: ***masked***";

      await test.info().attach("field-verification-data", {
        body: JSON.stringify(inputVerificationData, null, 2),
        contentType: "application/json",
      });
    });

    await test.step("Assert field values match input", async () => {
      await expect(registerPage.page.locator("#firstname")).toHaveValue(testUser.firstName);
      await expect(registerPage.page.locator("#lastname")).toHaveValue(testUser.lastName);
      await expect(registerPage.page.locator("#userName")).toHaveValue(testUser.userName);
      await expect(registerPage.page.locator("#password")).toHaveValue(testUser.password);

      await test.info().attach("field-validation-summary", {
        body: "All form fields successfully accepted and retained input values",
        contentType: "text/plain",
      });
    });
  });

  registerTest("should verify register button is clickable", async ({ registerPage }) => {
    await test.step("Check register button properties", async () => {
      const registerButton = registerPage.page.locator("#register");

      const buttonState = {
        buttonText: await registerButton.textContent(),
        checkTime: new Date().toISOString(),
        isEnabled: await registerButton.isEnabled(),
        isVisible: await registerPage.page.locator("#register").isVisible(),
      };

      await test.info().attach("button-state-check", {
        body: JSON.stringify(buttonState, null, 2),
        contentType: "application/json",
      });

      await expect(registerButton).toBeEnabled();
      await expect(registerButton).toBeVisible();
      await registerButton.hover(); // Optional hover check

      // Attach final button verification
      await test.info().attach("button-verification-result", {
        body: "Register button is enabled, visible, and interactive",
        contentType: "text/plain",
      });
    });
  });

  registerTest("should show validation errors for weak password", async ({ page, registerPage }) => {
    const weakPassword = "short";

    await test.step("Fill registration form with weak password", async () => {
      await registerPage.fillRegistrationForm("Test", "User", "testu", weakPassword);

      await test.info().attach("test-data-used", {
        body: JSON.stringify(
          {
            firstName: "Test",
            generatedAt: new Date().toISOString(),
            lastName: "User",
            password: weakPassword,
            passwordLength: weakPassword.length,
            userName: "testu",
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });

    await test.step("Handle CAPTCHA manually", async () => {
      await test.info().attach("captcha-info", {
        body: "CAPTCHA requires manual intervention - test paused for user interaction",
        contentType: "text/plain",
      });

      await page.pause(); // User manually solves CAPTCHA
    });

    await test.step("Submit form and verify password error", async () => {
      await registerPage.submit();

      const passwordError = registerPage.page.locator("p#name");

      // Wait until visible and verify it contains password validation errors (not CAPTCHA message)
      await expect(passwordError).toBeVisible({ timeout: 90000 });
      await expect(passwordError).not.toContainText("Please verify reCaptcha");

      // Check validation messages
      await expect(passwordError).toContainText("Passwords must have at least one non alphanumeric character");
      await expect(passwordError).toContainText("one digit ('0'-'9')");
      await expect(passwordError).toContainText("one uppercase ('A'-'Z')");
      await expect(passwordError).toContainText("one lowercase ('a'-'z')");
      await expect(passwordError).toContainText("one special character");
      await expect(passwordError).toContainText("Password must be eight characters or longer");

      const errorText = await passwordError.textContent();
      await test.info().attach("password-validation-error", {
        body: JSON.stringify(
          {
            errorLocator: "p#name",
            errorMessage: errorText,
            errorVisible: await passwordError.isVisible(),
            testResult: "PASS - Weak password validation working correctly",
          },
          null,
          2,
        ),
        contentType: "application/json",
      });
    });

    await test.step("Verify form submission is prevented", async () => {
      await expect(registerPage.page.locator("#register")).toBeVisible();
      await test.info().attach("form-submission-prevention", {
        body: "Form submission was properly prevented due to password validation error",
        contentType: "text/plain",
      });
    });
  });
});
