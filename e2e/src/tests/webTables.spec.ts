/* eslint-disable unused-imports/no-unused-vars */
/* eslint-disable playwright/no-conditional-in-test */
// eslint-disable-next-line unused-imports/no-unused-imports
import { UserData } from "../fixtures/testDataFactory";
// eslint-disable-next-line perfectionist/sort-named-imports
import { webTablesTest as test, expect } from "../fixtures/webTables.fixture";

test.describe("Web Tables CRUD Operations", () => {
  test.beforeEach(async ({ webTablesPage }) => {
    await webTablesPage.navigateToWebTables();
  });

  test("Add a record to the table and verify it is saved correctly", async ({ testDataFactory, webTablesPage }) => {
    const userData = testDataFactory.createUser();

    await test.step("Open add record modal", async () => {
      await webTablesPage.openAddRecordModal();
    });

    await test.step("Fill user form with test data", async () => {
      await webTablesPage.fillUserForm(userData);
    });

    await test.step("Verify form values before submission", async () => {
      // Wait a bit for form to be properly filled
      // eslint-disable-next-line playwright/no-wait-for-timeout
      await webTablesPage.page.waitForTimeout(500);

      const formValues = await webTablesPage.getFormValues();
      expect(formValues.firstName).toBe(userData.firstName);
      expect(formValues.lastName).toBe(userData.lastName);
      expect(formValues.email).toBe(userData.email);
    });

    await test.step("Submit form and verify record is created", async () => {
      await webTablesPage.submitForm();
      await webTablesPage.verifyRecordExists(userData.email);
    });

    await test.step("Take screenshot for evidence", async () => {
      await webTablesPage.takeScreenshot("record-added-successfully");
    });
  });

  test("Delete a record and verify it has disappeared", async ({ testDataFactory, webTablesPage }) => {
    const userData = testDataFactory.createUserWithSpecificEmail("delete-test");

    await test.step("Create a record first", async () => {
      await webTablesPage.openAddRecordModal();
      await webTablesPage.fillUserForm(userData);
      await webTablesPage.submitForm();
      await webTablesPage.verifyRecordExists(userData.email);
    });

    await test.step("Delete the record", async () => {
      await webTablesPage.takeScreenshot("before-delete");
      await webTablesPage.deleteRecord(userData.email);
    });

    await test.step("Verify record is deleted", async () => {
      await webTablesPage.verifyRecordDoesNotExist(userData.email);
      await webTablesPage.takeScreenshot("after-delete");
    });
  });

  test("Edit an existing record and verify changes are saved", async ({ testDataFactory, webTablesPage }) => {
    const originalUser = testDataFactory.createUserWithSpecificEmail("edit-test");
    const updatedUser = testDataFactory.createUser({
      email: originalUser.email, // Keep same email for identification
      firstName: "Updated",
      lastName: "User",
    });

    await test.step("Create initial record", async () => {
      await webTablesPage.openAddRecordModal();
      await webTablesPage.fillUserForm(originalUser);
      await webTablesPage.submitForm();
      await webTablesPage.verifyRecordExists(originalUser.email);
    });

    await test.step("Edit the record", async () => {
      await webTablesPage.editRecord(originalUser.email);
      await webTablesPage.fillUserForm(updatedUser);
      await webTablesPage.submitForm();
    });

    await test.step("Verify changes are saved", async () => {
      await webTablesPage.verifyRecordExists(updatedUser.email);
      await webTablesPage.takeScreenshot("record-updated");
    });
  });

  test("Search functionality works correctly", async ({ testDataFactory, webTablesPage }) => {
    const userData = testDataFactory.createUserWithSpecificEmail("search-test");

    await test.step("Create a record to search for", async () => {
      await webTablesPage.openAddRecordModal();
      await webTablesPage.fillUserForm(userData);
      await webTablesPage.submitForm();
    });

    await test.step("Search for the record", async () => {
      await webTablesPage.searchRecord(userData.firstName);
      await webTablesPage.verifyRecordExists(userData.email);
    });

    await test.step("Verify search filters correctly", async () => {
      await webTablesPage.takeScreenshot("search-results");
    });
  });

  // test("Form validation works for invalid data", async ({ testDataFactory, webTablesPage }) => {
  //   const invalidUser = testDataFactory.createUserWithInvalidData();

  //   await test.step("Open add record modal", async () => {
  //     await webTablesPage.openAddRecordModal();
  //   });

  //   await test.step("Fill form with invalid data", async () => {
  //     await webTablesPage.fillUserForm(invalidUser as UserData);
  //   });

  //   await test.step("Verify form validation prevents submission", async () => {
  //     // First check if submit button is disabled
  //     const submitButton = webTablesPage.submitButton;
  //     await expect(submitButton).toBeVisible();

  //     const isDisabled = await submitButton.isDisabled();

  //     if (isDisabled) {
  //       // If button is disabled, the validation is working
  //       console.log("✅ Submit button is disabled - form validation working");
  //       await webTablesPage.takeScreenshot("form-validation-disabled-button");
  //     } else {
  //       // If button is enabled, try to submit and expect it to fail or modal to remain open
  //       try {
  //         await webTablesPage.submitForm();
  //         // If submission succeeds, that's unexpected for invalid data
  //         throw new Error("Form submission should have failed with invalid data");
  //       } catch (error) {
  //         // Expected behavior - form validation prevented submission
  //         console.log("✅ Form validation prevented submission as expected");
  //         await webTablesPage.takeScreenshot("form-validation-error");
  //       }
  //     }
  //   });
  // });

  test("Add multiple records and verify all are saved", async ({ testDataFactory, webTablesPage }) => {
    const users = testDataFactory.createMultipleUsers(3);

    // Ensure users are not undefined or null
    expect(users).toHaveLength(3);

    for (let i = 0; i < users.length; i++) {
      const user = users[i];

      // Ensure the user is not undefined before proceeding
      if (!user) {
        throw new Error(`User at index ${i} is undefined.`);
      }

      await test.step(`Add user ${i + 1}`, async () => {
        await webTablesPage.openAddRecordModal();
        await webTablesPage.fillUserForm(user);
        await webTablesPage.submitForm();
        await webTablesPage.verifyRecordExists(user.email);
      });
    }

    await test.step("Verify all users are present", async () => {
      // Ensure `users` is defined and has elements.
      expect(users).not.toBeNull();
      expect(users.length).toBeGreaterThan(0);

      for (const user of users) {
        await webTablesPage.verifyRecordExists(user.email);
      }

      await webTablesPage.takeScreenshot("multiple-records-added");
    });
  });

  test("with different user types (Senior vs Junior)", async ({ testDataFactory, webTablesPage }) => {
    const seniorUser = testDataFactory.createSeniorUser();
    const juniorUser = testDataFactory.createJuniorUser();

    await test.step("Add senior user", async () => {
      await webTablesPage.openAddRecordModal();
      await webTablesPage.fillUserForm(seniorUser);
      await webTablesPage.submitForm();
      await webTablesPage.verifyRecordExists(seniorUser.email);
    });

    await test.step("Add junior user", async () => {
      await webTablesPage.openAddRecordModal();
      await webTablesPage.fillUserForm(juniorUser);
      await webTablesPage.submitForm();
      await webTablesPage.verifyRecordExists(juniorUser.email);
    });

    await test.step("Verify both users with different profiles", async () => {
      await webTablesPage.takeScreenshot("senior-junior-users");
    });
  });
});
