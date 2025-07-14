import { expect, Locator, Page, test } from "@playwright/test";

// Configuration constants - centralized and configurable
const TIMEOUTS = {
  NAVIGATION: 30000,
  ELEMENT_VISIBLE: 15000,
  FORM_SUBMISSION: 10000,
  INPUT_DELAY: 500, // Reduced from 1000ms
  SCREENSHOT: 30000
} as const;

const SELECTORS = {
  FIRST_NAME: '#firstname',
  LAST_NAME: '#lastname',
  USER_NAME: '#userName',
  PASSWORD: '#password',
  REGISTER_BUTTON: '#register',
  USER_NAME_VALUE: '#userName-value',
  ERROR_MESSAGE: 'p#name',
  // Multiple possible error message selectors
  ERROR_MESSAGES: ['p#name', '#name', '.error-message', '[id*="error"]', '[class*="error"]']
} as const;

const SCREENSHOT_OPTIONS = {
  fullPage: true,
  animations: 'disabled' as const,
  timeout: TIMEOUTS.SCREENSHOT
};

// Types for better type safety
interface SubmitOptions {
  forceClick?: boolean;
  expectNavigation?: boolean;
}

interface FormData {
  firstName: string;
  lastName: string;
  userName: string;
  password: string;
}

interface AttachmentConfig {
  enableInputValueAttachments: boolean;
  enableFormDataAttachments: boolean;
  enableScreenshotAttachments: boolean;
  enableValidationStateAttachments: boolean;
}

export default class RegisterPage {
  readonly page: Page;
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly userNameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly registerButton: Locator;
  private readonly userNameValue: Locator;
  private readonly errorMessage: Locator;

  // Configurable attachment behavior - OPTIMIZED FOR PERFORMANCE
  private readonly attachmentConfig: AttachmentConfig = {
    enableInputValueAttachments: false, //  DISABLED - Major performance boost
    enableFormDataAttachments: false,   //  DISABLED - Only when debugging
    enableScreenshotAttachments: false, // DISABLED - Only critical screenshots
    enableValidationStateAttachments: false // DISABLED - Only when debugging
  };

  constructor(page: Page, attachmentConfig?: Partial<AttachmentConfig>) {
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

  async goto(): Promise<void> {
    const url = `${process.env.DEMOQA}/register`;
    
    try {
      console.log('Navigating to:', url);
      await this.page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: TIMEOUTS.NAVIGATION
      });
      
      // Wait for the main form element to be visible
      await expect(this.firstNameInput).toBeVisible({ 
        timeout: TIMEOUTS.ELEMENT_VISIBLE 
      });
      
      await this.attachScreenshot('register-page-loaded');
    } catch (error) {
      await this.attachScreenshot('register-page-load-failed');
      throw new Error(`Failed to navigate to register page: ${error}`);
    }
  }

  async assertUIElements(): Promise<void> {
    try {
      await Promise.all([
        expect(this.firstNameInput).toBeVisible({ timeout: TIMEOUTS.ELEMENT_VISIBLE }),
        expect(this.lastNameInput).toBeVisible({ timeout: TIMEOUTS.ELEMENT_VISIBLE }),
        expect(this.userNameInput).toBeVisible({ timeout: TIMEOUTS.ELEMENT_VISIBLE }),
        expect(this.passwordInput).toBeVisible({ timeout: TIMEOUTS.ELEMENT_VISIBLE }),
        expect(this.registerButton).toBeVisible({ timeout: TIMEOUTS.ELEMENT_VISIBLE })
      ]);
      
      await this.attachScreenshot('ui-elements-verification');
    } catch (error) {
      await this.attachScreenshot('ui-elements-verification-failed');
      throw new Error(`UI elements assertion failed: ${error}`);
    }
  }

  async fillFirstName(name: string): Promise<void> {
    try {
      await this.firstNameInput.fill(name);
      await this.page.waitForTimeout(TIMEOUTS.INPUT_DELAY);
      await this.attachInputValue('firstName', name);
    } catch (error) {
      throw new Error(`Failed to fill first name: ${error}`);
    }
  }

  async fillLastName(name: string): Promise<void> {
    try {
      await this.lastNameInput.fill(name);
      await this.page.waitForTimeout(TIMEOUTS.INPUT_DELAY);
      await this.attachInputValue('lastName', name);
    } catch (error) {
      throw new Error(`Failed to fill last name: ${error}`);
    }
  }

  async fillUserName(userName: string): Promise<void> {
    try {
      await this.userNameInput.fill(userName);
      await this.page.waitForTimeout(TIMEOUTS.INPUT_DELAY);
      await this.attachInputValue('userName', userName);
    } catch (error) {
      throw new Error(`Failed to fill username: ${error}`);
    }
  }

  async fillPassword(password: string): Promise<void> {
    try {
      await this.passwordInput.fill(password);
      await this.page.waitForTimeout(TIMEOUTS.INPUT_DELAY);
      await this.attachInputValue('password', '***masked***');
    } catch (error) {
      throw new Error(`Failed to fill password: ${error}`);
    }
  }

  async fillRegistrationForm(
    firstName: string,
    lastName: string,
    userName: string,
    password: string
  ): Promise<void> {
    try {
      await this.fillFirstName(firstName);
      await this.fillLastName(lastName);
      await this.fillUserName(userName);
      await this.fillPassword(password);

      await this.attachFormData({
        firstName,
        lastName,
        userName,
        password: '***masked***'
      });

      await this.attachScreenshot('form-filled');
    } catch (error) {
      await this.attachScreenshot('form-fill-failed');
      throw new Error(`Failed to fill registration form: ${error}`);
    }
  }

  /**
   * Submits the registration form with improved error handling
   */
  async submit(options: SubmitOptions = {}): Promise<void> {
    const { forceClick = false, expectNavigation = true } = options;

    try {
      await this.attachScreenshot('before-submit');

      await this.registerButton.click({ force: forceClick });

      if (expectNavigation) {
        try {
          await this.page.waitForNavigation({
            waitUntil: 'domcontentloaded',
            timeout: TIMEOUTS.FORM_SUBMISSION
          });
        } catch (navigationError) {
          // Navigation timeout is expected for validation errors
          console.log('Navigation timeout - likely validation error occurred');
        }
      }

      await this.attachScreenshot('after-submit');
    } catch (error) {
      await this.attachScreenshot('submit-failed');
      throw new Error(`Failed to submit form: ${error}`);
    }
  }

  async assertRegistrationSuccess(expectedUserName: string): Promise<void> {
    try {
      await expect(this.userNameValue).toHaveText(expectedUserName, {
        timeout: TIMEOUTS.ELEMENT_VISIBLE
      });
      await this.attachScreenshot('registration-success');
    } catch (error) {
      await this.attachScreenshot('registration-success-failed');
      throw new Error(`Registration success assertion failed: ${error}`);
    }
  }

  async isFieldHighlighted(locator: Locator): Promise<boolean> {
    try {
      const classList = await locator.getAttribute('class');
      const isHighlighted = classList?.includes('field-error') || 
                           classList?.includes('is-invalid') || 
                           false;
      
      await this.attachValidationState(locator, isHighlighted);
      return isHighlighted;
    } catch (error) {
      throw new Error(`Failed to check field highlighting: ${error}`);
    }
  }

  async getValidationMessage(locator: Locator): Promise<string | null> {
    try {
      const message = await locator.getAttribute('validationMessage');
      await this.attachText('validation-message', message || 'No validation message');
      return message;
    } catch (error) {
      throw new Error(`Failed to get validation message: ${error}`);
    }
  }

  async getErrorMessage(): Promise<string | null> {
    try {
      // Try multiple possible error message selectors
      for (const selector of SELECTORS.ERROR_MESSAGES) {
        const errorElement = this.page.locator(selector);
        if (await errorElement.isVisible({ timeout: 2000 })) {
          const text = await errorElement.textContent();
          if (text && text.trim()) {
            return text.trim();
          }
        }
      }
      return null;
    } catch (error) {
      console.warn('Failed to get error message:', error);
      return null;
    }
  }

  async waitForErrorMessage(expectedText?: string, timeout = TIMEOUTS.ELEMENT_VISIBLE): Promise<string | null> {
    try {
      // Try multiple selectors until we find the error message
      for (const selector of SELECTORS.ERROR_MESSAGES) {
        const errorElement = this.page.locator(selector);
        try {
          await errorElement.waitFor({ state: 'visible', timeout: timeout / SELECTORS.ERROR_MESSAGES.length });
          const text = await errorElement.textContent();
          if (text && text.trim()) {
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

  // Private helper methods with conditional attachment
  // 🚀 PERFORMANCE OPTIMIZED - Only attach critical screenshots
  private async attachScreenshot(name: string): Promise<void> {
    if (!this.attachmentConfig.enableScreenshotAttachments) return;

    try {
      // Only attach screenshots for critical moments
      const criticalScreenshots = [
        'register-page-load-failed',
        'ui-elements-verification-failed', 
        'form-fill-failed',
        'submit-failed',
        'registration-success-failed'
      ];
      
      if (!criticalScreenshots.includes(name)) {
        return; // Skip non-critical screenshots
      }

      const screenshot = await this.page.screenshot(SCREENSHOT_OPTIONS);
      await test.info().attach(`${name}-screenshot`, {
        body: screenshot,
        contentType: 'image/png'
      });
    } catch (error) {
      console.warn(`Failed to attach screenshot ${name}:`, error);
    }
  }

  private async attachInputValue(fieldName: string, value: string): Promise<void> {
    if (!this.attachmentConfig.enableInputValueAttachments) return;

    try {
      await test.info().attach(`${fieldName}-input-value`, {
        body: `Field: ${fieldName}, Value: ${value}`,
        contentType: 'text/plain'
      });
    } catch (error) {
      console.warn(`Failed to attach input value for ${fieldName}:`, error);
    }
  }

  private async attachFormData(data: FormData): Promise<void> {
    if (!this.attachmentConfig.enableFormDataAttachments) return;

    try {
      await test.info().attach('form-data', {
        body: JSON.stringify(data, null, 2),
        contentType: 'application/json'
      });
    } catch (error) {
      console.warn('Failed to attach form data:', error);
    }
  }

  private async attachText(name: string, text: string): Promise<void> {
    try {
      await test.info().attach(name, {
        body: text,
        contentType: 'text/plain'
      });
    } catch (error) {
      console.warn(`Failed to attach text ${name}:`, error);
    }
  }

  private async attachValidationState(locator: Locator, isHighlighted: boolean): Promise<void> {
    if (!this.attachmentConfig.enableValidationStateAttachments) return;

    try {
      const elementInfo = {
        selector: locator.toString(),
        isHighlighted,
        classList: await locator.getAttribute('class'),
        timestamp: new Date().toISOString()
      };
      
      await test.info().attach('validation-state', {
        body: JSON.stringify(elementInfo, null, 2),
        contentType: 'application/json'
      });
    } catch (error) {
      console.warn('Failed to attach validation state:', error);
    }
  }

  // Utility methods for debugging (only attach when needed)
  async attachPageSource(): Promise<void> {
    try {
      const pageSource = await this.page.content();
      await test.info().attach('page-source', {
        body: pageSource,
        contentType: 'text/html'
      });
    } catch (error) {
      console.warn('Failed to attach page source:', error);
    }
  }

  // 🚀 PERFORMANCE METHODS - Enable debugging only when needed
  enableDebugMode(): void {
    this.attachmentConfig.enableInputValueAttachments = true;
    this.attachmentConfig.enableFormDataAttachments = true;
    this.attachmentConfig.enableScreenshotAttachments = true;
    this.attachmentConfig.enableValidationStateAttachments = true;
  }

  enableMinimalMode(): void {
    // Only critical failure screenshots
    this.attachmentConfig.enableInputValueAttachments = false;
    this.attachmentConfig.enableFormDataAttachments = false;
    this.attachmentConfig.enableScreenshotAttachments = true; // Only failures
    this.attachmentConfig.enableValidationStateAttachments = false;
  }

  // Enable attachment configuration at runtime
  enableAttachments(config: Partial<AttachmentConfig>): void {
    Object.assign(this.attachmentConfig, config);
  }

  disableAllAttachments(): void {
    this.attachmentConfig.enableInputValueAttachments = false;
    this.attachmentConfig.enableFormDataAttachments = false;
    this.attachmentConfig.enableScreenshotAttachments = false;
    this.attachmentConfig.enableValidationStateAttachments = false;
  }
}