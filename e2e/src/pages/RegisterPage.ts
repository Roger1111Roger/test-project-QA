/* eslint-disable unused-imports/no-unused-vars */
/* eslint-disable playwright/no-wait-for-timeout */
import { expect, Locator, Page, test } from "@playwright/test";

// Configuration constants - centralized and configurable
const TIMEOUTS = {
  ELEMENT_VISIBLE: 15000,
  FORM_SUBMISSION: 10000,
  INPUT_DELAY: 500, // Reduced from 1000ms
  NAVIGATION: 30000,
  SCREENSHOT: 30000,
} as const;

const SELECTORS = {
  ERROR_MESSAGE: "p#name",
  // Multiple possible error message selectors
  // eslint-disable-next-line prettier/prettier
  ERROR_MESSAGES: ["p#name", "#name", ".error-message", "[id*=\"error\"]", "[class*=\"error\"]"],
  FIRST_NAME: "#firstname",
  LAST_NAME: "#lastname",
  PASSWORD: "#password",
  REGISTER_BUTTON: "#register",
  USER_NAME: "#userName",
  USER_NAME_VALUE: "#userName-value",
} as const;

const SCREENSHOT_OPTIONS = {
  animations: "disabled" as const,
  fullPage: true,
  timeout: TIMEOUTS.SCREENSHOT,
};

// Types for better type safety
interface SubmitOptions {
  expectNavigation?: boolean;
  forceClick?: boolean;
}

interface FormData {
  firstName: string;
  lastName: string;
  password: string;
  userName: string;
}

interface AttachmentConfig {
  enableFormDataAttachments: boolean;
  enableInputValueAttachments: boolean;
  enableScreenshotAttachments: boolean;
  enableValidationStateAttachments: boolean;
}

export default class RegisterPage {
  // Configurable attachment behavior - OPTIMIZED FOR PERFORMANCE
  private readonly attachmentConfig: AttachmentConfig = {
    enableFormDataAttachments: false, //  DISABLED - Only when debugging
    enableInputValueAttachments: false, //  DISABLED - Major performance boost
    enableScreenshotAttachments: false, // DISABLED - Only critical screenshots
    enableValidationStateAttachments: false, // DISABLED - Only when debugging
  };
  private readonly errorMessage: Locator;
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly registerButton: Locator;
  private readonly userNameInput: Locator;
  private readonly userNameValue: Locator;

  public readonly page: Page;

  public constructor(page: Page, attachmentConfig?: Partial<AttachmentConfig>) {
    this.page = page;
    this.firstNameInput = page.locator(SELECTORS.FIRST_NAME);
    this.lastNameInput = page.locator(SELECTORS.LAST_NAME);
    this.userNameInput = page.locator(SELECTORS.USER_NAME);
    this.passwordInput = page.locator(SELECTORS.PASSWORD);
    this.registerButton = page.locator(SELECTORS.REGISTER_BUTTON);
    this.userNameValue = page.locator(SELECTORS.USER_NAME_VALUE);
    this.errorMessage = page.locator(SELECTORS.ERROR_MESSAGE);

    // Merge custom attachment config with defaults
    if (attachmentConfig) {
      this.attachmentConfig = { ...this.attachmentConfig, ...attachmentConfig };
    }
  }

  private async attachFormData(data: FormData): Promise<void> {
    if (!this.attachmentConfig.enableFormDataAttachments) return;

    try {
      await test.info().attach("form-data", {
        body: JSON.stringify(data, null, 2),
        contentType: "application/json",
      });
    } catch (error) {
      console.warn("Failed to attach form data:", error);
    }
  }

  private async attachInputValue(fieldName: string, value: string): Promise<void> {
    if (!this.attachmentConfig.enableInputValueAttachments) return;

    try {
      await test.info().attach(`${fieldName}-input-value`, {
        body: `Field: ${fieldName}, Value: ${value}`,
        contentType: "text/plain",
      });
    } catch (error) {
      console.warn(`Failed to attach input value for ${fieldName}:`, error);
    }
  }

  // Private helper methods with conditional attachment
  // 🚀 PERFORMANCE OPTIMIZED - Only attach critical screenshots
  private async attachScreenshot(name: string): Promise<void> {
    if (!this.attachmentConfig.enableScreenshotAttachments) return;

    try {
      // Only attach screenshots for critical moments
      const criticalScreenshots = [
        "register-page-load-failed",
        "ui-elements-verification-failed",
        "form-fill-failed",
        "submit-failed",
        "registration-success-failed",
      ];

      if (!criticalScreenshots.includes(name)) {
        return; // Skip non-critical screenshots
      }

      const screenshot = await this.page.screenshot(SCREENSHOT_OPTIONS);
      await test.info().attach(`${name}-screenshot`, {
        body: screenshot,
        contentType: "image/png",
      });
    } catch (error) {
      console.warn(`Failed to attach screenshot ${name}:`, error);
    }
  }

  private async attachText(name: string, text: string): Promise<void> {
    try {
      await test.info().attach(name, {
        body: text,
        contentType: "text/plain",
      });
    } catch (error) {
      console.warn(`Failed to attach text ${name}:`, error);
    }
  }

  private async attachValidationState(locator: Locator, isHighlighted: boolean): Promise<void> {
    if (!this.attachmentConfig.enableValidationStateAttachments) return;

    try {
      const elementInfo = {
        classList: await locator.getAttribute("class"),
        isHighlighted,
        // eslint-disable-next-line @typescript-eslint/no-base-to-string
        selector: locator.toString(),
        timestamp: new Date().toISOString(),
      };

      await test.info().attach("validation-state", {
        body: JSON.stringify(elementInfo, null, 2),
        contentType: "application/json",
      });
    } catch (error) {
      console.warn("Failed to attach validation state:", error);
    }
  }

  public async assertRegistrationSuccess(expectedUserName: string): Promise<void> {
    try {
      await expect(this.userNameValue).toHaveText(expectedUserName, {
        timeout: TIMEOUTS.ELEMENT_VISIBLE,
      });
      await this.attachScreenshot("registration-success");
    } catch (error) {
      await this.attachScreenshot("registration-success-failed");
      throw new Error(`Registration success assertion failed: ${error}`);
    }
  }

  public async assertUIElements(): Promise<void> {
    try {
      await Promise.all([
        expect(this.firstNameInput).toBeVisible({ timeout: TIMEOUTS.ELEMENT_VISIBLE }),
        expect(this.lastNameInput).toBeVisible({ timeout: TIMEOUTS.ELEMENT_VISIBLE }),
        expect(this.userNameInput).toBeVisible({ timeout: TIMEOUTS.ELEMENT_VISIBLE }),
        expect(this.passwordInput).toBeVisible({ timeout: TIMEOUTS.ELEMENT_VISIBLE }),
        expect(this.registerButton).toBeVisible({ timeout: TIMEOUTS.ELEMENT_VISIBLE }),
      ]);

      await this.attachScreenshot("ui-elements-verification");
    } catch (error) {
      await this.attachScreenshot("ui-elements-verification-failed");
      throw new Error(`UI elements assertion failed: ${error}`);
    }
  }

  // Utility methods for debugging (only attach when needed)
  public async attachPageSource(): Promise<void> {
    try {
      const pageSource = await this.page.content();
      await test.info().attach("page-source", {
        body: pageSource,
        contentType: "text/html",
      });
    } catch (error) {
      console.warn("Failed to attach page source:", error);
    }
  }

  public disableAllAttachments(): void {
    this.attachmentConfig.enableInputValueAttachments = false;
    this.attachmentConfig.enableFormDataAttachments = false;
    this.attachmentConfig.enableScreenshotAttachments = false;
    this.attachmentConfig.enableValidationStateAttachments = false;
  }

  // Enable attachment configuration at runtime
  public enableAttachments(config: Partial<AttachmentConfig>): void {
    Object.assign(this.attachmentConfig, config);
  }

  // 🚀 PERFORMANCE METHODS - Enable debugging only when needed
  public enableDebugMode(): void {
    this.attachmentConfig.enableInputValueAttachments = true;
    this.attachmentConfig.enableFormDataAttachments = true;
    this.attachmentConfig.enableScreenshotAttachments = true;
    this.attachmentConfig.enableValidationStateAttachments = true;
  }

  public enableMinimalMode(): void {
    // Only critical failure screenshots
    this.attachmentConfig.enableInputValueAttachments = false;
    this.attachmentConfig.enableFormDataAttachments = false;
    this.attachmentConfig.enableScreenshotAttachments = true; // Only failures
    this.attachmentConfig.enableValidationStateAttachments = false;
  }

  public async fillFirstName(name: string): Promise<void> {
    try {
      await this.firstNameInput.fill(name);
      // eslint-disable-next-line playwright/no-wait-for-timeout
      await this.page.waitForTimeout(TIMEOUTS.INPUT_DELAY);
      await this.attachInputValue("firstName", name);
    } catch (error) {
      throw new Error(`Failed to fill first name: ${error}`);
    }
  }

  public async fillLastName(name: string): Promise<void> {
    try {
      await this.lastNameInput.fill(name);
      await this.page.waitForTimeout(TIMEOUTS.INPUT_DELAY);
      await this.attachInputValue("lastName", name);
    } catch (error) {
      throw new Error(`Failed to fill last name: ${error}`);
    }
  }

  public async fillPassword(password: string): Promise<void> {
    try {
      await this.passwordInput.fill(password);
      await this.page.waitForTimeout(TIMEOUTS.INPUT_DELAY);
      await this.attachInputValue("password", "***masked***");
    } catch (error) {
      throw new Error(`Failed to fill password: ${error}`);
    }
  }

  public async fillRegistrationForm(firstName: string, lastName: string, userName: string, password: string): Promise<void> {
    try {
      await this.fillFirstName(firstName);
      await this.fillLastName(lastName);
      await this.fillUserName(userName);
      await this.fillPassword(password);

      await this.attachFormData({
        firstName,
        lastName,
        password: "***masked***",
        userName,
      });

      await this.attachScreenshot("form-filled");
    } catch (error) {
      await this.attachScreenshot("form-fill-failed");
      throw new Error(`Failed to fill registration form: ${error}`);
    }
  }

  public async fillUserName(userName: string): Promise<void> {
    try {
      await this.userNameInput.fill(userName);
      await this.page.waitForTimeout(TIMEOUTS.INPUT_DELAY);
      await this.attachInputValue("userName", userName);
    } catch (error) {
      throw new Error(`Failed to fill username: ${error}`);
    }
  }

  public async getErrorMessage(): Promise<null | string> {
    try {
      // Try multiple possible error message selectors
      for (const selector of SELECTORS.ERROR_MESSAGES) {
        const errorElement = this.page.locator(selector);
        if (await errorElement.isVisible({ timeout: 2000 })) {
          const text = await errorElement.textContent();
          if (text?.trim()) {
            return text.trim();
          }
        }
      }
      return null;
    } catch (error) {
      console.warn("Failed to get error message:", error);
      return null;
    }
  }

  public async getValidationMessage(locator: Locator): Promise<null | string> {
    try {
      const message = await locator.getAttribute("validationMessage");
      await this.attachText("validation-message", message ?? "No validation message");
      return message;
    } catch (error) {
      throw new Error(`Failed to get validation message: ${error}`);
    }
  }

  public async goto(): Promise<void> {
    const url = `${process.env.DEMOQA}/register`;

    try {
      console.log("Navigating to:", url);
      await this.page.goto(url, {
        timeout: TIMEOUTS.NAVIGATION,
        waitUntil: "domcontentloaded",
      });

      // Wait for the main form element to be visible
      await expect(this.firstNameInput).toBeVisible({
        timeout: TIMEOUTS.ELEMENT_VISIBLE,
      });

      await this.attachScreenshot("register-page-loaded");
    } catch (error) {
      await this.attachScreenshot("register-page-load-failed");
      throw new Error(`Failed to navigate to register page: ${error}`);
    }
  }

  public async isFieldHighlighted(locator: Locator): Promise<boolean> {
    try {
      const classList = await locator.getAttribute("class");
      const isHighlighted = classList?.includes("field-error") ?? classList?.includes("is-invalid") ?? false;

      await this.attachValidationState(locator, isHighlighted);
      return isHighlighted;
    } catch (error) {
      throw new Error(`Failed to check field highlighting: ${error}`);
    }
  }

  /**
   * Submits the registration form with improved error handling
   * Updated to use modern Playwright navigation methods
   */
  public async submit(options: SubmitOptions = {}): Promise<void> {
    const { expectNavigation = true, forceClick = false } = options;

    try {
      await this.attachScreenshot("before-submit");

      await this.registerButton.click({ force: forceClick });

      if (expectNavigation) {
        try {
          // Option 1: Wait for URL change (most common for successful registration)
          const currentUrl = this.page.url();
          await this.page.waitForFunction((url) => window.location.href !== url, currentUrl, { timeout: TIMEOUTS.FORM_SUBMISSION });
        } catch (navigationError) {
          // Navigation timeout is expected for validation errors
          console.log("Navigation timeout - likely validation error occurred");

          // Alternative: Wait for specific success/error indicators
          try {
            await Promise.race([
              this.page.waitForURL("**/success**", { timeout: TIMEOUTS.FORM_SUBMISSION }),
              this.page.waitForSelector(SELECTORS.ERROR_MESSAGE, {
                state: "visible",
                timeout: TIMEOUTS.FORM_SUBMISSION,
              }),
            ]);
          } catch (alternativeError) {
            // Both navigation and error detection failed - this is expected for some validation scenarios
            console.log("No navigation or error message detected within timeout");
          }
        }
      }

      await this.attachScreenshot("after-submit");
    } catch (error) {
      await this.attachScreenshot("submit-failed");
      throw new Error(`Failed to submit form: ${error}`);
    }
  }

  public async waitForErrorMessage(expectedText?: string, timeout = TIMEOUTS.ELEMENT_VISIBLE): Promise<null | string> {
    try {
      // Try multiple selectors until we find the error message
      for (const selector of SELECTORS.ERROR_MESSAGES) {
        const errorElement = this.page.locator(selector);
        try {
          await errorElement.waitFor({ state: "visible", timeout: timeout / SELECTORS.ERROR_MESSAGES.length });
          const text = await errorElement.textContent();
          if (text?.trim()) {
            const trimmedText = text.trim();
            if (!expectedText || trimmedText.includes(expectedText)) {
              return trimmedText;
            }
          }
        } catch {
          // Continue to next selector
          continue;
        }
      }
      return null;
    } catch (error) {
      throw new Error(`Failed to wait for error message: ${error}`);
    }
  }
}
