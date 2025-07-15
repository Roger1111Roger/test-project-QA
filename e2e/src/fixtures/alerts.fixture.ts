import { test as base } from '@playwright/test';
import { AlertsPage } from '../pages/AlertsPage';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

type AlertsFixture = {
  alertsPage: AlertsPage;
};

export const test = base.extend<AlertsFixture>({
  alertsPage: async ({ page, context }, use) => {
    let alertsPage: AlertsPage;
    
    try {
      // Configure page settings
      await page.setViewportSize({ width: 1280, height: 720 });
      page.setDefaultTimeout(30000);
      page.setDefaultNavigationTimeout(60000);
      
      // Set up resource blocking at context level for better performance
      await context.route('**/*', (route) => {
        const url = route.request().url();
        const resourceType = route.request().resourceType();
        
        // Optimized blocking patterns
        const blockedPatterns = [
          'doubleclick.net',
          'googletagmanager.com',
          'google-analytics.com',
          'googlesyndication.com',
          'facebook.net',
          'securepubads.g.doubleclick.net',
          'adsystem.com',
          'amazon-adsystem.com',
          'media.net',
          'outbrain.com',
          'taboola.com',
          'criteo.com',
          'adnxs.com',
          'rubiconproject.com'
        ];
        
        const shouldBlock = blockedPatterns.some(pattern => url.includes(pattern)) ||
                           (resourceType === 'font' && !url.includes('googleapis.com')) ||
                           (resourceType === 'image' && url.includes('ad'));
        
        if (shouldBlock) {
          route.abort();
        } else {
          route.continue();
        }
      });

      // Set up error handling with improved filtering
      page.on('console', msg => {
        if (msg.type() === 'error') {
          const text = msg.text();
          // Filter out known non-critical errors
          if (!text.includes('Failed to load resource') && 
              !text.includes('net::ERR_FAILED') &&
              !text.includes('advertisement') &&
              !text.includes('doubleclick') &&
              !text.includes('analytics') &&
              !text.includes('gtag') &&
              !text.includes('fbevents')) {
            console.log('Console error:', text);
          }
        }
      });

      page.on('pageerror', error => {
        const errorMessage = error.message;
        // Enhanced error filtering to reduce noise
        const ignoredErrorPatterns = [
          'Cannot read properties of null',
          'ResizeObserver loop limit exceeded',
          'setup is not a function',
          'gtag is not defined',
          'fbq is not defined',
          'ga is not defined',
          'Non-Error promise rejection captured',
          'Script error'
        ];
        
        const shouldIgnore = ignoredErrorPatterns.some(pattern => 
          errorMessage.includes(pattern)
        );
        
        if (!shouldIgnore) {
          console.log('Page error:', errorMessage);
        }
      });

      // Initialize page object
      alertsPage = new AlertsPage(page);
      console.log('Initializing AlertsPage...');
      
      await alertsPage.navigate();
      
      // Verify page is ready
      const isReady = await alertsPage.isPageReady();
      if (!isReady) {
        throw new Error('AlertsPage failed to initialize properly');
      }
      
      console.log('AlertsPage initialized successfully');
      
      // Provide the page object to tests
      await use(alertsPage);
      
    } catch (error) {
      console.error('Error in AlertsPage fixture:', error);
      
      // Take screenshot on failure for debugging
      try {
        await page.screenshot({
          path: `test-results/fixture-error-${Date.now()}.png`,
          fullPage: true
        });
      } catch (screenshotError) {
        console.error('Failed to take screenshot:', screenshotError);
      }
      
      throw error;
    } finally {
      // Cleanup resources
      console.log('Cleaning up AlertsPage fixture...');
      try {
        // Remove all event listeners
        page.removeAllListeners('dialog');
        page.removeAllListeners('pageerror');
        page.removeAllListeners('console');
        
        // Optional: Clear any remaining timeouts (can be removed if not needed)
        await page.evaluate(() => {
          try {
            // Clear a reasonable range of timeout IDs
            for (let i = 1; i <= 100; i++) {
              clearTimeout(i);
              clearInterval(i);
            }
          } catch (e) {
            // Ignore cleanup errors
          }
        });
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError);
      }
    }
  },
});

export { expect } from '@playwright/test';