// pages/WebTablesPage.ts
import { expect, Locator, Page } from "@playwright/test";

export class WebTablesPage {
  public readonly addNewRecordButton: Locator;
  public readonly ageInput: Locator;
  public readonly closeButton: Locator;
  public readonly departmentInput: Locator;
  public readonly emailInput: Locator;

  // Form fields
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
    this.addNewRecordButton = page.locator("#addNewRecordButton");
    this.searchBox = page.locator("#searchBox");
    this.tableBody = page.locator(".rt-tbody");
    this.modal = page.locator(".modal-content");

    // Form locators
    this.firstNameInput = page.locator("#firstName");
    this.lastNameInput = page.locator("#lastName");
    this.emailInput = page.locator("#userEmail");
    this.ageInput = page.locator("#age");
    this.salaryInput = page.locator("#salary");
    this.departmentInput = page.locator("#department");
    this.submitButton = page.locator("#submit");
    this.closeButton = page.locator(".close");
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public async deleteRecord(email: string) {
    const row = this.page.locator(".rt-tbody .rt-tr-group").filter({ hasText: email });
    await expect(row).toBeVisible({ timeout: 20000 });
    // eslint-disable-next-line prettier/prettier
    await row.locator("[title=\"Delete\"]").click();
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public async editRecord(email: string) {
    const row = this.page.locator(".rt-tbody .rt-tr-group").filter({ hasText: email });
    await expect(row).toBeVisible({ timeout: 20000 });
    // eslint-disable-next-line prettier/prettier
    await row.locator("[title=\"Edit\"]").click();
    await expect(this.firstNameInput).toBeVisible({ timeout: 15000 });
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public async fillUserForm(userData: {
    age: string;
    department: string;
    email: string;
    firstName: string;
    lastName: string;
    salary: string;
  }) {
    await this.firstNameInput.fill(userData.firstName);
    await this.lastNameInput.fill(userData.lastName);
    await this.emailInput.fill(userData.email);
    await this.ageInput.fill(userData.age);
    await this.salaryInput.fill(userData.salary);
    await this.departmentInput.fill(userData.department);
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public async getFormValues() {
    return {
      age: await this.ageInput.inputValue(),
      department: await this.departmentInput.inputValue(),
      email: await this.emailInput.inputValue(),
      firstName: await this.firstNameInput.inputValue(),
      lastName: await this.lastNameInput.inputValue(),
      salary: await this.salaryInput.inputValue(),
    };
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public async navigateToWebTables() {
    const baseURL = process.env.DEMOQA ?? "https://demoqa.com";
    await this.page.goto(`${baseURL}/webtables`);
    await expect(this.addNewRecordButton).toBeVisible({ timeout: 15000 });
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public async openAddRecordModal() {
    await this.addNewRecordButton.click();
    await expect(this.firstNameInput).toBeVisible({ timeout: 15000 });
  }

  public async searchRecord(searchTerm: string): Promise<void> {
    await this.searchBox.fill(searchTerm);

    // Wait for the filtered result to appear (example locator)
    const resultRow = this.page.locator(`text=${searchTerm}`);
    await resultRow.first().waitFor({ state: "visible", timeout: 3000 });
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public async submitForm() {
    // Check if submit button is enabled
    const isDisabled = await this.submitButton.isDisabled();
    if (isDisabled) {
      throw new Error("Submit button is disabled. Please check form validation.");
    }

    await this.submitButton.click();
    // Wait for modal to close
    await expect(this.firstNameInput).toBeHidden({ timeout: 20000 });
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public async takeScreenshot(name: string) {
    await this.page.screenshot({
      fullPage: true,
      path: `screenshots/${name}.png`,
    });
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public async verifyRecordDoesNotExist(email: string) {
    await expect(this.tableBody).not.toContainText(email, { timeout: 10000 });
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  public async verifyRecordExists(email: string) {
    await expect(this.tableBody).toContainText(email, { timeout: 20000 });
  }
}
