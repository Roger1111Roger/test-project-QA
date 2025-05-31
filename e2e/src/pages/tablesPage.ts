// This file sets up the helper functions for the web tables page interactions in Playwright tests.

import { expect, type Locator, type Page } from "@playwright/test";

// TablesPage class to handle registration page interactions
export class TablesPage {
  public readonly page: Page;

  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly emailInput: Locator;
  private readonly ageInput: Locator;
  private readonly salaryInput: Locator;
  private readonly departmentInput: Locator;
  private readonly addButton: Locator;
  private readonly submitButton: Locator;

  constructor(page: Page) {
    // Initialize the page and locators for the web tables form elements
    this.page = page;
    this.firstNameInput = this.page.getByPlaceholder("First Name");
    this.lastNameInput = this.page.getByPlaceholder("Last Name");
    this.emailInput = this.page.getByPlaceholder("name@example.com");
    this.ageInput = this.page.getByPlaceholder("Age");
    this.salaryInput = this.page.getByPlaceholder("Salary");
    this.departmentInput = this.page.getByPlaceholder("Department");
    this.addButton = this.page.getByRole("button", { name: "Add" });
    this.submitButton = this.page.getByRole("button", { name: "Submit" });
  }

  async goto(url: string | undefined = "https://demoqa.com/") {
    // Navigate to the web tables page
    await this.page.goto(url);
    await this.page.getByText("Elements").click();
    await this.page.getByText("Web Tables").click();
    await expect(
      this.page.getByRole("heading", { name: "Web Tables" })
    ).toBeVisible();
  }

  async add(data: {
    firstName: string;
    lastName: string;
    email: string;
    age: number;
    salary: number;
    department: string;
  }) {
    // Click the "Add" button to open the form for adding a new entry
    await this.addButton.click();

    // Fill in the form fields with the provided data
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    await this.emailInput.fill(data.email);
    await this.ageInput.fill(data.age.toString());
    await this.salaryInput.fill(data.salary.toString());
    await this.departmentInput.fill(data.department);

    // Click the "Submit" button to save the new entry
    await this.submitButton.click();
  }

  async removeRecord(data: {
    firstName: string;
    lastName: string;
    email: string;
    age: number;
    salary: number;
    department: string;
  }) {
    // Add a new record to ensure it exists before attempting to remove it
    await this.add(data);

    //  Get the row containing the newly added record
    const row = await this.getRowByCellContent(data);

    // Remove the record by clicking the delete button in the row
    await row.getByTitle("Delete").click();
  }

  async editRecord(data: {
    firstName: string;
    lastName: string;
    email: string;
    age: number;
    salary: number;
    department: string;
    newFirstName: string;
  }) {
    // Add a new record to ensure it exists before attempting to edit it
    await this.add(data);

    // Get the row containing the newly added record
    const row = await this.getRowByCellContent(data);

    // Click the edit button in the row to open the edit form
    await row.getByTitle("Edit").click();

    // Update the first name of the record
    await this.firstNameInput.fill(data.newFirstName);

    // Submit the form to save the changes
    await this.submitButton.click();
  }

  private async getRowByCellContent(data: {
    firstName: string;
    lastName: string;
    email: string;
    age: number;
    salary: number;
    department: string;
  }) {
    // Get the row containing the specified cell content
    return this.page
      .getByRole("row")
      .filter({ hasText: data.firstName })
      .filter({ hasText: data.lastName })
      .filter({ hasText: data.email })
      .filter({ hasText: data.age.toString() })
      .filter({ hasText: data.salary.toString() })
      .filter({ hasText: data.department });
  }
}
