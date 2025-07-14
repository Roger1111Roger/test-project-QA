import { Page } from '@playwright/test';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export class BrowserWindowsPage {
  readonly page: Page;

  // Locators
  readonly newTabButton = '#tabButton';
  readonly newWindowButton = '#windowButton';
  readonly newWindowMessageButton = '#messageWindowButton';
  readonly baseUrl = process.env.DEMOQA || 'https://demoqa.com';
  readonly pageUrl = `${this.baseUrl}/browser-windows`;

  constructor(page: Page) {
    this.page = page;
  }

  async navigate(): Promise<void> {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await this.page.goto(this.pageUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await this.page.waitForLoadState('domcontentloaded');
        return;
      } catch (error) {
        if (attempt === 2) throw error;
        console.log(`Retry attempt ${attempt + 1} failed, retrying...`);
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s before retry
      }
    }
  }

  async clickNewTab(): Promise<void> {
    await this.page.click(this.newTabButton);
  }

  async clickNewWindow(): Promise<void> {
    await this.page.click(this.newWindowButton);
  }

  async clickNewWindowMessage(): Promise<void> {
    await this.page.click(this.newWindowMessageButton);
  }

  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }

  async isButtonVisible(buttonSelector: string): Promise<boolean> {
    return await this.page.isVisible(buttonSelector);
  }
}