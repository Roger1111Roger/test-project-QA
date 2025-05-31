// This file sets up helper functions for the registration page interactions in Playwright tests.

import { expect, type Page, type Locator } from "@playwright/test";

// RegisterPage class to handle the registration page interactions
export class RegisterPage {
  public readonly page: Page;

  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly registerButton: Locator;

  constructor(page: Page) {
    // Initialize the page and locators for the registration form elements
    this.page = page;
    this.firstNameInput = this.page.getByPlaceholder("First Name");
    this.lastNameInput = this.page.getByPlaceholder("Last Name");
    this.usernameInput = this.page.getByPlaceholder("UserName");
    this.passwordInput = this.page.getByPlaceholder("Password");
    this.registerButton = this.page.getByRole("button", { name: "Register" });
  }

  async goto(url: string | undefined = "https://demoqa.com/") {
    // Navigate to the registration page
    await this.page.goto(url);
    await this.page.getByText("Book Store Application").click();
    await this.page.getByRole("button", { name: "Login" }).click();
    await this.page.getByRole("button", { name: "New User" }).click();
    await expect(
      this.page.getByRole("heading", { name: "Register to Book Store" })
    ).toBeVisible();
  }

  async register(data: {
    firstName: string;
    lastName: string;
    username: string;
    password: string;
  }) {
    // Fill in the registration form with the provided data
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    await this.usernameInput.fill(data.username);
    await this.passwordInput.fill(data.password);
console.log('⚠️ MANUAL STEP: Please complete the CAPTCHA now and press "Resume" in the Playwright Inspector');
    // Wait for manual CAPTCHA completion if necessary
    await this.page.pause();

    // Click the "Register" button to submit the form
    await this.registerButton.click();
  }
}
