// pages/BrowserWindowsPage.ts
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
    await this.page.goto(this.pageUrl, { waitUntil: 'networkidle' });
    await this.page.waitForLoadState('domcontentloaded');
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