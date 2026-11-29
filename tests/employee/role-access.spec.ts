import { test, expect } from '../../fixtures/test';

test(
  'created ESS user cannot see PIM navigation',
  { tag: ['@regression', '@lifecycle', '@role'] },
  async ({ page, loginPage, logoutPage, employeePage, essUser }) => {
    await test.step('Verify administrator access', async () => {
      await expect(employeePage.pimMenu).toBeVisible();
    });

    await test.step('Verify PIM navigation is hidden for the created ESS user', async () => {
      await logoutPage.logout();
      await loginPage.goto();
      await loginPage.login(essUser.username, essUser.password);
      await expect(page).toHaveURL(/\/web\/index\.php\/dashboard\/index/);
      await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
      await expect(employeePage.pimMenu).toHaveCount(0);

      await page.goto('/web/index.php/pim/viewEmployeeList');
      await expect(page.getByRole('heading', { name: 'Employee Information' })).toHaveCount(0);
      await expect(employeePage.pimMenu).toHaveCount(0);
    });
  },
);
