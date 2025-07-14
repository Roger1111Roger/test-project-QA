// pages/WebTablesPage.ts
import { Page, Locator, expect } from '@playwright/test';

export class WebTablesPage {
  readonly page: Page;
  readonly addNewRecordButton: Locator;
  readonly searchBox: Locator;
  readonly tableBody: Locator;
  readonly modal: Locator;
  
  // Form fields
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly ageInput: Locator;
  readonly salaryInput: Locator;
  readonly departmentInput: Locator;
  readonly submitButton: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addNewRecordButton = page.locator('#addNewRecordButton');
    this.searchBox = page.locator('#searchBox');
    this.tableBody = page.locator('.rt-tbody');
    this.modal = page.locator('.modal-content');
    
    // Form locators
    this.firstNameInput = page.locator('#firstName');
    this.lastNameInput = page.locator('#lastName');
    this.emailInput = page.locator('#userEmail');
    this.ageInput = page.locator('#age');
    this.salaryInput = page.locator('#salary');
    this.departmentInput = page.locator('#department');
    this.submitButton = page.locator('#submit');
    this.closeButton = page.locator('.close');
  }

  async navigateToWebTables() {
    const baseURL = process.env.DEMOQA || 'https://demoqa.com';
    await this.page.goto(`${baseURL}/webtables`);
    await expect(this.addNewRecordButton).toBeVisible({ timeout: 15000 });
  }

  async openAddRecordModal() {
    await this.addNewRecordButton.click();
    await expect(this.firstNameInput).toBeVisible({ timeout: 15000 });
  }

  async fillUserForm(userData: {
    firstName: string;
    lastName: string;
    email: string;
    age: string;
    salary: string;
    department: string;
  }) {
    await this.firstNameInput.fill(userData.firstName);
    await this.lastNameInput.fill(userData.lastName);
    await this.emailInput.fill(userData.email);
    await this.ageInput.fill(userData.age);
    await this.salaryInput.fill(userData.salary);
    await this.departmentInput.fill(userData.department);
  }

  async submitForm() {
    // Check if submit button is enabled
    const isDisabled = await this.submitButton.isDisabled();
    if (isDisabled) {
      throw new Error('Submit button is disabled. Please check form validation.');
    }
    
    await this.submitButton.click();
    // Wait for modal to close
    await expect(this.firstNameInput).toBeHidden({ timeout: 20000 });
  }

  async verifyRecordExists(email: string) {
    await expect(this.tableBody).toContainText(email, { timeout: 20000 });
  }

  async verifyRecordDoesNotExist(email: string) {
    await expect(this.tableBody).not.toContainText(email, { timeout: 10000 });
  }

  async deleteRecord(email: string) {
    const row = this.page.locator('.rt-tbody .rt-tr-group').filter({ hasText: email });
    await expect(row).toBeVisible({ timeout: 20000 });
    await row.locator('[title="Delete"]').click();
  }

  async editRecord(email: string) {
    const row = this.page.locator('.rt-tbody .rt-tr-group').filter({ hasText: email });
    await expect(row).toBeVisible({ timeout: 20000 });
    await row.locator('[title="Edit"]').click();
    await expect(this.firstNameInput).toBeVisible({ timeout: 15000 });
  }

  async searchRecord(searchTerm: string) {
    await this.searchBox.fill(searchTerm);
    await this.page.waitForTimeout(500); // Wait for search to filter
  }

  async getFormValues() {
    return {
      firstName: await this.firstNameInput.inputValue(),
      lastName: await this.lastNameInput.inputValue(),
      email: await this.emailInput.inputValue(),
      age: await this.ageInput.inputValue(),
      salary: await this.salaryInput.inputValue(),
      department: await this.departmentInput.inputValue(),
    };
  }

  async takeScreenshot(name: string) {
    await this.page.screenshot({ 
      path: `screenshots/${name}.png`, 
      fullPage: true 
    });
  }
}