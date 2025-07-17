# Test info

- Name: Registration Tests >> should handle duplicate username registration
- Location: /home/stephen/test-project-QA/e2e/src/tests/register.spec.ts:59:15

# Error details

```
Error: Timed out 10000ms waiting for expect(locator).toContainText(expected)

Locator: locator('#name')
Expected string: "User exists!"
Received string: "Please verify reCaptcha to register!"
Call log:
  - expect.toContainText with timeout 10000ms
  - waiting for locator('#name')
    12 × locator resolved to <p id="name" class="mb-1">Please verify reCaptcha to register!</p>
       - unexpected value "Please verify reCaptcha to register!"

    at /home/stephen/test-project-QA/e2e/src/tests/register.spec.ts:85:28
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
- textbox "First Name": Another
- text: "Last Name :"
- textbox "Last Name": User
- text: "UserName :"
- textbox "UserName": Ransom381752228139885
- text: "Password :"
- textbox "Password": Ip5$EARcG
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
   16 |     page 
   17 |   }) => {
   18 |     await registerPage.fillRegistrationForm(
   19 |       testUser.firstName,
   20 |       testUser.lastName,
   21 |       testUser.userName,
   22 |       testUser.password
   23 |     );
   24 |
   25 |     // Manually complete CAPTCHA
   26 |     await page.pause();
   27 |
   28 |     // Expect redirect to profile page after successful registration
   29 |     await expect(page).toHaveURL(/.*profile.*/);
   30 |   });
   31 |
   32 |   registerTest("should show validation errors for empty required fields", async ({ registerPage }) => {
   33 |     await registerPage.submit();
   34 |
   35 |     const invalidFields = registerPage.page.locator("input:invalid");
   36 |     await expect(invalidFields).toHaveCount(4); // All 4 fields: firstname, lastname, username, password
   37 |   });
   38 |
   39 |   registerTest("should handle invalid username format", async ({ 
   40 |     registerPage,
   41 |     testUser
   42 |   }) => {
   43 |     const invalidUserName = "user with spaces!@#$%^&*()";
   44 |
   45 |     await registerPage.fillRegistrationForm(
   46 |       testUser.firstName,
   47 |       testUser.lastName,
   48 |       invalidUserName,
   49 |       testUser.password
   50 |     );
   51 |
   52 |     await registerPage.submit();
   53 |
   54 |     // Expect the username field to be invalid (HTML5 form validation)
   55 |     const invalidUserNameField = registerPage.page.locator('#userName:invalid');
   56 |     await expect(invalidUserNameField).toHaveCount(1);
   57 |   });
   58 |
   59 |   registerTest("should handle duplicate username registration", async ({ 
   60 |     registerPage,
   61 |     testUser
   62 |   }) => {
   63 |     // First registration
   64 |     await registerPage.fillRegistrationForm(
   65 |       testUser.firstName,
   66 |       testUser.lastName,
   67 |       testUser.userName,
   68 |       testUser.password
   69 |     );
   70 |     await registerPage.page.pause(); // Manually complete CAPTCHA
   71 |
   72 |     // Second attempt with same username
   73 |     await registerPage.goto();
   74 |
   75 |     await registerPage.fillRegistrationForm(
   76 |       "Another",
   77 |       "User",
   78 |       testUser.userName, // Duplicate username
   79 |       testUser.password
   80 |     );
   81 |     await registerPage.submit();
   82 |
   83 |     // Error message should appear in the #name element
   84 |     const errorMsg = registerPage.page.locator("#name");
>  85 |     await expect(errorMsg).toContainText("User exists!");
      |                            ^ Error: Timed out 10000ms waiting for expect(locator).toContainText(expected)
   86 |   });
   87 |
   88 |   registerTest("should verify all form fields accept input", async ({ 
   89 |     registerPage,
   90 |     testUser
   91 |   }) => {
   92 |     await registerPage.fillFirstName(testUser.firstName);
   93 |     await registerPage.fillLastName(testUser.lastName);
   94 |     await registerPage.fillUserName(testUser.userName);
   95 |     await registerPage.fillPassword(testUser.password);
   96 |
   97 |     await expect(registerPage.page.locator('#firstname')).toHaveValue(testUser.firstName);
   98 |     await expect(registerPage.page.locator('#lastname')).toHaveValue(testUser.lastName);
   99 |     await expect(registerPage.page.locator('#userName')).toHaveValue(testUser.userName);
  100 |     await expect(registerPage.page.locator('#password')).toHaveValue(testUser.password);
  101 |   });
  102 |
  103 |   registerTest("should verify register button is clickable", async ({ registerPage }) => {
  104 |     const registerButton = registerPage.page.locator('#register');
  105 |
  106 |     await expect(registerButton).toBeEnabled();
  107 |     await expect(registerButton).toBeVisible();
  108 |     await registerButton.hover(); // Optional hover check
  109 |   });
  110 | });
  111 |
```