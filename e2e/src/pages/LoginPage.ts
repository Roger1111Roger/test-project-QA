import { expect, Page } from "@playwright/test";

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
    await this.page.fill('#userName', username);
  }

  public async fillPassword(password: string) {
    await this.page.fill('#password', password);
  }

  public async submit() {
    await this.page.click('#login');
  }

  public async getErrorMessage() {
    return this.page.textContent('#name');
  }
}