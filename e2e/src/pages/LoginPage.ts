import { expect, Page, Locator } from "@playwright/test";

export default class LoginPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  public async assertCurrentPage() {
    await expect(this.page).toHaveURL(/.*login/);
  }

  public async goto() {
    await this.page.goto("https://demoqa.com/login");
  }

  public async fillUsername(username: string) {
    await this.usernameInput.fill(username);
  }

  public async fillPassword(password: string) {
    await this.passwordInput.fill(password);
  }

  public async submit() {
    await this.page.click('#login');
  }

  public async getErrorMessage() {
    return this.errorMessage.textContent();
  }

  // --- Element getters ---
  get usernameInput(): Locator {
    return this.page.locator('#userName');
  }

  get passwordInput(): Locator {
    return this.page.locator('#password');
  }

  get errorMessage(): Locator {
    return this.page.locator('#name');
  }
}