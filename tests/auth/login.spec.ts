import { test, expect } from '../../fixtures/test';

test.describe('OrangeHRM authentication', () => {
  test('successful login reaches the dashboard', { tag: ['@smoke', '@regression'] }, async ({ loginPage, logoutPage, accounts }) => {
    const adminAccount = accounts.account1;
    test.skip(!adminAccount.username || !adminAccount.password, 'Configure ORANGEHRM_ADMIN_USERNAME and ORANGEHRM_ADMIN_PASSWORD.');
    await loginPage.goto();
    await loginPage.login(adminAccount.username, adminAccount.password);
    await loginPage.expectDashboard();
    await logoutPage.logout();
  });

  test('invalid credentials keep the user on the login page', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('invalid-user-for-automation', 'invalid-password-for-automation');
    await loginPage.expectInvalidLogin();
  });

  test('empty username and password show required-field validation', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.loginButton.click();
    await loginPage.expectRequiredFieldErrors();
    await expect(loginPage.loginHeading).toContainText('Login');
  });
});
