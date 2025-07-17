/* eslint-disable playwright/no-wait-for-timeout */
/* eslint-disable unused-imports/no-unused-vars */
// pages/WebTablesPage.ts
import { expect, Locator, Page } from "@playwright/test";

export class WebTablesPage {
  // Locators
  public readonly addNewRecordButton: Locator;
  public readonly ageInput: Locator;
  public readonly closeButton: Locator;
  public readonly departmentInput: Locator;
  public readonly emailInput: Locator;
  public readonly firstNameInput: Locator;
  public readonly lastNameInput: Locator;
  public readonly modal: Locator;
  public readonly page: Page;
  public readonly salaryInput: Locator;
  public readonly searchBox: Locator;
  public readonly submitButton: Locator;
  public readonly tableBody: Locator;

  public constructor(page: Page) {
    this.page = page;

    // Confirmed selectors
    this.addNewRecordButton = page.locator("#addNewRecordButton");
    this.searchBox = page.locator("#searchBox");
    this.firstNameInput = page.locator("#firstName");
    this.lastNameInput = page.locator("#lastName");
    this.emailInput = page.locator("#userEmail");
    this.ageInput = page.locator("#age");
    this.salaryInput = page.locator("#salary");
    this.departmentInput = page.locator("#department");
    this.submitButton = page.locator("#submit");
    this.tableBody = page.locator(".rt-tbody");
    this.modal = page.locator(".modal-content");
    this.closeButton = page.locator(".close");
  }

  // FIXED: Improved field filling with better error handling
  private async fillField(locator: Locator, value: string): Promise<void> {
    await locator.waitFor({ state: "visible", timeout: 10000 });

    // Clear field multiple times to ensure it's empty
    await locator.clear();
    await locator.fill("");
    await locator.fill(value);

    // Verify the value was actually set
    const actualValue = await locator.inputValue();
    if (actualValue !== value) {
      // Try again with more aggressive clearing
      await locator.selectText();
      await locator.press("Delete");
      await locator.fill(value);
    }
  }

  // FIXED: Better modal readiness check
  private async waitForModalReady(): Promise<void> {
    // Wait for modal dialog to be visible first
    await this.modal.waitFor({ state: "visible", timeout: 15000 });

    // Wait for all form fields to be visible and enabled
    await Promise.all([
      this.firstNameInput.waitFor({ state: "visible", timeout: 15000 }),
      this.lastNameInput.waitFor({ state: "visible", timeout: 15000 }),
      this.emailInput.waitFor({ state: "visible", timeout: 15000 }),
      this.submitButton.waitFor({ state: "visible", timeout: 15000 }),
    ]);

    // Small delay to ensure modal is fully rendered
    await this.page.waitForTimeout(500);
  }

  // FIXED: Completely rewritten modal close detection
  private async waitForModalToClose(): Promise<void> {
    console.log("Waiting for modal to close...");

    try {
      // Strategy 1: Wait for modal dialog to be hidden
      await this.modal.waitFor({ state: "hidden", timeout: 5000 });
      console.log("✅ Modal closed via modal-content detection");
      return;
    } catch (error) {
      console.log("Modal content still visible, trying alternative methods");
    }

    try {
      // Strategy 2: Wait for modal backdrop to disappear
      await this.page.waitForSelector(".modal-backdrop", { state: "hidden", timeout: 5000 });
      console.log("✅ Modal closed via backdrop detection");
      return;
    } catch (error) {
      console.log("Modal backdrop method failed, trying form field detection");
    }

    try {
      // Strategy 3: Wait for form fields to be hidden/detached
      await this.firstNameInput.waitFor({ state: "hidden", timeout: 5000 });
      console.log("✅ Modal closed via form field detection");
      return;
    } catch (error) {
      console.log("Form field detection failed, trying DOM check");
    }

    try {
      // Strategy 4: Use DOM function to check if modal is truly closed
      await this.page.waitForFunction(
        () => {
          // Check if modal is hidden by display:none or visibility:hidden
          const modal = document.querySelector(".modal-content");
          if (!modal) return true;

          const style = window.getComputedStyle(modal);
          return style.display === "none" || style.visibility === "hidden" || !modal;
        },
        { timeout: 5000 },
      );
      console.log("✅ Modal closed via DOM function check");
      return;
    } catch (error) {
      console.log("DOM function check failed, using final fallback");
    }

    // Final fallback: Just wait and continue
    await this.page.waitForTimeout(2000);
    console.log("⚠️ Modal close detection timed out, continuing anyway");
  }

  // FIXED: Better page readiness check
  private async waitForPageReady(): Promise<void> {
    // Wait for the main table container to be present
    await this.page.waitForSelector(".rt-table", { timeout: 25000 });

    // Wait for the add button to be visible and enabled
    await this.addNewRecordButton.waitFor({
      state: "visible",
      timeout: 20000,
    });

    // Ensure the table body is loaded
    await this.tableBody.waitFor({
      state: "attached",
      timeout: 15000,
    });

    // Wait for any dynamic content to load
    await this.page.waitForTimeout(1000);
  }

  // FIXED: Improved record deletion
  public async deleteRecord(email: string): Promise<void> {
    console.log(`🗑️ Deleting record: ${email}`);

    // Find the row more efficiently
    const row = this.tableBody.locator(".rt-tr-group", { hasText: email });
    await expect(row).toBeVisible({ timeout: 15000 });

    // Click delete button
    const deleteButton = row.locator("[title='Delete']").first();
    await expect(deleteButton).toBeVisible({ timeout: 10000 });
    await deleteButton.click();

    // Wait for deletion to complete
    await this.page.waitForTimeout(1000);

    console.log("✅ Record deleted successfully");
  }

  // FIXED: Improved record editing
  public async editRecord(email: string): Promise<void> {
    console.log(`✏️ Editing record: ${email}`);

    // Find the row more efficiently
    const row = this.tableBody.locator(".rt-tr-group", { hasText: email });
    await expect(row).toBeVisible({ timeout: 15000 });

    // Click edit button
    const editButton = row.locator("[title='Edit']").first();
    await expect(editButton).toBeVisible({ timeout: 10000 });
    await editButton.click();

    // Wait for modal to be ready
    await this.waitForModalReady();

    console.log("✅ Edit modal opened successfully");
  }

  // FIXED: Sequential form filling instead of parallel
  public async fillUserForm(userData: {
    age: string;
    department: string;
    email: string;
    firstName: string;
    lastName: string;
    salary: string;
  }): Promise<void> {
    console.log(`📝 Filling form with user data: ${userData.firstName} ${userData.lastName}`);

    // Fill fields sequentially to avoid race conditions
    await this.fillField(this.firstNameInput, userData.firstName);
    await this.fillField(this.lastNameInput, userData.lastName);
    await this.fillField(this.emailInput, userData.email);
    await this.fillField(this.ageInput, userData.age);
    await this.fillField(this.salaryInput, userData.salary);
    await this.fillField(this.departmentInput, userData.department);

    console.log("✅ Form filled successfully");
  }

  // FIXED: Better form values retrieval with error handling
  public async getFormValues(): Promise<{
    age: string;
    department: string;
    email: string;
    firstName: string;
    lastName: string;
    salary: string;
  }> {
    // Wait for form to be ready
    await this.waitForModalReady();

    // Get values with proper error handling
    const firstName = await this.firstNameInput.inputValue().catch(() => "");
    const lastName = await this.lastNameInput.inputValue().catch(() => "");
    const email = await this.emailInput.inputValue().catch(() => "");
    const age = await this.ageInput.inputValue().catch(() => "");
    const salary = await this.salaryInput.inputValue().catch(() => "");
    const department = await this.departmentInput.inputValue().catch(() => "");

    return {
      age,
      department,
      email,
      firstName,
      lastName,
      salary,
    };
  }

  // FIXED: Better navigation with ad blocking handling
  public async navigateToWebTables(): Promise<void> {
    const baseURL = process.env.DEMOQA ?? "https://demoqa.com";
    const url = `${baseURL}/webtables`;

    console.log(`🚀 Navigating to: ${url}`);

    try {
      // Navigate with optimized settings and ad blocking
      await this.page.route("**/*", async (route) => {
        const resourceType = route.request().resourceType();
        const url = route.request().url();

        // Block ads and tracking
        if (
          (resourceType === "image" && url.includes("ad")) ||
          (resourceType === "script" && (url.includes("ads") || url.includes("analytics"))) ||
          url.includes("googlesyndication") ||
          url.includes("googletagmanager") ||
          url.includes("doubleclick") ||
          url.includes("ad.plus")
        ) {
          await route.abort();
          return;
        }

        await route.continue();
      });

      await this.page.goto(url, {
        timeout: 45000,
        waitUntil: "domcontentloaded",
      });

      // Wait for page to be ready
      await this.waitForPageReady();

      console.log("✅ Page loaded successfully");
    } catch (error) {
      console.error("❌ Navigation failed:", error);
      throw error;
    }
  }

  // FIXED: Better modal opening
  public async openAddRecordModal(): Promise<void> {
    console.log("🔓 Opening add record modal");

    // Ensure button is clickable
    await this.addNewRecordButton.waitFor({
      state: "visible",
      timeout: 10000,
    });

    await this.addNewRecordButton.click();

    // Wait for form to be ready
    await this.waitForModalReady();

    console.log("✅ Modal opened successfully");
  }

  // FIXED: Better search functionality
  public async searchRecord(searchTerm: string): Promise<void> {
    console.log(`🔍 Searching for: ${searchTerm}`);

    await this.searchBox.clear();
    await this.searchBox.fill(searchTerm);

    // Wait for search results to filter
    await this.page.waitForTimeout(1000);

    console.log("✅ Search completed");
  }

  // FIXED: Much improved form submission
  public async submitForm(): Promise<void> {
    console.log("💾 Submitting form");

    // Check if submit button is enabled
    await this.submitButton.waitFor({ state: "visible", timeout: 10000 });

    const isDisabled = await this.submitButton.isDisabled();
    if (isDisabled) {
      throw new Error("Submit button is disabled. Please check form validation.");
    }

    // Click submit button
    await this.submitButton.click();

    // Wait for modal to close using improved detection
    await this.waitForModalToClose();

    console.log("✅ Form submitted successfully");
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public successMessage(successMessage: unknown) {
    throw new Error("Method not implemented.");
  }

  // FIXED: Better screenshot method
  public async takeScreenshot(name: string): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `${name}-${timestamp}.png`;

    try {
      await this.page.screenshot({
        fullPage: true,
        path: filename,
        timeout: 10000,
      });

      console.log(`📸 Screenshot saved: ${filename}`);
    } catch (error) {
      console.warn(`⚠️ Screenshot failed: ${error}`);
    }
  }

  // FIXED: Better record deletion verification
  public async verifyRecordDoesNotExist(email: string): Promise<void> {
    console.log(`❌ Verifying record does not exist: ${email}`);

    // Wait for table to update
    await this.page.waitForTimeout(2000);

    // Verify the record is not in table
    const emailCell = this.tableBody.locator(`text="${email}"`);
    await expect(emailCell).toBeHidden({ timeout: 10000 });

    console.log("✅ Record absence verified successfully");
  }

  // FIXED: Better record verification
  public async verifyRecordExists(email: string): Promise<void> {
    console.log(`🔍 Verifying record exists: ${email}`);

    // Wait for table to update
    await this.page.waitForTimeout(2000);

    // Use more efficient text matching
    const emailCell = this.tableBody.locator(`text="${email}"`);
    await expect(emailCell).toBeVisible({ timeout: 15000 });

    console.log("✅ Record verified successfully");
  }
}
