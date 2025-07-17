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

# app e2e tests

# For work with e2e tests you needed do next:

```shell
npm install
npx playwright install
```

# This is e2e commands

## If you want view how works test use this command

```bash
    npm run test:ui
```

#### other commands for tests

```bash
    npm run test:report
```

```bash
    npm run test:mobile-app
```

## Additional functions have also been added to make it easier to work with tests

```bash
    npm run lint
```

```bash
    npm run lint-staged
```

```bash
    npm run prepare
```

```bash
    npm run init:db
```

```bash
    npm run generate
```

```bash
    npm run push
```

### If you encounter formatting errors when writing code, this commands will help:

```bash
    npx prettier --ignore-unknown --write .
    npx eslint . --fix
```

---

## Project Structure

- `src/tests/` – Contains E2E test cases for forms and tables.
- `prisma/schema.prisma` – Database schema (incl. Attachment table).
- `prisma/seed.ts` – Script for seeding test data.
- `prisma/migrations/` – All migration files.

---

## Database & Test Data

- Schema includes models for users, roles, phones, and attachments.
- Run `npx prisma migrate reset` to wipe and reseed your local database.
- Seed data covers all tables and is linked for realistic testing.

---

## How to Contribute

- Use provided lint and format commands before committing.
- Ensure tests and seeds pass before opening a pull request.

