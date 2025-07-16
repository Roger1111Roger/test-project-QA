// fixtures/webTables.fixture.ts
import { test as baseTest } from "@playwright/test";

// eslint-disable-next-line import/order
import { WebTablesPage } from "../pages/WebTablesPage";
import { TestDataFactory } from "./testDataFactory";

type WebTablesFixture = {
  testDataFactory: typeof TestDataFactory;
  webTablesPage: WebTablesPage;
};

export const webTablesTest = baseTest.extend<WebTablesFixture>({
  testDataFactory: async ({}, use) => {
    await use(TestDataFactory);
  },

  webTablesPage: async ({ page }, use) => {
    const webTablesPage = new WebTablesPage(page);
    await use(webTablesPage);
  },
});

export { expect } from "@playwright/test";
