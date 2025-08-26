import { expect, Page, Locator } from "@playwright/test";

export default class LoginPage {
  readonly page: Page;

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly newUserButton: Locator;
  readonly errorMessage: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly recaptchaBox: Locator;
  readonly registerButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator("#userName");
    this.passwordInput = page.locator("#password");
    this.loginButton = page.locator("#login");
    this.newUserButton = page.locator("#newUser");
    this.errorMessage = page.locator("#name");
    this.firstNameInput = page.locator("#firstname");
    this.lastNameInput = page.locator("#lastname");
    this.recaptchaBox = page.locator("#g-recaptcha");
    this.registerButton = page.locator("#register")
  }

  public async assertLoginPagePresent() {
    await expect(this.page).toHaveURL("/login");
  }

  public async navigateToRegistrationPage(){
    await this.newUserButton.click();
    await expect(this.page).toHaveURL("/register");
  }

  

  public async fillLoginForm(username: string, password: string){
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password)
    await this.loginButton.click();
  }

  // public async fillRegistratioForm(username: string, password: string, firstName: string, lastName: string){
  //   await this.firstNameInput.fill(firstName);
  //   await this.lastNameInput.fill(lastName);
  //   await this.usernameInput.fill(username);
  //   await this.passwordInput.fill(password);
  //   await this.recaptchaBox.click();
  //   await this.registerButton.click();
  //   await this.page.getByRole("button", { name:"Ok"}).click();
  // }

  public async assertSuccessfullLogin(){
    await expect(this.page).toHaveURL("/profile");
  }

  public async assertUnsuccessfulLoginWithEmptyPassword(){
    await expect(this.passwordInput).toHaveClass("mr-sm-2 is-invalid form-control");
  }

  public async assertInvalidUsernamePasswordErrorMessage(){
    await expect(this.errorMessage).toContainText("Invalid username or password!");
    await expect(this.errorMessage).toHaveCSS("color", "rgb(255, 0, 0)")
  }

  public async goto() {
    await this.page.goto("/login");
  }
}
