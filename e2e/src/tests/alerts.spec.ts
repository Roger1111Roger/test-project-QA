import { test, expect } from '../fixtures/alerts.fixture';

test.describe.serial('Alerts', () => {
  test.beforeEach(async ({ alertsPage }) => {
    await alertsPage.resetPage();
    alertsPage.page.removeAllListeners('dialog');
  });

  test('should handle simple alert dialog', async ({ alertsPage }) => {
    const dialogPromise = alertsPage.page.waitForEvent('dialog', { timeout: 5000 });
    alertsPage.page.on('dialog', async dialog => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toBe('You clicked a button');
      await dialog.accept();
    });

    await alertsPage.clickAlertButton();
    await dialogPromise;
    expect(await alertsPage.isButtonVisible(alertsPage.page.locator('#alertButton'))).toBe(true);
  });

  test('should handle timer alert dialog', async ({ alertsPage }) => {
    const dialogPromise = alertsPage.page.waitForEvent('dialog', { timeout: 6000 });
    alertsPage.page.on('dialog', async dialog => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toBe('This alert appeared after 5 seconds');
      await dialog.accept();
    });

    await alertsPage.clickTimerAlertButton();
    await dialogPromise;
  });

  test('should handle confirm dialog - accept', async ({ alertsPage }) => {
    const dialogPromise = alertsPage.page.waitForEvent('dialog', { timeout: 5000 });
    alertsPage.page.on('dialog', async dialog => {
      expect(dialog.type()).toBe('confirm');
      expect(dialog.message()).toBe('Do you confirm action?');
      await dialog.accept();
    });

    await alertsPage.clickConfirmButton();
    await dialogPromise;
    const result = await alertsPage.getConfirmResult();
    expect(result).toBe('You selected Ok');
  });

  test('should handle confirm dialog - dismiss', async ({ alertsPage }) => {
    const dialogPromise = alertsPage.page.waitForEvent('dialog', { timeout: 5000 });
    alertsPage.page.on('dialog', async dialog => {
      expect(dialog.type()).toBe('confirm');
      expect(dialog.message()).toBe('Do you confirm action?');
      await dialog.dismiss();
    });

    await alertsPage.clickConfirmButton();
    await dialogPromise;
    const result = await alertsPage.getConfirmResult();
    expect(result).toBe('You selected Cancel');
  });

  test('should handle prompt dialog - with input', async ({ alertsPage }) => {
    const inputText = 'Test User';
    const dialogPromise = alertsPage.page.waitForEvent('dialog', { timeout: 5000 });
    alertsPage.page.on('dialog', async dialog => {
      expect(dialog.type()).toBe('prompt');
      expect(dialog.message()).toBe('Please enter your name');
      await dialog.accept(inputText);
    });

    await alertsPage.clickPromptButton();
    await dialogPromise;
    const result = await alertsPage.getPromptResult();
    expect(result).toBe(`You entered ${inputText}`);
  });

  test('should handle prompt dialog - dismiss', async ({ alertsPage }) => {
    const dialogPromise = alertsPage.page.waitForEvent('dialog', { timeout: 5000 });
    alertsPage.page.on('dialog', async dialog => {
      expect(dialog.type()).toBe('prompt');
      expect(dialog.message()).toBe('Please enter your name');
      await dialog.dismiss();
    });

    await alertsPage.clickPromptButton();
    await dialogPromise;
    const hasResult = await alertsPage.hasPromptResult();
    expect(hasResult).toBe(false);
  });

  test('should handle multiple alert types in sequence', async ({ alertsPage }) => {
    const dialogTypes: string[] = [];
    const dialogPromises = [
      alertsPage.page.waitForEvent('dialog', { timeout: 5000 }),
      alertsPage.page.waitForEvent('dialog', { timeout: 5000 }),
    ];

    alertsPage.page.on('dialog', async dialog => {
      dialogTypes.push(dialog.type());
      if (dialog.type() === 'alert') {
        expect(dialog.message()).toBe('You clicked a button');
      } else if (dialog.type() === 'confirm') {
        expect(dialog.message()).toBe('Do you confirm action?');
      } else {
        throw new Error(`Unexpected dialog type: ${dialog.type()}`);
      }
      await dialog.accept();
    });

    await alertsPage.clickAlertButton();
    await dialogPromises[0];
    await alertsPage.clickConfirmButton();
    await dialogPromises[1];

    const confirmResult = await alertsPage.getConfirmResult();
    expect(confirmResult).toBe('You selected Ok');
    expect(dialogTypes).toEqual(['alert', 'confirm']);
  });

 test('should handle rapid successive dialogs', async ({ alertsPage }) => {
  let dialogCount = 0;
  const dialogTypes: string[] = [];
  const dialogPromises = [
    alertsPage.page.waitForEvent('dialog', { timeout: 10000 }), // Increased timeout
    alertsPage.page.waitForEvent('dialog', { timeout: 10000 }),
    alertsPage.page.waitForEvent('dialog', { timeout: 10000 }),
  ];

  alertsPage.page.on('dialog', async dialog => {
    console.log(`Dialog triggered: ${dialog.type()}`); // Log dialog type
    expect(['alert', 'confirm', 'prompt']).toContain(dialog.type());
    dialogTypes.push(dialog.type());
    await dialog.accept();
    dialogCount++;
  });

  // Trigger dialogs sequentially instead of concurrently
  await alertsPage.clickAlertButton();
  await dialogPromises[0]; // Wait for alert dialog
  console.log('Alert dialog processed');

  await alertsPage.clickConfirmButton();
  await dialogPromises[1]; // Wait for confirm dialog
  console.log('Confirm dialog processed');

  await alertsPage.clickPromptButton();
  await dialogPromises[2]; // Wait for prompt dialog
  console.log('Prompt dialog processed');

  expect(dialogCount).toBe(3); // Expect all three dialogs
  expect(dialogTypes).toContain('alert');
  expect(dialogTypes).toContain('confirm');
  expect(dialogTypes).toContain('prompt');
  expect(await alertsPage.isButtonVisible(alertsPage.page.locator('#alertButton'))).toBe(true);
});

  test('should maintain page functionality after handling alerts', async ({ alertsPage }) => {
    const dialogPromise = alertsPage.page.waitForEvent('dialog', { timeout: 5000 });
    alertsPage.page.on('dialog', async dialog => {
      await dialog.accept();
    });

    await alertsPage.clickAlertButton();
    await dialogPromise;

    const pageTitle = await alertsPage.page.title();
    expect(pageTitle).toBe('DEMOQA');
    expect(await alertsPage.isButtonVisible(alertsPage.page.locator('#alertButton'))).toBe(true);
    expect(await alertsPage.isButtonVisible(alertsPage.page.locator('#confirmButton'))).toBe(true);
  });
});