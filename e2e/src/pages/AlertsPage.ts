import { Page, Locator } from '@playwright/test';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Simple logging utility
const logger = {
  debug: (message: string) => process.env.LOG_LEVEL === 'debug' && console.log(`[DEBUG] ${message}`),
  error: (message: string, error?: unknown) => console.error(`[ERROR] ${message}`, error),
};

export class AlertsPage {
  readonly page: Page;
  
  // Locators
  private readonly alertButton: Locator;
  private readonly confirmButton: Locator;
  private readonly promptButton: Locator;
  private readonly timerAlertButton: Locator;
  private readonly confirmResult: Locator;
  private readonly promptResult: Locator;
  
  private readonly baseUrl: string = process.env.DEMOQA || 'https://demoqa.com';
  private readonly pageUrl: string = `${this.baseUrl}/alerts`;

  constructor(page: Page) {
    this.page = page;
    this.alertButton = page.locator('#alertButton');
    this.confirmButton = page.locator('#confirmButton');
    this.promptButton = page.locator('#promtButton'); // Matches demoqa.com's typo in ID
    this.timerAlertButton = page.locator('#timerAlertButton');
    this.confirmResult = page.locator('#confirmResult');
    this.promptResult = page.locator('#promptResult');
  }

  async navigate(): Promise<void> {
    try {
      logger.debug(`Navigating to: ${this.pageUrl}`);
      await this.page.goto(this.pageUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      });
      await this.waitForPageReady();
      logger.debug('Page navigation completed successfully');
    } catch (error) {
      logger.error('Navigation failed:', error);
      throw error;
    }
  }

  private async waitForPageReady(): Promise<void> {
    try {
      await this.alertButton.waitFor({ state: 'visible', timeout: 20000 });
      await this.page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
        logger.debug('NetworkIdle timeout - continuing with test');
      });
      await this.closeAdOverlays();
      logger.debug('Page ready check completed');
    } catch (error) {
      logger.error('Page readiness check failed:', error);
      throw error;
    }
  }

  private async closeAdOverlays(): Promise<void> {
    const adSelectors = [
      'button:has-text("Close")',
      'button:has-text("×")',
      '[class*="close"][role="button"]',
    ];

    for (const selector of adSelectors) {
      const elements = await this.page.locator(selector).all();
      for (const element of elements) {
        if (await element.isVisible()) {
          await element.click({ timeout: 500 }).catch(() => element.evaluate(el => el.remove()));
          logger.debug(`Closed ad overlay with selector: ${selector}`);
        }
      }
    }
  }

  async clickAlertButton(): Promise<void> {
    await this.clickElementSafely(this.alertButton);
  }

  async clickConfirmButton(): Promise<void> {
    await this.clickElementSafely(this.confirmButton);
  }

  async clickPromptButton(): Promise<void> {
    await this.clickElementSafely(this.promptButton);
  }

  async clickTimerAlertButton(): Promise<void> {
    await this.clickElementSafely(this.timerAlertButton);
  }

  private async clickElementSafely(locator: Locator): Promise<void> {
    try {
      logger.debug(`Attempting to click element: ${await locator.evaluate((el) => el.outerHTML)}`);
      await locator.waitFor({ state: 'visible', timeout: 15000 });
      await locator.scrollIntoViewIfNeeded();
      await locator.click({ timeout: 5000 }).catch(async () => {
        logger.debug(`Normal click failed, trying force click`);
        await locator.click({ force: true });
      });
      logger.debug(`Successfully clicked element`);
    } catch (error) {
      logger.error(`Failed to click element:`, error);
      throw error;
    }
  }

  async getConfirmResult(): Promise<string | null> {
    try {
      await this.confirmResult.waitFor({ state: 'visible', timeout: 10000 });
      const result = await this.confirmResult.textContent();
      logger.debug(`Confirm result: ${result}`);
      return result;
    } catch (error) {
      logger.error('Failed to get confirm result:', error);
      return null;
    }
  }

  async getPromptResult(): Promise<string | null> {
    try {
      await this.promptResult.waitFor({ state: 'visible', timeout: 10000 });
      const result = await this.promptResult.textContent();
      logger.debug(`Prompt result: ${result}`);
      return result;
    } catch (error) {
      logger.error('Failed to get prompt result:', error);
      return null;
    }
  }

  async isButtonVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  async hasPromptResult(): Promise<boolean> {
    try {
      await this.promptResult.waitFor({ state: 'visible', timeout: 3000 });
      return true;
    } catch {
      return false;
    }
  }

  async resetPage(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
    await this.waitForPageReady();
    logger.debug('Page reset completed');
  }
}