import { expect, Locator, Page, test } from "@playwright/test";

export default class RegisterPage {
  readonly page: Page;
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly userNameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly registerButton: Locator;
  private readonly userNameValue: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstNameInput = page.locator('#firstname');
    this.lastNameInput = page.locator('#lastname');
    this.userNameInput = page.locator('#userName');
    this.passwordInput = page.locator('#password');
    this.registerButton = page.locator('#register');
    this.userNameValue = page.locator('#userName-value');
  }

 async goto(): Promise<void> {
  const url = `${process.env.DEMOQA}/register`;
  console.log('Navigating to:', url); // For debug
  await this.page.goto(url, {
    waitUntil: 'domcontentloaded',
    timeout: 90000
  });
  await expect(this.firstNameInput).toBeVisible({ timeout: 50000 });
  await this.attachScreenshot('register-page-loaded');
}


  async assertUIElements(): Promise<void> {
    await Promise.all([
      expect(this.firstNameInput).toBeVisible({ timeout: 50000 }),
      expect(this.lastNameInput).toBeVisible({ timeout: 50000 }),
      expect(this.userNameInput).toBeVisible({ timeout: 50000 }),
      expect(this.passwordInput).toBeVisible({ timeout: 50000 }),
      expect(this.registerButton).toBeVisible({ timeout: 50000 })
    ]);
    await this.attachScreenshot('ui-elements-verification');
  }

  async fillFirstName(name: string): Promise<void> {
    await this.firstNameInput.fill(name);
    await this.page.waitForTimeout(1000);
    await this.attachInputValue('firstName', name);
  }

  async fillLastName(name: string): Promise<void> {
    await this.lastNameInput.fill(name);
    await this.page.waitForTimeout(1000);
    await this.attachInputValue('lastName', name);
  }

  async fillUserName(userName: string): Promise<void> {
    await this.userNameInput.fill(userName);
    await this.page.waitForTimeout(1000);
    await this.attachInputValue('userName', userName);
  }

  async fillPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
    await this.page.waitForTimeout(1000);
    await this.attachInputValue('password', '***masked***');
  }

  async fillRegistrationForm(
    firstName: string,
    lastName: string,
    userName: string,
    password: string
  ): Promise<void> {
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
  }

  /**
   * Submits the registration form.
   * @param options.forceClick If true, forces the click action (useful when reCAPTCHA interferes).
   * @param options.expectNavigation If false, skips waiting for navigation (e.g. when validation fails).
   */
  async submit(options?: { forceClick?: boolean; expectNavigation?: boolean }): Promise<void> {
    await this.attachScreenshot('before-submit');

    const forceClick = options?.forceClick ?? false;
    const expectNav = options?.expectNavigation !== false;

    await this.registerButton.click({ force: forceClick });

    if (expectNav) {
      try {
        await this.page.waitForNavigation({
          waitUntil: 'domcontentloaded',
          timeout: 10000
        });
      } catch (e) {
        // Navigation is not expected for validation errors, so ignore timeout
      }
    }

    await this.attachScreenshot('after-submit');
  }

  async assertRegistrationSuccess(expectedUserName: string): Promise<void> {
    await expect(this.userNameValue).toHaveText(expectedUserName);
    await this.attachScreenshot('registration-success');
  }

  async isFieldHighlighted(locator: Locator): Promise<boolean> {
    const classList = await locator.getAttribute('class');
    const isHighlighted = classList?.includes('field-error') || classList?.includes('is-invalid') || false;
    await this.attachValidationState(locator, isHighlighted);
    return isHighlighted;
  }

  async getValidationMessage(locator: Locator): Promise<string | null> {
    const message = await locator.getAttribute('validationMessage');
    await this.attachText('validation-message', message || 'No validation message');
    return message;
  }

  private async attachScreenshot(name: string): Promise<void> {
    const screenshot = await this.page.screenshot({
      fullPage: true,
      animations: 'disabled',
      timeout: 90000
    });
    await test.info().attach(`${name}-screenshot`, {
      body: screenshot,
      contentType: 'image/png'
    });
  }

  private async attachInputValue(fieldName: string, value: string): Promise<void> {
    await test.info().attach(`${fieldName}-input-value`, {
      body: `Field: ${fieldName}, Value: ${value}`,
      contentType: 'text/plain'
    });
  }

  private async attachFormData(data: Record<string, string>): Promise<void> {
    await test.info().attach('form-data', {
      body: JSON.stringify(data, null, 2),
      contentType: 'application/json'
    });
  }

  private async attachText(name: string, text: string): Promise<void> {
    await test.info().attach(name, {
      body: text,
      contentType: 'text/plain'
    });
  }

  private async attachValidationState(locator: Locator, isHighlighted: boolean): Promise<void> {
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
  }

  async attachPageSource(): Promise<void> {
    const pageSource = await this.page.content();
    await test.info().attach('page-source', {
      body: pageSource,
      contentType: 'text/html'
    });
  }

  async attachNetworkLogs(): Promise<void> {
    await test.info().attach('network-info', {
      body: 'Network logging would require setup in test configuration',
      contentType: 'text/plain'
    });
  }

  async attachBrowserConsole(): Promise<void> {
    await test.info().attach('console-logs', {
      body: 'Console logging would require setup in test configuration',
      contentType: 'text/plain'
    });
  }
}
