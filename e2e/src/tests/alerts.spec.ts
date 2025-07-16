/* eslint-disable @typescript-eslint/explicit-function-return-type */
import { Dialog } from "@playwright/test";

import { expect, test } from "../fixtures/alerts.fixture";

test.describe("Alerts", () => {
  test.beforeEach(async ({ alertsPage }) => {
    // Ensure page is ready before each test
    const isReady = await alertsPage.isPageReady();
    if (!isReady) {
      throw new Error("Page not ready for testing");
    }
  });

  // eslint-disable-next-line @typescript-eslint/require-await
  test.afterEach(async ({ alertsPage }) => {
    // Clean up dialog listeners after each test
    alertsPage.page.removeAllListeners("dialog");
  });

  test("should handle simple alert dialog", async ({ alertsPage }) => {
    let dialogHandled = false;

    // Set up dialog handler
    const dialogHandler = async (dialog: Dialog) => {
      console.log(`Dialog appeared: ${dialog.type()}, message: ${dialog.message()}`);
      expect(dialog.type()).toBe("alert");
      expect(dialog.message()).toBe("You clicked a button");
      await dialog.accept();
      dialogHandled = true;
    };

    alertsPage.page.on("dialog", dialogHandler);

    // Click button and verify dialog was handled
    await alertsPage.clickAlertButton();

    // Wait for dialog to be processed
    await expect
      .poll(() => dialogHandled, {
        message: "Dialog should be handled",
        timeout: 5000,
      })
      .toBe(true);

    // Verify button is still visible after dialog
    expect(await alertsPage.isButtonVisible(alertsPage.alertButton)).toBe(true);
  });

  test("should handle timer alert dialog", async ({ alertsPage }) => {
    let dialogHandled = false;

    const dialogHandler = async (dialog: Dialog) => {
      console.log(`Timer dialog appeared: ${dialog.type()}, message: ${dialog.message()}`);
      expect(dialog.type()).toBe("alert");
      expect(dialog.message()).toBe("This alert appeared after 5 seconds");
      await dialog.accept();
      dialogHandled = true;
    };

    alertsPage.page.on("dialog", dialogHandler);

    await alertsPage.clickTimerAlertButton();

    // Wait for timer alert with appropriate timeout
    await expect
      .poll(() => dialogHandled, {
        message: "Timer dialog should appear and be handled",
        timeout: 7000,
      })
      .toBe(true);
  });

  test("should handle confirm dialog - accept", async ({ alertsPage }) => {
    let dialogHandled = false;

    const dialogHandler = async (dialog: Dialog) => {
      console.log(`Confirm dialog appeared: ${dialog.type()}, message: ${dialog.message()}`);
      expect(dialog.type()).toBe("confirm");
      expect(dialog.message()).toBe("Do you confirm action?");
      await dialog.accept();
      dialogHandled = true;
    };

    alertsPage.page.on("dialog", dialogHandler);

    await alertsPage.clickConfirmButton();

    // Wait for dialog to be handled
    await expect
      .poll(() => dialogHandled, {
        message: "Confirm dialog should be handled",
        timeout: 5000,
      })
      .toBe(true);

    // Verify result using Playwright's built-in retry
    await expect(async () => {
      const result = await alertsPage.getConfirmResult();
      return result;
    }).toPass({
      timeout: 10000,
    });

    const result = await alertsPage.getConfirmResult();
    expect(result).toBe("You selected Ok");
  });

  test("should handle confirm dialog - dismiss", async ({ alertsPage }) => {
    let dialogHandled = false;

    const dialogHandler = async (dialog: Dialog) => {
      console.log(`Confirm dialog appeared: ${dialog.type()}, message: ${dialog.message()}`);
      expect(dialog.type()).toBe("confirm");
      expect(dialog.message()).toBe("Do you confirm action?");
      await dialog.dismiss();
      dialogHandled = true;
    };

    alertsPage.page.on("dialog", dialogHandler);

    await alertsPage.clickConfirmButton();

    await expect
      .poll(() => dialogHandled, {
        message: "Confirm dialog should be handled",
        timeout: 5000,
      })
      .toBe(true);

    // Verify result using Playwright's built-in retry
    await expect(async () => {
      const result = await alertsPage.getConfirmResult();
      return result;
    }).toPass({
      timeout: 10000,
    });

    const result = await alertsPage.getConfirmResult();
    expect(result).toBe("You selected Cancel");
  });

  test("should handle prompt dialog - with input", async ({ alertsPage }) => {
    const inputText = "Test User";
    let dialogHandled = false;

    const dialogHandler = async (dialog: Dialog) => {
      console.log(`Prompt dialog appeared: ${dialog.type()}, message: ${dialog.message()}`);
      expect(dialog.type()).toBe("prompt");
      expect(dialog.message()).toBe("Please enter your name");
      await dialog.accept(inputText);
      dialogHandled = true;
    };

    alertsPage.page.on("dialog", dialogHandler);

    await alertsPage.clickPromptButton();

    await expect
      .poll(() => dialogHandled, {
        message: "Prompt dialog should be handled",
        timeout: 5000,
      })
      .toBe(true);

    // Verify result using Playwright's built-in retry
    await expect(async () => {
      const result = await alertsPage.getPromptResult();
      return result;
    }).toPass({
      timeout: 10000,
    });

    const result = await alertsPage.getPromptResult();
    expect(result).toBe(`You entered ${inputText}`);
  });

  test("should handle prompt dialog - dismiss", async ({ alertsPage }) => {
    let dialogHandled = false;

    const dialogHandler = async (dialog: Dialog) => {
      console.log(`Prompt dialog appeared: ${dialog.type()}, message: ${dialog.message()}`);
      expect(dialog.type()).toBe("prompt");
      expect(dialog.message()).toBe("Please enter your name");
      await dialog.dismiss();
      dialogHandled = true;
    };

    alertsPage.page.on("dialog", dialogHandler);

    await alertsPage.clickPromptButton();

    await expect
      .poll(() => dialogHandled, {
        message: "Prompt dialog should be handled",
        timeout: 5000,
      })
      .toBe(true);

    // Verify no result appears after dismissing
    const hasResult = await alertsPage.hasPromptResult();
    expect(hasResult).toBe(false);
  });

  test("should handle multiple alert types in sequence", async ({ alertsPage }) => {
    const dialogTypes: string[] = [];

    // Test 1: Alert dialog
    let alertHandled = false;
    const alertHandler = async (dialog: Dialog) => {
      dialogTypes.push(dialog.type());
      expect(dialog.message()).toBe("You clicked a button");
      await dialog.accept();
      alertHandled = true;
    };

    alertsPage.page.on("dialog", alertHandler);

    await alertsPage.clickAlertButton();
    await expect
      .poll(() => alertHandled, {
        message: "Alert dialog should be handled",
        timeout: 5000,
      })
      .toBe(true);

    // Clean up and prepare for next dialog
    alertsPage.page.removeAllListeners("dialog");

    // Test 2: Confirm dialog
    let confirmHandled = false;
    const confirmHandler = async (dialog: Dialog) => {
      dialogTypes.push(dialog.type());
      expect(dialog.message()).toBe("Do you confirm action?");
      await dialog.accept();
      confirmHandled = true;
    };

    alertsPage.page.on("dialog", confirmHandler);

    await alertsPage.clickConfirmButton();
    await expect
      .poll(() => confirmHandled, {
        message: "Confirm dialog should be handled",
        timeout: 5000,
      })
      .toBe(true);

    // Verify confirm result
    await expect(async () => {
      const result = await alertsPage.getConfirmResult();
      return result;
    }).toPass({
      timeout: 10000,
    });

    const confirmResult = await alertsPage.getConfirmResult();
    expect(confirmResult).toBe("You selected Ok");
    expect(dialogTypes).toEqual(["alert", "confirm"]);
  });

  test("should maintain page functionality after handling alerts", async ({ alertsPage }) => {
    let dialogHandled = false;

    const dialogHandler = async (dialog: Dialog) => {
      await dialog.accept();
      dialogHandled = true;
    };

    alertsPage.page.on("dialog", dialogHandler);

    await alertsPage.clickAlertButton();
    await expect
      .poll(() => dialogHandled, {
        message: "Dialog should be handled",
        timeout: 5000,
      })
      .toBe(true);

    // Verify page is still functional
    const pageTitle = await alertsPage.page.title();
    expect(pageTitle).toBe("DEMOQA");

    // Verify all buttons are still visible and functional
    const buttonsVisible = await Promise.all([
      alertsPage.isButtonVisible(alertsPage.alertButton),
      alertsPage.isButtonVisible(alertsPage.confirmButton),
      alertsPage.isButtonVisible(alertsPage.promptButton),
      alertsPage.isButtonVisible(alertsPage.timerAlertButton),
    ]);

    expect(buttonsVisible).toEqual([true, true, true, true]);
  });
});
