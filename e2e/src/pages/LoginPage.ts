

import { expect, Page } from "@playwright/test";

export default class LoginPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  public async assertCurrentPage() {
    await expect(this.page).toHaveURL("/login");
  }

  public async goto() {
    await this.page.goto("/login");
  }

  public async fillUsername(username: string) {
    await this.page.fill('input[name="username"]', username);
  }

  public async fillPassword(password: string) {
    await this.page.fill('input[name="password"]', password);
  }

  public async submit() {
    await this.page.click('button[type="submit"]');
  }

  public async getErrorMessage() {
    return this.page.textContent(".error-message"); // Adjust selector as needed
  }
}