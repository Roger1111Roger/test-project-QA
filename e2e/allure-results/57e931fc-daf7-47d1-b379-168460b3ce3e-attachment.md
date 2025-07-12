# Test info

- Name: Registration Tests >> should display all required registration UI elements
- Location: /home/stephen/test-project-QA/e2e/src/tests/register.spec.ts:9:15

# Error details

```
Error: page.goto: Test timeout of 60000ms exceeded.
Call log:
  - navigating to "https://demoqa.com/register", waiting until "domcontentloaded"

    at RegisterPage.goto (/home/stephen/test-project-QA/e2e/src/pages/RegisterPage.ts:23:21)
    at /home/stephen/test-project-QA/e2e/src/tests/register.spec.ts:6:24
```

# Page snapshot

```yaml
- img "adplus-dvertising"
```

# Test source

```ts
   1 | import { expect, Locator, Page } from "@playwright/test";
   2 |
   3 | export default class RegisterPage {
   4 |   readonly page: Page;
   5 |   private readonly firstNameInput: Locator;
   6 |   private readonly lastNameInput: Locator;
   7 |   private readonly userNameInput: Locator;
   8 |   private readonly passwordInput: Locator;
   9 |   private readonly registerButton: Locator;
  10 |   private readonly userNameValue: Locator;
  11 |
  12 |   constructor(page: Page) {
  13 |     this.page = page;
  14 |     this.firstNameInput = page.locator('#firstname');
  15 |     this.lastNameInput = page.locator('#lastname');
  16 |     this.userNameInput = page.locator('#userName');
  17 |     this.passwordInput = page.locator('#password');
  18 |     this.registerButton = page.locator('#register');
  19 |     this.userNameValue = page.locator('#userName-value');
  20 |   }
  21 |
  22 |   async goto(): Promise<void> {
> 23 |     await this.page.goto('/register', {
     |                     ^ Error: page.goto: Test timeout of 60000ms exceeded.
  24 |       waitUntil: 'domcontentloaded',
  25 |       timeout: 60000
  26 |     });
  27 |     await expect(this.firstNameInput).toBeVisible({ timeout: 5000 });
  28 |   }
  29 |
  30 |   async assertUIElements(): Promise<void> {
  31 |     await Promise.all([
  32 |       expect(this.firstNameInput).toBeVisible(),
  33 |       expect(this.lastNameInput).toBeVisible(),
  34 |       expect(this.userNameInput).toBeVisible(),
  35 |       expect(this.passwordInput).toBeVisible(),
  36 |       expect(this.registerButton).toBeVisible()
  37 |     ]);
  38 |   }
  39 |
  40 |   async fillFirstName(name: string) {
  41 |     await this.firstNameInput.fill(name);
  42 |   }
  43 |
  44 |   async fillLastName(name: string) {
  45 |     await this.lastNameInput.fill(name);
  46 |   }
  47 |
  48 |   async fillUserName(userName: string) {
  49 |     await this.userNameInput.fill(userName);
  50 |   }
  51 |
  52 |   async fillPassword(password: string) {
  53 |     await this.passwordInput.fill(password);
  54 |   }
  55 |
  56 |   async fillRegistrationForm(
  57 |     firstName: string,
  58 |     lastName: string,
  59 |     userName: string,
  60 |     password: string
  61 |   ) {
  62 |     await this.fillFirstName(firstName);
  63 |     await this.fillLastName(lastName);
  64 |     await this.fillUserName(userName);
  65 |     await this.fillPassword(password);
  66 |   }
  67 |
  68 |   async submit() {
  69 |     await this.registerButton.click();
  70 |   }
  71 |
  72 |   async assertRegistrationSuccess(expectedUserName: string) {
  73 |     await expect(this.userNameValue).toHaveText(expectedUserName);
  74 |   }
  75 |
  76 |   async isFieldHighlighted(locator: Locator): Promise<boolean> {
  77 |     const classList = await locator.getAttribute('class');
  78 |     return classList?.includes('field-error') || classList?.includes('is-invalid') || false;
  79 |   }
  80 |
  81 |   async getValidationMessage(locator: Locator): Promise<string | null> {
  82 |     return await locator.getAttribute('validationMessage');
  83 |   }
  84 | }
  85 |
```