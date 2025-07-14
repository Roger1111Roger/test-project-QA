import { test, expect } from '../fixtures/browserWindows.fixture';

test.describe('Browser Windows', () => {
  test('should open new tab with sample page content', async ({ browserWindowsPage, context }) => {
    const initialPagesCount = context.pages().length;
    
    const [newPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 20000 }),
      browserWindowsPage.clickNewTab()
    ]);
    
    expect(context.pages().length).toBe(initialPagesCount + 1);
    
    await newPage.waitForLoadState('domcontentloaded');
    const content = await newPage.textContent('body');
    expect(content).toContain('This is a sample page');
    expect(newPage.url()).toBe(`${browserWindowsPage.baseUrl}/sample`);
    
    await newPage.close();
  });

  test('should open new window with sample page content', async ({ browserWindowsPage, context }) => {
    const initialPagesCount = context.pages().length;
    
    const [newPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 20000 }),
      browserWindowsPage.clickNewTab()
    ]);
    
    expect(context.pages().length).toBe(initialPagesCount + 1);
    
    await newPage.waitForLoadState('domcontentloaded');
    const content = await newPage.textContent('body');
    expect(content).toContain('This is a sample page');
    expect(newPage.url()).toBe(`${browserWindowsPage.baseUrl}/sample`);
    
    await newPage.close();
  });

  test('should open new window with message content', async ({ browserWindowsPage, context }) => {
    const initialPagesCount = context.pages().length;
    
    const [newPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 20000 }),
      browserWindowsPage.clickNewWindowMessage()
    ]);
    
    expect(context.pages().length).toBe(initialPagesCount + 1);
    
    await newPage.waitForLoadState('domcontentloaded');
    const content = await newPage.textContent('body');
    expect(content).toContain('Knowledge increases by sharing but not by saving');
    expect(newPage.url()).toBe('about:blank');
    
    await newPage.close();
  });

  test('should handle multiple windows simultaneously', async ({ browserWindowsPage, context }) => {
    const initialPagesCount = context.pages().length;
    
    const [newPage1] = await Promise.all([
      context.waitForEvent('page', { timeout: 20000 }),
      browserWindowsPage.clickNewTab()
    ]);
    
    const [newPage2] = await Promise.all([
      context.waitForEvent('page', { timeout: 20000 }),
      browserWindowsPage.clickNewWindow()
    ]);
    
    const [newPage3] = await Promise.all([
      context.waitForEvent('page', { timeout: 20000 }),
      browserWindowsPage.clickNewWindowMessage()
    ]);
    
    expect(context.pages().length).toBe(initialPagesCount + 3);
    
    await Promise.all([
      newPage1.waitForLoadState('domcontentloaded'),
      newPage2.waitForLoadState('domcontentloaded'),
      newPage3.waitForLoadState('domcontentloaded')
    ]);
    
    const [content1, content2, content3] = await Promise.all([
      newPage1.textContent('body'),
      newPage2.textContent('body'),
      newPage3.textContent('body')
    ]);
    
    expect(content1).toContain('This is a sample page');
    expect(content2).toContain('This is a sample page');
    expect(content3).toContain('Knowledge increases by sharing but not by saving');
    
    expect(newPage1.url()).toBe(`${browserWindowsPage.baseUrl}/sample`);
    expect(newPage2.url()).toBe(`${browserWindowsPage.baseUrl}/sample`);
    expect(newPage3.url()).toBe('about:blank');
    
    await Promise.all([
      newPage1.close(),
      newPage2.close(),
      newPage3.close()
    ]);
  });

  test('should maintain original page functionality after opening new windows', async ({ browserWindowsPage, context }) => {
    const originalPage = browserWindowsPage.page;
    
    const [newPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 20000 }),
      browserWindowsPage.clickNewTab()
    ]);
    
    const originalPageTitle = await originalPage.title();
    expect(originalPageTitle).toBe('DEMOQA');
    
    const isNewTabButtonVisible = await browserWindowsPage.isButtonVisible(browserWindowsPage.newTabButton);
    expect(isNewTabButtonVisible).toBe(true);
    
    await newPage.close();
  });

  test('should verify window types and properties', async ({ browserWindowsPage, context }) => {
    // Test new tab - should open in same window context
    const [newTab] = await Promise.all([
      context.waitForEvent('page', { timeout: 20000 }),
      browserWindowsPage.clickNewTab()
    ]);
    
    // Test new window - should open in new window context
    const [newWindow] = await Promise.all([
      context.waitForEvent('page', { timeout: 20000 }),
      browserWindowsPage.clickNewWindow()
    ]);
    
    // Both should be accessible through the same context
    expect(context.pages()).toContain(newTab);
    expect(context.pages()).toContain(newWindow);
    
    await newTab.close();
    await newWindow.close();
  });
});