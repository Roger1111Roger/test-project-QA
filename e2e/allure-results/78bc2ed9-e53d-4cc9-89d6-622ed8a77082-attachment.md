# Test info

- Name: Registration Tests >> should show validation error for short password
- Location: /home/stephen/test-project-QA/e2e/src/tests/register.spec.ts:34:15

# Error details

```
Error: Timed out 10000ms waiting for expect(locator).toBeVisible()

Locator: locator('p').filter({ hasText: 'Passwords must have at least one' })
Expected: visible
Received: <element(s) not found>
Call log:
  - expect.toBeVisible with timeout 10000ms
  - waiting for locator('p').filter({ hasText: 'Passwords must have at least one' })

    at /home/stephen/test-project-QA/e2e/src/tests/register.spec.ts:52:33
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
- textbox "First Name": Concepcion
- text: "Last Name :"
- textbox "Last Name": Reichert
- text: "UserName :"
- textbox "UserName": CordiaHilpert1752226631109
- text: "Password :"
- textbox "Password": tYL
- iframe
- button "Register"
- button "Back to Login"
- paragraph: Please verify reCaptcha to register!
- iframe
- img "Build PlayWright tests with AI"
- iframe
- contentinfo: © 2013-2020 TOOLSQA.COM | ALL RIGHTS RESERVED.
- iframe
```

# Test source

```ts
   1 | import { expect } from "@playwright/test";
   2 | import { registerTest } from "../fixtures/registerPage.fixture";
   3 |
   4 | registerTest.describe("Registration Tests", () => {
   5 |   registerTest.beforeEach(async ({ registerPage }) => {
   6 |     await registerPage.goto();
   7 |   });
   8 |
   9 |   registerTest("should display all required registration UI elements", async ({ registerPage }) => {
   10 |     await registerPage.assertUIElements();
   11 |   });
   12 |
   13 |   registerTest("should register successfully with valid data", async ({
   14 |     registerPage,
   15 |     testUser,
   16 |     page,
   17 |   }) => {
   18 |     await registerPage.fillRegistrationForm(
   19 |       testUser.firstName,
   20 |       testUser.lastName,
   21 |       testUser.userName,
   22 |       testUser.password
   23 |     );
   24 |
   25 |     // Handle captcha - pause for manual interaction
   26 |     await page.once("dialog", async (dialog) => {
   27 |       expect(dialog.message()).toContain("User Register Successfully");
   28 |       await dialog.accept();
   29 |     });
   30 |
   31 |     await page.pause(); // wait for captcha manually
   32 |   });
   33 |
   34 |   registerTest("should show validation error for short password", async ({
   35 |     registerPage,
   36 |     testUser,
   37 |     invalidTestData,
   38 |   }) => {
   39 |     await registerPage.fillRegistrationForm(
   40 |       testUser.firstName,
   41 |       testUser.lastName,
   42 |       testUser.userName,
   43 |       invalidTestData.shortPassword
   44 |     );
   45 |
   46 |     await registerPage.submit();
   47 |
   48 |     // Check password validation message below form
   49 |     const passwordError = registerPage.page.locator("p", {
   50 |       hasText: "Passwords must have at least one",
   51 |     });
>  52 |     await expect(passwordError).toBeVisible();
      |                                 ^ Error: Timed out 10000ms waiting for expect(locator).toBeVisible()
   53 |   });
   54 |
   55 |   registerTest("should show validation errors for empty required fields", async ({ registerPage }) => {
   56 |     await registerPage.submit();
   57 |
   58 |     const invalidFields = registerPage.page.locator("input:invalid");
   59 |     await expect(invalidFields).toHaveCount(3); // lastname, username, password
   60 |   });
   61 |
   62 |   registerTest("should handle invalid username format", async ({ registerPage, testUser }) => {
   63 |     const invalidUserName = "user with spaces!@#$%^&*()";
   64 |
   65 |     await registerPage.fillRegistrationForm(
   66 |       testUser.firstName,
   67 |       testUser.lastName,
   68 |       invalidUserName,
   69 |       testUser.password
   70 |     );
   71 |
   72 |     await registerPage.submit();
   73 |
   74 |     const userNameField = registerPage.page.locator("#userName");
   75 |     const isHighlighted = await registerPage.isFieldHighlighted(userNameField);
   76 |     const validationMessage = await registerPage.getValidationMessage(userNameField);
   77 |
   78 |     expect(isHighlighted || validationMessage).toBeTruthy();
   79 |   });
   80 |
   81 |   registerTest("should handle duplicate username registration", async ({ registerPage, testUser }) => {
   82 |     // First registration (manually complete CAPTCHA)
   83 |     await registerPage.fillRegistrationForm(
   84 |       testUser.firstName,
   85 |       testUser.lastName,
   86 |       testUser.userName,
   87 |       testUser.password
   88 |     );
   89 |
   90 |     await registerPage.page.pause(); // complete captcha manually
   91 |
   92 |     // Return to form for duplicate registration
   93 |     await registerPage.goto();
   94 |
   95 |     await registerPage.fillRegistrationForm(
   96 |       "Different",
   97 |       "User",
   98 |       testUser.userName, // reuse same username
   99 |       testUser.password
  100 |     );
  101 |
  102 |     await registerPage.submit();
  103 |
  104 |     const errorMsg = registerPage.page.locator("p", { hasText: "User exists!" });
  105 |     await expect(errorMsg).toBeVisible({ timeout: 5000 });
  106 |   });
  107 |
  108 |   registerTest("should verify all form fields accept input", async ({ registerPage, testUser }) => {
  109 |     await registerPage.fillFirstName(testUser.firstName);
  110 |     await registerPage.fillLastName(testUser.lastName);
  111 |     await registerPage.fillUserName(testUser.userName);
  112 |     await registerPage.fillPassword(testUser.password);
  113 |
  114 |     await expect(registerPage.page.locator("#firstname")).toHaveValue(testUser.firstName);
  115 |     await expect(registerPage.page.locator("#lastname")).toHaveValue(testUser.lastName);
  116 |     await expect(registerPage.page.locator("#userName")).toHaveValue(testUser.userName);
  117 |     await expect(registerPage.page.locator("#password")).toHaveValue(testUser.password);
  118 |   });
  119 |
  120 |   registerTest("should verify register button is clickable", async ({ registerPage }) => {
  121 |     const registerButton = registerPage.page.locator("#register");
  122 |
  123 |     await expect(registerButton).toBeEnabled();
  124 |     await expect(registerButton).toBeVisible();
  125 |
  126 |     await registerButton.hover();
  127 |     await expect(registerButton).toBeVisible();
  128 |   });
  129 | });
  130 |
```