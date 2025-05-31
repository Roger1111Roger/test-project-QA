// This file sets up helper functions for the login page interactions in Playwright tests.

import { expect, type Locator, type Page } from "@playwright/test";

// LoginPage class to the handle login page interactions
export class LoginPage {
  public readonly page: Page;

  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;

  constructor(page: Page) {
    // Initialize the page and locators for the login form elements
    this.page = page;
    this.usernameInput = this.page.getByPlaceholder("UserName");
    this.passwordInput = this.page.getByPlaceholder("Password");
    this.loginButton = this.page.getByRole("button", { name: "Login" });
  }

  async goto(url: string | undefined = "https://demoqa.com/") {
    // Navigate to the login page
    await this.page.goto(url);
    await this.page.getByText("Book Store Application").click();
    await this.page.getByRole("button", { name: "Login" }).click();
    await expect(
      this.page.getByRole("heading", { name: "Login in Book Store" })
    ).toBeVisible();
  }

  async login(data: { username: string; password: string }) {
    // Fill in the login form with the provided data
    await this.usernameInput.fill(data.username);
    await this.passwordInput.fill(data.password);

    // Click the "Login" button to submit the form
    await this.loginButton.click();
  }
}
