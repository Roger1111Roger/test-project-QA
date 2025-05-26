# QA Project – End-to-End (E2E) and ORM Testing

This project includes:

- **UI E2E tests** for forms and table CRUD.
- **Database schema and migrations** (using Prisma).
- **Test data seeding** for backend and integration testing.

---

## Quick Start

1. **Install dependencies:**

   ```bash
   npm install
   npx playwright install
   ```

2. **Set up database (with test data):**
   ```bash
   npx prisma migrate reset
   # (or)
   npm run init:db
   ```
   > This will apply all migrations and run the seed script, inserting test users, roles, phones, and attachments.

---

## E2E Test Commands

### To run E2E tests in the UI (interactive mode)

```bash
npm run test:ui
```

### Other commands

```bash
npm run test:report
npm run test:mobile-app
npm run lint
npm run lint-staged
npm run prepare
npm run init:db
npm run generate
npm run push
```

### If you encounter formatting errors:

```bash
npx prettier --ignore-unknown --write .
npx eslint . --fix
```

---

## Project Structure

- `/tests/` – Contains E2E test cases for forms and tables.
- `prisma/schema.prisma` – Database schema (incl. Attachment table).
- `prisma/seed.ts` – Script for seeding test data.
- `prisma/migrations/` – All migration files.

---

## Database & Test Data

- Schema includes models for users, roles, phones, and attachments.
- Run `npx prisma migrate reset` to wipe and reseed your local database.
- Seed data covers all tables and is linked for realistic testing.

---

## Task Documentation

- **Task 1:** [Manual and Automated UI Tests for DemoQA Registration & Login](docs/task1-demoqa-login-register-tests.md)
- **Task 2:** [Automated CRUD Tests for DemoQA Web Tables](docs/task2-demoqa-webtables-crud-tests.md)
- **Task 3:** [Prisma ORM Migrations, Seed Data, and Analysis](docs/task3-prisma-orm-guide.md)

---

## How to Contribute

- Use provided lint and format commands before committing.
- Ensure tests and seeds pass before opening a pull request.
