import { test, expect } from '../fixtures/browserWindows.fixture';

test.describe('Browser Windows', () => {
  test('should open new tab with sample page content', async ({ 
    browserWindowsPage, 
    context, 
    testData 
  }) => {
    const initialPagesCount = context.pages().length;

    const pagePromise = context.waitForEvent('page');
    await browserWindowsPage.clickNewTab();
    const newPage = await pagePromise;

    await expect.poll(() => context.pages().length).toBe(initialPagesCount + 1);
    await expect(newPage.locator('body')).toContainText(
      testData.expectedSampleText, 
      { timeout: 10000 }
    );
    expect(newPage.url()).toBe(browserWindowsPage.getSamplePageUrl());

    await newPage.close();
  });

  test('should open new window with sample page content', async ({ 
    browserWindowsPage, 
    context, 
    testData 
  }) => {
    const initialPagesCount = context.pages().length;

    const pagePromise = context.waitForEvent('page');
    await browserWindowsPage.clickNewWindow();
    const newWindow = await pagePromise;

    await expect.poll(() => context.pages().length).toBe(initialPagesCount + 1);
    await expect(newWindow.locator('body')).toContainText(
      testData.expectedSampleText, 
      { timeout: 10000 }
    );
    expect(newWindow.url()).toBe(browserWindowsPage.getSamplePageUrl());

    await newWindow.close();
  });

  test('should handle multiple window opening', async ({ 
    browserWindowsPage, 
    context, 
    testData 
  }) => {
    const initialPages = context.pages().length;
    const windowCount = 2;

    // Track pages that we open
    const openedPages: any[] = [];
    
    // Open windows one by one and track them
    for (let i = 0; i < windowCount; i++) {
      const pagePromise = context.waitForEvent('page', { timeout: 15000 });
      await browserWindowsPage.clickNewTab();
      const newPage = await pagePromise;
      openedPages.push(newPage);
      
      // Wait for page to load completely
      await newPage.waitForLoadState('domcontentloaded', { timeout: 10000 });
      await expect(newPage.locator('body')).toContainText(
        testData.expectedSampleText, 
        { timeout: 8000 }
      );
    }

    // Verify we have the expected number of pages
    expect(context.pages().length).toBe(initialPages + windowCount);

    // Close pages one by one and wait for each to actually close
    for (let i = 0; i < openedPages.length; i++) {
      const page = openedPages[i];
      if (!page.isClosed()) {
        const closePromise = page.waitForEvent('close');
        await page.close();
        await closePromise;
        
        // Verify this specific page is closed
        expect(page.isClosed()).toBe(true);
      }
    }

    // Final verification with polling
    await expect.poll(() => {
      const currentPages = context.pages().length;
      console.log(`Current pages: ${currentPages}, Expected: ${initialPages}`);
      return currentPages;
    }, { 
      timeout: 15000,
      intervals: [100, 250, 500, 1000] 
    }).toBe(initialPages);
  });

  test('should handle window closing gracefully', async ({ 
    browserWindowsPage, 
    context 
  }) => {
    const initialPagesCount = context.pages().length;

    const pagePromise = context.waitForEvent('page');
    await browserWindowsPage.clickNewTab();
    const newPage = await pagePromise;

    await expect.poll(() => context.pages().length).toBe(initialPagesCount + 1);

    const closePromise = newPage.waitForEvent('close');
    await newPage.close();
    await closePromise;

    expect(newPage.isClosed()).toBe(true);
    await expect.poll(() => context.pages().length).toBe(initialPagesCount);
  });

  test('should maintain original page functionality after opening new window', async ({ 
    browserWindowsPage, 
    testData 
  }) => {
    const originalPage = browserWindowsPage.page;

    const pagePromise = originalPage.context().waitForEvent('page');
    await browserWindowsPage.clickNewTab();
    const newPage = await pagePromise;

    await expect(originalPage).toHaveTitle(testData.expectedTitle);
    await expect(browserWindowsPage.newTabButton).toBeVisible();

    await newPage.close();
  });
});