# Test info

- Name: Registration Tests >> should show validation errors for empty required fields
- Location: /home/stephen/test-project-QA/e2e/src/tests/register.spec.ts:32:15

# Error details

```
TimeoutError: locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('#register')
    - locator resolved to <button id="register" type="button" class="btn btn-primary">Register</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is not stable
  - retrying click action
    - waiting for element to be visible, enabled and stable

    at RegisterPage.submit (/home/stephen/test-project-QA/e2e/src/pages/RegisterPage.ts:69:31)
    at /home/stephen/test-project-QA/e2e/src/tests/register.spec.ts:33:24
```

# Page snapshot

```yaml
- img "adplus-dvertising"
- iframe
- banner:
  - link:
    - /url: https://demoqa.com
    - img
- img
- text: Elements
- img
- img
- text: Forms
- img
- img
- text: Alerts, Frame & Windows
- img
- img
- text: Widgets
- img
- img
- text: Interactions
- img
- img
- text: Book Store Application
- img
- list:
  - listitem:
    - img
    - text: Login
  - listitem:
    - img
    - text: Book Store
  - listitem:
    - img
    - text: Profile
  - listitem:
    - img
    - text: Book Store API
- iframe
- heading "Register" [level=1]
- heading "Register to Book Store" [level=4]
- text: "First Name :"
- textbox "First Name"
- text: "Last Name :"
- textbox "Last Name"
- text: "UserName :"
- textbox "UserName"
- text: "Password :"
- textbox "Password"
- iframe
- button "Register"
- button "Back to Login"
- img "Build PlayWright tests with AI"
- iframe
- contentinfo: © 2013-2020 TOOLSQA.COM | ALL RIGHTS RESERVED.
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
  23 |     await this.page.goto('/register', {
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
> 69 |     await this.registerButton.click();
     |                               ^ TimeoutError: locator.click: Timeout 10000ms exceeded.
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