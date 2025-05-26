import { test, expect } from '@playwright/test';

test.describe('Web Tables CRUD on demoqa.com', () => {
  const baseURL = process.env.DEMOQA || 'https://demoqa.com';

  // Increasing timeout for this test to 60 seconds and adding more debugging
  test('Add and delete a record in web tables', async ({ page }) => {
    test.setTimeout(60000);

    await page.goto(`${baseURL}/webtables`);
    await expect(page.locator('#addNewRecordButton')).toBeVisible({ timeout: 15000 });
    await page.click('#addNewRecordButton');
    await expect(page.locator('#firstName')).toBeVisible({ timeout: 15000 });

    // Fill all fields carefully and check values
    await page.fill('#firstName', 'Stephen');
    await page.fill('#lastName', 'QA');
    const email = `stephen.qa.${Date.now()}@example.com`;
    await page.fill('#userEmail', email);
    await page.fill('#age', '29');
    await page.fill('#salary', '50000');
    await page.fill('#department', 'Testing');

    // Debug: log values before attempting submit
    const firstNameValue = await page.inputValue('#firstName');
    const lastNameValue = await page.inputValue('#lastName');
    const userEmailValue = await page.inputValue('#userEmail');
    const ageValue = await page.inputValue('#age');
    const salaryValue = await page.inputValue('#salary');
    const departmentValue = await page.inputValue('#department');
    console.log('Form values before submit:', {
      firstNameValue,
      lastNameValue,
      userEmailValue,
      ageValue,
      salaryValue,
      departmentValue
    });

    await page.waitForTimeout(400);

    // Debug: check if submit button is disabled before clicking
    const submit = page.locator('#submit');
    const isDisabled = await submit.isDisabled();
    if (isDisabled) {
      await page.screenshot({ path: 'submit-disabled.png', fullPage: true });
      throw new Error('Submit button is disabled. Check field values and screenshot.');
    }

    await page.screenshot({ path: 'before-submit.png', fullPage: true });
    await submit.click();

    await expect(page.locator('.rt-tbody')).toContainText(email, { timeout: 20000 });

    const row = page.locator('.rt-tbody .rt-tr-group').filter({ hasText: email });
    await expect(row).toBeVisible({ timeout: 20000 });

    await page.screenshot({ path: 'before-delete.png', fullPage: true });

    await row.locator('[title="Delete"]').click();

    await expect(page.locator('.rt-tbody')).not.toContainText(email, { timeout: 10000 });

    await page.screenshot({ path: 'after-delete.png', fullPage: true });
  });

  test('Search for a record in web tables', async ({ page }) => {
    await page.goto(`${baseURL}/webtables`);
    await page.fill('#searchBox', 'Cierra');
    await expect(page.locator('.rt-tbody')).toContainText('Cierra');
  });

  test('Edit first record in web tables', async ({ page }) => {
    await page.goto(`${baseURL}/webtables`);
    await page.click('[title="Edit"]');
    await page.fill('#firstName', 'EditedName');
    await page.click('#submit');
    await expect(page.locator('.rt-tbody')).toContainText('EditedName');
  });

  test('Should show validation error if required fields are empty', async ({ page }) => {
    await page.goto(`${baseURL}/webtables`);
    await page.click('#addNewRecordButton');
    await page.click('#submit');
    await expect(page.locator('.modal-content')).toBeVisible();
  });

  // More robust: Add delays, increase timeouts, and avoid screenshots in loop to prevent further timeouts
  test('Add multiple records and verify each', async ({ page }) => {
    test.setTimeout(90000); // Increase overall timeout for this test

    await page.goto(`${baseURL}/webtables`);
    for (let i = 0; i < 2; i++) {
      await page.click('#addNewRecordButton');
      await expect(page.locator('#firstName')).toBeVisible({ timeout: 20000 });

      // Use a truly unique email, allow for clock to tick
      const uniqueEmail = `multi${i}.${Date.now()}@example.com`;

      await page.fill('#firstName', `User${i}`);
      await page.fill('#lastName', 'Multi');
      await page.fill('#userEmail', uniqueEmail);
      await page.fill('#age', `${20 + i}`);
      await page.fill('#salary', `${10000 + i * 1000}`);
      await page.fill('#department', 'Batch');

      // Debug: log form values
      const filled = {
        firstName: await page.inputValue('#firstName'),
        lastName: await page.inputValue('#lastName'),
        userEmail: await page.inputValue('#userEmail'),
        age: await page.inputValue('#age'),
        salary: await page.inputValue('#salary'),
        department: await page.inputValue('#department'),
      };
      console.log(`Record #${i}:`, filled);

      // Check if submit is enabled
      const submit = page.locator('#submit');
      const isDisabled = await submit.isDisabled();
      if (isDisabled) {
        // Only log, skip screenshot to avoid screenshot timeouts
        console.log(`Submit button is disabled for record #${i}.`);
        throw new Error(`Submit button is disabled for record #${i}.`);
      }

      await submit.click();

      // Wait for the modal to close (form disappears)
      await expect(page.locator('#firstName')).toBeHidden({ timeout: 20000 });

      // Wait for the new record to appear in the table
      await expect(page.locator('.rt-tbody')).toContainText(uniqueEmail, { timeout: 30000 });

      // Add a brief pause between iterations to ensure DOM settles and time advances for unique emails
      await page.waitForTimeout(1200);
    }
  });
});