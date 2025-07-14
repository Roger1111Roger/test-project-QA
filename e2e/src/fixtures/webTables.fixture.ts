// fixtures/webTables.fixture.ts
import { test as baseTest } from '@playwright/test';
import { WebTablesPage } from '../pages/WebTablesPage';
import { TestDataFactory } from './testDataFactory';

type WebTablesFixture = {
  webTablesPage: WebTablesPage;
  testDataFactory: typeof TestDataFactory;
};

export const webTablesTest = baseTest.extend<WebTablesFixture>({
  webTablesPage: async ({ page }, use) => {
    const webTablesPage = new WebTablesPage(page);
    await use(webTablesPage);
  },
  
  testDataFactory: async ({}, use) => {
    await use(TestDataFactory);
  },
});

export { expect } from '@playwright/test';