/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable @typescript-eslint/explicit-function-return-type */
import { expect, Page, test } from "@playwright/test";

export class LoginPage {
  public errorMessage;
  public loginButton;
  public loginSubheading;
  public logoutButton;
  public newUserButton;
  public passwordInput;
  // Locators - Updated to match the actual DOM structure
  public usernameInput;
  public welcomeHeader;

  public constructor(public page: Page) {
    // Initialize locators after page is available
    this.usernameInput = this.page.locator("#userName");
    this.passwordInput = this.page.locator("#password");
    this.loginButton = this.page.locator("#login");
    this.errorMessage = this.page.locator("#name"); // Updated to use correct ID
    this.newUserButton = this.page.locator("#newUser");

    // FIX: Use a more specific locator for logout button instead of generic #submit
    this.logoutButton = this.page.getByRole("button", { name: "Log out" });

    this.welcomeHeader = this.page.locator("h2");
    this.loginSubheading = this.page.locator("h5");
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public async assertErrorMessage(expectedMessage: string) {
    await expect(this.errorMessage).toHaveText(expectedMessage);
  }

  public async assertLogoutButtonVisible() {
    await expect(this.logoutButton).toBeVisible();
  }

  public async assertNavigationToLogin() {
    await expect(this.page).toHaveURL(/\/login$/);
  }

  public async assertNavigationToRegister() {
    await expect(this.page).toHaveURL(/\/register$/);
  }

  public async assertSuccessfulLogin() {
    await expect(this.page).toHaveURL(/\/profile$/);
  }

  public async assertUIElements() {
    // Check input fields
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    // Check buttons
    await expect(this.loginButton).toBeVisible();
    await expect(this.newUserButton).toBeVisible();
    // Check headings
    await expect(this.welcomeHeader).toBeVisible();
    await expect(this.loginSubheading).toBeVisible();
    // Note: Logout button is only visible after login, so we don't check it here
  }

  // Additional helper methods
  public async assertWelcomeText() {
    await expect(this.welcomeHeader).toHaveText("Welcome,");
    await expect(this.loginSubheading).toHaveText("Login in Book Store");
  }

  public async attachPageSource() {
    const pageSource = await this.page.content();
    await test.info().attach("page-source", {
      body: pageSource,
      contentType: "text/html",
    });
  }

  public async clickLogoutButton() {
    await this.logoutButton.click();
  }

  public async clickNewUserButton() {
    await this.newUserButton.click();
  }

  public async fillLoginForm(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
  }

  public async getErrorMessage() {
    return await this.errorMessage.textContent();
  }

  // Methods to interact with the page
  public async goto() {
    const url = `${process.env.DEMOQA}/login`;
    await this.page.goto(url);

    // Handle ads that might interfere with clicking
    await this.handleAdsAndOverlays();
  }

  public async handleAdsAndOverlays() {
    try {
      // Wait a bit for ads to load
      // eslint-disable-next-line playwright/no-wait-for-timeout
      await this.page.waitForTimeout(1000);

      // Try to remove or hide the fixed ad banner
      await this.page.evaluate(() => {
        const adBanner = document.querySelector("#fixedban");
        if (adBanner) {
          (adBanner as HTMLElement).style.display = "none";
        }

        // Also try to remove any Google ad iframes that might be blocking
        // eslint-disable-next-line prettier/prettier
      const googleAdIframes = document.querySelectorAll("iframe[id*=\"google_ads\"]");
        googleAdIframes.forEach((iframe) => {
          const parentElement = iframe.parentElement;
          if (parentElement) {
            parentElement.style.display = "none";
          }
        });
      });
      // eslint-disable-next-line unused-imports/no-unused-vars
    } catch (error) {
      console.log("Could not remove ads, continuing with test...");
    }
  }

  public async submit() {
    // Handle potential ad blocking by using multiple strategies
    try {
      // First try to scroll the button into view
      await this.loginButton.scrollIntoViewIfNeeded();

      // Wait for button to be stable
      await this.loginButton.waitFor({ state: "visible" });

      // Try regular click first
      await this.loginButton.click();
    } catch (error) {
      console.log("Regular click failed, trying alternative methods:", (error as Error).message);

      try {
        // Try force click if regular click fails
        await this.loginButton.click({ force: true });
      } catch (forceError) {
        console.log("Force click failed, trying JavaScript click:", (forceError as Error).message);

        // Last resort: JavaScript click
        await this.loginButton.evaluate((button: HTMLElement) => {
          button.click();
        });
      }
    }
  }
}
