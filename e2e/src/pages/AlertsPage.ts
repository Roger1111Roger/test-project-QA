import { Locator, Page } from "@playwright/test";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Enhanced logging utility
const logger = {
  debug: (message: string): void => {
    if (process.env.LOG_LEVEL === "debug") {
      // eslint-disable-next-line no-console
      console.log(`[DEBUG] ${message}`);
    }
  },
  error: (message: string, error?: unknown): void => {
    // eslint-disable-next-line no-console
    console.error(`[ERROR] ${message}`, error);
  },
  info: (message: string): void => {
    // eslint-disable-next-line no-console
    console.log(`[INFO] ${message}`);
  },
  warn: (message: string): void => {
    // eslint-disable-next-line no-console
    console.warn(`[WARN] ${message}`);
  },
};

export class AlertsPage {
  private readonly DEFAULT_TIMEOUT = 10000;
  private readonly NAVIGATION_TIMEOUT = 30000;
  public readonly baseUrl: string = process.env.DEMOQA ?? "https://demoqa.com";
  private readonly pageUrl: string = `${this.baseUrl}/alerts`;

  // Locators
  public readonly alertButton: Locator;
  public readonly confirmButton: Locator;
  public readonly confirmResult: Locator;
  public readonly page: Page;
  public readonly promptButton: Locator;
  public readonly promptResult: Locator;
  public readonly timerAlertButton: Locator;

  public constructor(page: Page) {
    this.page = page;
    this.alertButton = page.locator("#alertButton");
    this.confirmButton = page.locator("#confirmButton");
    this.promptButton = page.locator("#promtButton"); // Note: keeping the typo as it matches the actual DOM
    this.timerAlertButton = page.locator("#timerAlertButton");
    this.confirmResult = page.locator("#confirmResult");
    this.promptResult = page.locator("#promptResult");
  }

  private async clickElementSafely(locator: Locator, elementName: string): Promise<void> {
    try {
      logger.info(`Clicking ${elementName}`);
      await locator.waitFor({ state: "visible", timeout: this.DEFAULT_TIMEOUT });
      await locator.waitFor({ state: "attached", timeout: this.DEFAULT_TIMEOUT });
      await locator.scrollIntoViewIfNeeded();
      await locator.click({ timeout: this.DEFAULT_TIMEOUT });
      logger.info(`Successfully clicked ${elementName}`);
    } catch (error) {
      logger.error(`Failed to click ${elementName}:`, error);
      throw new Error(`Unable to click ${elementName}: ${error}`);
    }
  }

  private async dismissModalOverlays(): Promise<void> {
    const overlaySelectors: string[] = [
      ".modal-backdrop",
      // eslint-disable-next-line prettier/prettier
      "[data-testid=\"modal-overlay\"]",
      ".advertisement-modal .close-button",
      // eslint-disable-next-line quotes
      "[aria-label='Close']",
      // eslint-disable-next-line quotes
      'button[aria-label="Close"]',
    ];

    for (const selector of overlaySelectors) {
      try {
        const overlay = this.page.locator(selector).first();
        if (await overlay.isVisible({ timeout: 1000 })) {
          await overlay.click({ timeout: 2000 });
          logger.debug(`Dismissed overlay: ${selector}`);
          // eslint-disable-next-line playwright/no-wait-for-timeout
          await this.page.waitForTimeout(500);
        }
      } catch {
        logger.debug(`No overlay found for selector: ${selector}`);
      }
    }
  }

  private async waitForPageReady(): Promise<void> {
    try {
      await Promise.all([
        this.alertButton.waitFor({ state: "visible", timeout: this.DEFAULT_TIMEOUT }),
        this.confirmButton.waitFor({ state: "visible", timeout: this.DEFAULT_TIMEOUT }),
        this.promptButton.waitFor({ state: "visible", timeout: this.DEFAULT_TIMEOUT }),
        this.timerAlertButton.waitFor({ state: "visible", timeout: this.DEFAULT_TIMEOUT }),
      ]);
      // eslint-disable-next-line playwright/no-networkidle
      await this.page.waitForLoadState("networkidle", { timeout: this.DEFAULT_TIMEOUT });
      await this.dismissModalOverlays();
      logger.info("Page is ready for interaction");
    } catch (error) {
      logger.error("Page readiness check failed:", error);
      throw new Error(`Page failed to load properly: ${error}`);
    }
  }

  // eslint-disable-next-line @typescript-eslint/require-await
  public async cleanupDialogHandlers(): Promise<void> {
    this.page.removeAllListeners("dialog");
  }

  public async clickAlertButton(): Promise<void> {
    await this.clickElementSafely(this.alertButton, "Alert Button");
  }

  public async clickConfirmButton(): Promise<void> {
    await this.clickElementSafely(this.confirmButton, "Confirm Button");
  }

  public async clickPromptButton(): Promise<void> {
    await this.clickElementSafely(this.promptButton, "Prompt Button");
  }

  public async clickTimerAlertButton(): Promise<void> {
    await this.clickElementSafely(this.timerAlertButton, "Timer Alert Button");
  }

  public async getAllButtonsVisibility(): Promise<Record<string, boolean>> {
    const [alert, confirm, prompt, timer] = await Promise.all([
      this.isButtonVisible(this.alertButton),
      this.isButtonVisible(this.confirmButton),
      this.isButtonVisible(this.promptButton),
      this.isButtonVisible(this.timerAlertButton),
    ]);

    return {
      alertButton: alert,
      confirmButton: confirm,
      promptButton: prompt,
      timerAlertButton: timer,
    };
  }

  public async getConfirmResult(): Promise<string> {
    try {
      await this.confirmResult.waitFor({ state: "visible", timeout: this.DEFAULT_TIMEOUT });
      const result = await this.confirmResult.textContent();
      logger.debug(`Confirm result: ${result}`);
      return result?.trim() ?? "";
    } catch (error) {
      logger.error("Failed to get confirm result:", error);
      throw new Error(`Unable to retrieve confirm result: ${error}`);
    }
  }

  public async getPromptResult(): Promise<string> {
    try {
      await this.promptResult.waitFor({ state: "visible", timeout: this.DEFAULT_TIMEOUT });
      const result = await this.promptResult.textContent();
      logger.debug(`Prompt result: ${result}`);
      return result?.trim() ?? "";
    } catch (error) {
      logger.error("Failed to get prompt result:", error);
      throw new Error(`Unable to retrieve prompt result: ${error}`);
    }
  }

  public async hasPromptResult(): Promise<boolean> {
    try {
      await this.promptResult.waitFor({ state: "visible", timeout: 3000 });
      return true;
    } catch {
      return false;
    }
  }

  public async isButtonVisible(locator: Locator): Promise<boolean> {
    try {
      return await locator.isVisible({ timeout: 2000 });
    } catch {
      return false;
    }
  }

  public async isPageReady(): Promise<boolean> {
    try {
      const visibility = await this.getAllButtonsVisibility();
      return Object.values(visibility).every((visible) => visible);
    } catch (error) {
      logger.error("Page readiness check failed:", error);
      return false;
    }
  }

  public async navigate(): Promise<void> {
    try {
      logger.info(`Navigating to: ${this.pageUrl}`);
      await this.page.goto(this.pageUrl, {
        timeout: this.NAVIGATION_TIMEOUT,
        waitUntil: "domcontentloaded",
      });
      await this.waitForPageReady();
      logger.info("Page navigation completed successfully");
    } catch (error) {
      logger.error("Navigation failed:", error);
      throw new Error(`Failed to navigate to alerts page: ${error}`);
    }
  }

  // eslint-disable-next-line @typescript-eslint/require-await, @typescript-eslint/no-explicit-any
  public async setupDialogHandler(handler: (dialog: any) => Promise<void>): Promise<void> {
    this.page.on("dialog", handler);
  }

  public async verifyPageIntegrity(): Promise<void> {
    const title = await this.page.title();
    if (title !== "DEMOQA") {
      throw new Error(`Expected page title 'DEMOQA', got '${title}'`);
    }

    const visibility = await this.getAllButtonsVisibility();
    const missingButtons = Object.entries(visibility)
      // eslint-disable-next-line unused-imports/no-unused-vars
      .filter(([_, visible]) => !visible)
      .map(([button]) => button);

    if (missingButtons.length > 0) {
      throw new Error(`Missing buttons: ${missingButtons.join(", ")}`);
    }
  }

  public async waitForDialog(timeoutMs: number = this.DEFAULT_TIMEOUT): Promise<void> {
    try {
      await this.page.waitForEvent("dialog", { timeout: timeoutMs });
      // eslint-disable-next-line unused-imports/no-unused-vars
    } catch (error) {
      logger.error(`Dialog did not appear within ${timeoutMs}ms`);
      throw new Error(`Dialog timeout after ${timeoutMs}ms`);
    }
  }
}
