import { test, expect } from "../fixtures/testSetup";

test.describe("Web Tables", () => {
  test("should add a new record to the table when valid details are provided", async ({
    tablesPage,
    page,
  }) => {
    // Add a new record to the table
    await tablesPage.add({
      firstName: "David",
      lastName: "Monte",
      email: "monte@yakuza.com",
      age: 57,
      salary: 7500,
      department: "Kitchen",
    });

    // Verify that the new record is added to the table
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "David" })
        .filter({ hasText: "Monte" })
        .filter({ hasText: "monte@yakuza.com" })
        .filter({ hasText: "57" })
        .filter({ hasText: "7500" })
        .filter({ hasText: "Kitchen" })
    ).toBeVisible();
  });

  test("should remove a record from the table", async ({
    tablesPage,
    page,
  }) => {
    // Remove a record from the table
    await tablesPage.removeRecord({
      firstName: "David",
      lastName: "Monte",
      email: "monte@yakuza.com",
      age: 57,
      salary: 7500,
      department: "Kitchen",
    });

    // Verify that the record is no longer present in the table
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "David" })
        .filter({ hasText: "Monte" })
        .filter({ hasText: "monte@yakuza.com" })
        .filter({ hasText: "57" })
        .filter({ hasText: "7500" })
        .filter({ hasText: "Kitchen" })
    ).not.toBeVisible();
  });

  test("should edit a record in the table", async ({ tablesPage, page }) => {
    // Edit a record in the table
    await tablesPage.editRecord({
      firstName: "David",
      lastName: "Monte",
      email: "monte@yakuza.com",
      age: 57,
      salary: 7500,
      department: "Kitchen",
      newFirstName: "Onyiego",
    });

    // Verify that the record is updated in the table
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Onyiego" })
        .filter({ hasText: "Monte" })
        .filter({ hasText: "monte@yakuza.com" })
        .filter({ hasText: "57" })
        .filter({ hasText: "7500" })
        .filter({ hasText: "Kitchen" })
    ).toBeVisible();
  });
});
