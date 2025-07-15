import { Page, Locator } from '@playwright/test';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Enhanced logging utility
const logger = {
  debug: (message: string) => process.env.LOG_LEVEL === 'debug' && console.log(`[DEBUG] ${message}`),
  error: (message: string, error?: unknown) => console.error(`[ERROR] ${message}`, error),
  info: (message: string) => console.log(`[INFO] ${message}`),
  warn: (message: string) => console.warn(`[WARN] ${message}`),
};

export class AlertsPage {
  readonly page: Page;
  
  // Locators
  readonly alertButton: Locator;
  readonly confirmButton: Locator;
  readonly promptButton: Locator;
  readonly timerAlertButton: Locator;
  readonly confirmResult: Locator;
  readonly promptResult: Locator;
  
  private readonly baseUrl: string = process.env.DEMOQA || 'https://demoqa.com';
  private readonly pageUrl: string = `${this.baseUrl}/alerts`;
  private readonly DEFAULT_TIMEOUT = 10000;
  private readonly NAVIGATION_TIMEOUT = 30000;

  constructor(page: Page) {
    this.page = page;
    this.alertButton = page.locator('#alertButton');
    this.confirmButton = page.locator('#confirmButton');
    this.promptButton = page.locator('#promtButton'); // Note: keeping the typo as it matches the actual DOM
    this.timerAlertButton = page.locator('#timerAlertButton');
    this.confirmResult = page.locator('#confirmResult');
    this.promptResult = page.locator('#promptResult');
  }

  async navigate(): Promise<void> {
    try {
      logger.info(`Navigating to: ${this.pageUrl}`);
      
      await this.page.goto(this.pageUrl, {
        waitUntil: 'domcontentloaded',
        timeout: this.NAVIGATION_TIMEOUT,
      });
      
      await this.waitForPageReady();
      logger.info('Page navigation completed successfully');
    } catch (error) {
      logger.error('Navigation failed:', error);
      throw new Error(`Failed to navigate to alerts page: ${error}`);
    }
  }

  private async waitForPageReady(): Promise<void> {
    try {
      // Wait for essential elements to be present
      await Promise.all([
        this.alertButton.waitFor({ state: 'visible', timeout: this.DEFAULT_TIMEOUT }),
        this.confirmButton.waitFor({ state: 'visible', timeout: this.DEFAULT_TIMEOUT }),
        this.promptButton.waitFor({ state: 'visible', timeout: this.DEFAULT_TIMEOUT }),
        this.timerAlertButton.waitFor({ state: 'visible', timeout: this.DEFAULT_TIMEOUT }),
      ]);
      
      // Wait for page to be interactive
      await this.page.waitForLoadState('networkidle', { timeout: this.DEFAULT_TIMEOUT });
      
      // Handle any modal overlays
      await this.dismissModalOverlays();
      
      logger.info('Page is ready for interaction');
    } catch (error) {
      logger.error('Page readiness check failed:', error);
      throw new Error(`Page failed to load properly: ${error}`);
    }
  }

  private async dismissModalOverlays(): Promise<void> {
    const overlaySelectors = [
      '.modal-backdrop',
      '[data-testid="modal-overlay"]',
      '.advertisement-modal .close-button',
      '[aria-label="Close"]',
      'button[aria-label="Close"]'
    ];

    for (const selector of overlaySelectors) {
      try {
        const overlay = this.page.locator(selector).first();
        if (await overlay.isVisible({ timeout: 1000 })) {
          await overlay.click({ timeout: 2000 });
          logger.debug(`Dismissed overlay: ${selector}`);
          // Wait for animation to complete
          await this.page.waitForTimeout(500);
        }
      } catch (error) {
        // Ignore errors for non-existent overlays
        logger.debug(`No overlay found for selector: ${selector}`);
      }
    }
  }

  async clickAlertButton(): Promise<void> {
    await this.clickElementSafely(this.alertButton, 'Alert Button');
  }

  async clickConfirmButton(): Promise<void> {
    await this.clickElementSafely(this.confirmButton, 'Confirm Button');
  }

  async clickPromptButton(): Promise<void> {
    await this.clickElementSafely(this.promptButton, 'Prompt Button');
  }

  async clickTimerAlertButton(): Promise<void> {
    await this.clickElementSafely(this.timerAlertButton, 'Timer Alert Button');
  }

  private async clickElementSafely(locator: Locator, elementName: string): Promise<void> {
    try {
      logger.info(`Clicking ${elementName}`);
      
      // Ensure element is ready for interaction
      await locator.waitFor({ state: 'visible', timeout: this.DEFAULT_TIMEOUT });
      await locator.waitFor({ state: 'attached', timeout: this.DEFAULT_TIMEOUT });
      
      // Scroll into view if needed
      await locator.scrollIntoViewIfNeeded();
      
      // Click the element
      await locator.click({ timeout: this.DEFAULT_TIMEOUT });
      
      logger.info(`Successfully clicked ${elementName}`);
    } catch (error) {
      logger.error(`Failed to click ${elementName}:`, error);
      throw new Error(`Unable to click ${elementName}: ${error}`);
    }
  }

  async getConfirmResult(): Promise<string> {
    try {
      await this.confirmResult.waitFor({ state: 'visible', timeout: this.DEFAULT_TIMEOUT });
      const result = await this.confirmResult.textContent();
      logger.debug(`Confirm result: ${result}`);
      return result?.trim() || '';
    } catch (error) {
      logger.error('Failed to get confirm result:', error);
      throw new Error(`Unable to retrieve confirm result: ${error}`);
    }
  }

  async getPromptResult(): Promise<string> {
    try {
      await this.promptResult.waitFor({ state: 'visible', timeout: this.DEFAULT_TIMEOUT });
      const result = await this.promptResult.textContent();
      logger.debug(`Prompt result: ${result}`);
      return result?.trim() || '';
    } catch (error) {
      logger.error('Failed to get prompt result:', error);
      throw new Error(`Unable to retrieve prompt result: ${error}`);
    }
  }

  async isButtonVisible(locator: Locator): Promise<boolean> {
    try {
      return await locator.isVisible({ timeout: 2000 });
    } catch {
      return false;
    }
  }

  async hasPromptResult(): Promise<boolean> {
    try {
      await this.promptResult.waitFor({ state: 'visible', timeout: 3000 });
      return true;
    } catch {
      return false;
    }
  }

  async waitForDialog(timeoutMs: number = this.DEFAULT_TIMEOUT): Promise<void> {
    try {
      await this.page.waitForEvent('dialog', { timeout: timeoutMs });
    } catch (error) {
      logger.error(`Dialog did not appear within ${timeoutMs}ms`);
      throw new Error(`Dialog timeout after ${timeoutMs}ms`);
    }
  }

  // Enhanced helper methods
  async setupDialogHandler(handler: (dialog: any) => Promise<void>): Promise<void> {
    this.page.on('dialog', handler);
  }

  async cleanupDialogHandlers(): Promise<void> {
    this.page.removeAllListeners('dialog');
  }

  async getAllButtonsVisibility(): Promise<Record<string, boolean>> {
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

  // Utility method to check if page is ready
  async isPageReady(): Promise<boolean> {
    try {
      const visibility = await this.getAllButtonsVisibility();
      return Object.values(visibility).every(visible => visible);
    } catch (error) {
      logger.error('Page readiness check failed:', error);
      return false;
    }
  }

  // Helper method for test verification
  async verifyPageIntegrity(): Promise<void> {
    const title = await this.page.title();
    if (title !== 'DEMOQA') {
      throw new Error(`Expected page title 'DEMOQA', got '${title}'`);
    }

    const visibility = await this.getAllButtonsVisibility();
    const missingButtons = Object.entries(visibility)
      .filter(([_, visible]) => !visible)
      .map(([button]) => button);

    if (missingButtons.length > 0) {
      throw new Error(`Missing buttons: ${missingButtons.join(', ')}`);
    }
  }
}