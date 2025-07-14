import { test as base } from '@playwright/test';
import { BrowserWindowsPage } from '../pages/BrowserWindowsPage';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

type BrowserWindowsFixture = {
  browserWindowsPage: BrowserWindowsPage;
};

export const test = base.extend<BrowserWindowsFixture>({
  browserWindowsPage: async ({ page }, use) => {
    const browserWindowsPage = new BrowserWindowsPage(page);
    await browserWindowsPage.navigate();
    await use(browserWindowsPage);
  },
});

export { expect } from '@playwright/test';