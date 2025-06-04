import { expect, Page } from "@playwright/test";

export default class RegisterPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto() {
    await this.page.goto("https://demoqa.com/register");
  }

  async assertUIElements() {
    await expect(this.page.locator('#firstname')).toBeVisible();
    await expect(this.page.locator('#lastname')).toBeVisible();
    await expect(this.page.locator('#userName')).toBeVisible();
    await expect(this.page.locator('#password')).toBeVisible();
    await expect(this.page.locator('#register')).toBeVisible();
  }

  async fillFirstName(name: string) {
    await this.page.fill('#firstname', name);
  }

  async fillLastName(name: string) {
    await this.page.fill('#lastname', name);
  }

  async fillUserName(userName: string) {
    await this.page.fill('#userName', userName);
  }

  async fillPassword(password: string) {
    await this.page.fill('#password', password);
  }

  async submit() {
    await this.page.click('#register');
  }
}