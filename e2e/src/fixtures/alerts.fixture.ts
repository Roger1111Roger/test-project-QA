// fixtures/alerts.fixture.ts
import { test as base } from '@playwright/test';
import { AlertsPage } from '../pages/AlertsPage';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

type AlertsFixture = {
  alertsPage: AlertsPage;
};

export const test = base.extend<AlertsFixture>({
  alertsPage: async ({ page }, use) => {
    // Set timeouts
    page.setDefaultTimeout(30000);
    page.setDefaultNavigationTimeout(30000);
    
    // Set viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    
    const alertsPage = new AlertsPage(page);
    
    console.log('Setting up AlertsPage...');
    await alertsPage.navigate();
    console.log('AlertsPage setup completed successfully');
    
    // Use the page object in tests
    await use(alertsPage);
  },
});

export { expect } from '@playwright/test';