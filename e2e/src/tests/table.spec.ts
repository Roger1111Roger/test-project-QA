import { test, expect } from '@playwright/test';

test.describe('Web Tables CRUD on demoqa.com', () => {
  const baseURL = process.env.DEMOQA || 'https://demoqa.com';

  // Add and delete a record
  test('Add and delete a record in web tables', async ({ page }) => {
    await page.goto(`${baseURL}/webtables`);

    // Wait for Add button
    await expect(page.locator('#addNewRecordButton')).toBeVisible({ timeout: 10000 });
    await page.click('#addNewRecordButton');

    // Wait for modal form to appear
    await expect(page.locator('#firstName')).toBeVisible({ timeout: 10000 });

    // Fill in the registration form
    await page.fill('#firstName', 'Stephen');
    await page.fill('#lastName', 'QA');
    const email = `stephen.qa.${Date.now()}@example.com`;
    await page.fill('#userEmail', email);
    await page.fill('#age', '29');
    await page.fill('#salary', '50000');
    await page.fill('#department', 'Testing');

    // Submit the form
    await page.click('#submit');

    // Wait for the table to update
    await expect(page.locator('.rt-tbody')).toContainText(email, { timeout: 10000 });

    // Delete the new entry
    const row = page.locator('.rt-tbody .rt-tr-group').filter({ hasText: email });
    await expect(row).toBeVisible({ timeout: 60000 });
    await row.locator('[title="Delete"]').click();

    // Ensure the entry is gone
    await expect(page.locator('.rt-tbody')).not.toContainText(email, { timeout: 5000 });
  });

  // Search for a record
  test('Search for a record in web tables', async ({ page }) => {
    await page.goto(`${baseURL}/webtables`);
    await page.fill('#searchBox', 'Cierra');
    await expect(page.locator('.rt-tbody')).toContainText('Cierra');
  });

  // Edit a record
  test('Edit first record in web tables', async ({ page }) => {
    await page.goto(`${baseURL}/webtables`);
    // Click the first "Edit" button
    await page.click('[title="Edit"]');
    // Change the First Name field
    await page.fill('#firstName', 'EditedName');
    await page.click('#submit');
    // Confirm the table updated
    await expect(page.locator('.rt-tbody')).toContainText('EditedName');
  });

  // Validation: Try to submit with empty required fields
  test('Should show validation error if required fields are empty', async ({ page }) => {
    await page.goto(`${baseURL}/webtables`);
    await page.click('#addNewRecordButton');
    // Try submitting empty form
    await page.click('#submit');
    // Should still see the modal open (form not submitted)
    await expect(page.locator('.modal-content')).toBeVisible();
  });

  // Add and verify multiple records
  test('Add multiple records and verify each', async ({ page }) => {
    await page.goto(`${baseURL}/webtables`);
    for (let i = 0; i < 2; i++) {
      await page.click('#addNewRecordButton');
      const email = `multi${i}.${Date.now()}@example.com`;
      await page.fill('#firstName', `User${i}`);
      await page.fill('#lastName', 'Multi');
      await page.fill('#userEmail', email);
      await page.fill('#age', `${20 + i}`);
      await page.fill('#salary', `${10000 + i * 1000}`);
      await page.fill('#department', 'Batch');
      await page.click('#submit');
      await expect(page.locator('.rt-tbody')).toContainText(email);
    }
  });
});