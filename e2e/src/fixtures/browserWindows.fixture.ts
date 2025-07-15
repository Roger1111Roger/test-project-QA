import { test as base, expect } from '@playwright/test';
import { BrowserWindowsPage } from '../pages/BrowserWindowsPage';

type BrowserWindowsFixture = {
  browserWindowsPage: BrowserWindowsPage;
  testData: {
    expectedSampleText: string;
    expectedTitle: string;
  };
};

export const test = base.extend<BrowserWindowsFixture>({
  testData: async ({}, use) => {
    await use({
      expectedSampleText: 'This is a sample page',
      expectedTitle: 'DEMOQA',
    });
  },

  browserWindowsPage: async ({ page, context }, use) => {
    // Increase timeouts for problematic site
    page.setDefaultTimeout(45000);
    page.setDefaultNavigationTimeout(60000);

    // More aggressive request blocking based on network trace analysis
    await context.route('**/*', route => {
      const url = route.request().url();
      const resourceType = route.request().resourceType();
      
      // Specific patterns from your network trace
      const blockedPatterns = [
        'adsbygoogle',
        'gpt.js',
        'api.js?onload=onloadCallback',
        'gtm.js?id=GTM-MX8DD4S',
        'adplus.js',
        'client=ca-pub-',
        'googlesyndication',
        'googletagmanager',
        'googletagservices',
        'google-analytics',
        'cdn.ad.plus',
        'recaptcha',
        'securepubads',
        'googletag',
        'adsystem',
        'doubleclick',
        'pagead2.googlesyndication',
        // General ad/tracking patterns
        'ads',
        'analytics',
        'tracking',
        'beacon',
        'pixel'
      ];

      // Check for blocked patterns
      if (blockedPatterns.some(pattern => url.includes(pattern))) {
        console.log(`Blocking: ${url}`);
        return route.abort();
      }

      // Block all third-party scripts except essential ones
      if (resourceType === 'script' && !url.includes('demoqa.com') && !url.includes('bootstrap')) {
        console.log(`Blocking third-party script: ${url}`);
        return route.abort();
      }

      // Allow essential resources but block ad-related images
      if (resourceType === 'image') {
        // Allow legitimate images but block ad-related ones
        if (url.includes('ads') || url.includes('tracking') || url.includes('pixel') || url.includes('beacon')) {
          return route.abort();
        }
        // Allow images from demoqa.com and common CDNs
        if (url.includes('demoqa.com') || url.includes('bootstrap') || url.includes('jquery')) {
          return route.continue();
        }
      }

      return route.continue();
    });

    // Set up error handling for page crashes
    page.on('crash', () => {
      console.error('Page crashed during test execution');
    });

    page.on('pageerror', (error) => {
      console.warn('Page error:', error.message);
    });

    // Block console errors that might indicate problems
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.warn('Console error:', msg.text());
      }
    });

    const browserWindowsPage = new BrowserWindowsPage(page);
    
    try {
      await browserWindowsPage.navigate();
    } catch (error) {
      console.error('Navigation failed in fixture:', error);
      throw error;
    }

    await use(browserWindowsPage);

    // Enhanced cleanup with better error handling
    const pages = context.pages();
    console.log(`Cleanup: Found ${pages.length} pages`);
    
    // Close pages in parallel for faster cleanup
    const closePromises = pages
      .filter(p => p !== page && !p.isClosed())
      .map(async (p) => {
        try {
          console.log(`Closing page: ${p.url()}`);
          await Promise.race([
            p.close(),
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Close timeout')), 5000)
            )
          ]);
          console.log(`Successfully closed page: ${p.url()}`);
        } catch (error) {
          console.warn(`Failed to close page: ${error}`);
          // Force close if regular close fails
          try {
            await p.close({ runBeforeUnload: false });
          } catch (forceError) {
            console.warn('Force close also failed:', forceError);
          }
        }
      });
    
    await Promise.allSettled(closePromises);
    
    // Brief wait for cleanup to complete
    await page.waitForTimeout(200);
    
    const remainingPages = context.pages().filter(p => !p.isClosed());
    console.log(`After cleanup: ${remainingPages.length} pages remaining`);
  },
});

export { expect };