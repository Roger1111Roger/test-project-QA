import { loginTest as test } from "../fixtures/loginPage.fixture";
import LoginPage from "../pages/LoginPage";
import loginData from "../testData/auth.json";


// test("Validate user can create a new account after filling registration form with valid data", async ({LoginPage})=>{
//   await LoginPage.navigateToRegistrationPage();
//   await LoginPage.fillRegistratioForm(loginData.UserData1.firstName,loginData.UserData1.lastName, loginData.UserData1.userName,loginData.UserData1.password);

// })

test("Positive: Validate user is able to successfully log in", async ({ LoginPage }) => {
  await LoginPage.assertLoginPagePresent();
  await LoginPage.fillLoginForm(loginData.validUser.userName, loginData.validUser.password);
  await LoginPage.assertSuccessfullLogin();
});

test("Negative: Validate user is unable to successfully log in with empty password", async ({ LoginPage }) => {
  await LoginPage.assertLoginPagePresent();
  await LoginPage.fillLoginForm(loginData.invalidUser1.userName, loginData.invalidUser1.password);
  await LoginPage.assertUnsuccessfulLoginWithEmptyPassword();
});

test("Negative: Validate user is unable to successfully log in with password with wrong password", async ({ LoginPage }) => {
  await LoginPage.assertLoginPagePresent();
  await LoginPage.fillLoginForm(loginData.invalidUser2.userName, loginData.invalidUser2.password);
  await LoginPage.assertInvalidUsernamePasswordErrorMessage();
});

