import { test, expect } from '../../fixtures/test';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('OrangeHRM authentication', () => {
  test('successful login reaches the dashboard', { tag: ['@smoke', '@regression'] }, async ({ page, loginPage, logoutPage, accounts }) => {
    const adminAccount = accounts.account1;
    test.skip(!adminAccount.username || !adminAccount.password, 'Configure ORANGEHRM_ADMIN_USERNAME and ORANGEHRM_ADMIN_PASSWORD.');
    await loginPage.goto();
    await loginPage.login(adminAccount.username, adminAccount.password);
    await expect(page).toHaveURL(/\/web\/index\.php\/dashboard\/index/);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await logoutPage.logout();
    await expect(logoutPage.loginHeading).toContainText('Login');
  });

  test('invalid credentials keep the user on the login page', { tag: '@regression' }, async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login('invalid-user-for-automation', 'invalid-password-for-automation');
    await expect(page).toHaveURL(/\/web\/index\.php\/auth\/login/);
    await expect(loginPage.authenticationError).toBeVisible();
  });

  test('empty username and password show required-field validation', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.loginButton.click();
    await expect(loginPage.fieldErrors).toHaveCount(2);
    await expect(loginPage.fieldErrors).toHaveText(['Required', 'Required']);
    await expect(loginPage.loginHeading).toContainText('Login');
  });
});
