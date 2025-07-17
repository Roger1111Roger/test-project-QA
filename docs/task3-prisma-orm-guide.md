# Task 3 Report: Working with ORM, Prisma, and Test Data

## 1. Changes in Prisma

- **Migration Applied:**  
  All missing tables from the original `migration.sql` were added to the Prisma schema (`prisma/schema.prisma`).
- **Migration Command Used:**
  ```bash
  npx prisma migrate dev --name add-missing-tables
  ```
- **Database Updated:**  
  The migration was applied and the database schema now includes the latest tables and relations.

## 2. Adding Test Data

- **Seed Script:**  
  Test data was added via the `prisma/seed.ts` script.
- **Command to Seed Data:**
  ```bash
  npx prisma db seed
  ```
- **Test Data:**
  - All relevant tables (including the new one) now have sample/test data.
  - User data was created for all user-related tables.

## 3. Attachments Data for Test Analysis

- **Step:**  
  User data from all tables was attached or linked to the `Attachments` table (if applicable) for comprehensive test analysis.
- **Verification:**  
  Records were checked using Prisma Studio and automated tests to ensure correct associations.

## 4. How to Run and Verify

- **Apply Latest Migrations:**
  ```bash
  npx prisma migrate dev
  ```
- **Seed the Database:**
  ```bash
  npx prisma db seed
  ```
- **Open Prisma Studio (optional, for manual inspection):**
  ```bash
  npx prisma studio
  ```
- **Run All E2E Tests:**
  ```bash
  npx playwright test
  ```
- **Check Playwright Report (HTML):**
  ```bash
  npx playwright show-report
  ```

## 5. Results

- All Prisma migrations and seeding commands completed successfully.
- Playwright E2E tests for ORM-related features passed.
- Data associations for attachments and user test data were validated through both automated and manual (Studio) checks.

---
