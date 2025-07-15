import { Page, Locator } from '@playwright/test';

export class BrowserWindowsPage {
  readonly page: Page;
  readonly baseUrl: string;
  readonly pageUrl: string;

  readonly newTabButton: Locator;
  readonly newWindowButton: Locator;
  readonly newWindowMessageButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.baseUrl = process.env.DEMOQA || 'https://demoqa.com';
    this.pageUrl = `${this.baseUrl}/browser-windows`;
    
    this.newTabButton = page.locator('#tabButton');
    this.newWindowButton = page.locator('#windowButton');
    this.newWindowMessageButton = page.locator('#messageWindowButton');
  }

  async navigate(): Promise<void> {
    const maxRetries = 3;
    let retries = maxRetries;
    let lastError: Error | null = null;

    while (retries > 0) {
      try {
        console.log(`Attempting to navigate to ${this.pageUrl} (${maxRetries - retries + 1}/${maxRetries})`);
        
        // Use domcontentloaded for faster initial load, then wait for specific elements
        await this.page.goto(this.pageUrl, {
          waitUntil: 'domcontentloaded',
          timeout: 45000,
        });

        console.log('Initial navigation completed, waiting for critical elements...');

        // Wait for the critical button to be available (this is what we actually need)
        await this.newTabButton.waitFor({ 
          state: 'visible',
          timeout: 30000 
        });

        // Verify the button is actually clickable and stable
        await this.newTabButton.waitFor({ 
          state: 'attached',
          timeout: 5000 
        });

        // Brief wait for any immediate dynamic content to settle
        await this.page.waitForTimeout(2000);

        // Final check - ensure button is still visible and clickable
        await this.newTabButton.waitFor({ 
          state: 'visible',
          timeout: 5000 
        });

        console.log('Navigation successful');
        return;
        
      } catch (error) {
        lastError = error as Error;
        console.log(`Navigation attempt ${maxRetries - retries + 1} failed: ${error}`);
        retries--;
        
        if (retries > 0) {
          console.log(`Retrying navigation in 3 seconds...`);
          await this.page.waitForTimeout(3000);
          
          // Try to reload the page if it's in a bad state
          try {
            await this.page.reload({ timeout: 30000, waitUntil: 'domcontentloaded' });
            console.log('Page reloaded successfully');
          } catch (reloadError) {
            console.log('Page reload failed, continuing with fresh navigation');
          }
        }
      }
    }

    throw new Error(`Failed to navigate after ${maxRetries} attempts. Last error: ${lastError?.message}`);
  }

  async clickNewTab(): Promise<void> {
    // Add stability check before clicking
    await this.newTabButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.newTabButton.click({ timeout: 10000 });
  }

  async clickNewWindow(): Promise<void> {
    await this.newWindowButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.newWindowButton.click({ timeout: 10000 });
  }

  async clickNewWindowMessage(): Promise<void> {
    await this.newWindowMessageButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.newWindowMessageButton.click({ timeout: 10000 });
  }

  getSamplePageUrl(): string {
    return `${this.baseUrl}/sample`;
  }
}