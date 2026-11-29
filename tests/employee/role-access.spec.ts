import { test, expect } from '../../fixtures/test';
import { createEmployeeTestData } from '../../utils/employeeTestData';

test(
  'created ESS user cannot see PIM navigation',
  { tag: ['@regression', '@lifecycle', '@role'] },
  async ({ page, accounts, loginPage, logoutPage, employeePage, adminUserPage, mutatingAdminSession }) => {
    const adminAccount = accounts.account1;
    const employee = createEmployeeTestData();
    let employeeMayExist = false;
    let essUserMayExist = false;
    let primaryFailure: unknown;
    let essUserDeleted = false;
    let employeeDeleted = false;
    let essUsername = '';

    try {
      await test.step('Verify administrator access', async () => {
        await expect(employeePage.pimMenu).toBeVisible();
      });

      await test.step('Create the employee that the ESS account will use', async () => {
        await employeePage.openAddEmployee();
        employeeMayExist = true;
        await employeePage.createEmployee(employee);
        await expect(page.getByRole('heading', { name: 'Personal Details' })).toBeVisible();
      });

      await test.step('Create an ESS user linked to the generated employee', async () => {
        await adminUserPage.openAddUserForm();
        essUsername = `${employee.firstName}${employee.employeeId}`.slice(0, 40);
        essUserMayExist = true;
        const createdUsername = await adminUserPage.createEssUserForEmployee(employee);
        expect(createdUsername).toBe(essUsername);
      });

      await test.step('Verify PIM navigation is hidden for the created ESS user', async () => {
        await logoutPage.logout();
        await loginPage.goto();
        await loginPage.login(essUsername, essUsername);
        await expect(page).toHaveURL(/\/web\/index\.php\/dashboard\/index/);
        await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
        await expect(employeePage.pimMenu).toHaveCount(0);

        await page.goto('/web/index.php/pim/viewEmployeeList');
        await expect(page.getByRole('heading', { name: 'Employee Information' })).toHaveCount(0);
        await expect(employeePage.pimMenu).toHaveCount(0);
      });

      await test.step('Clean up the ESS user and employee', async () => {
        await logoutPage.logout();
        await loginPage.goto();
        await loginPage.login(adminAccount.username, adminAccount.password);
        await expect(page).toHaveURL(/\/web\/index\.php\/dashboard\/index/);
        await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

        essUserDeleted = await adminUserPage.deleteUserIfPresent(essUsername);
        expect(essUserDeleted).toBe(true);
        await expect(adminUserPage.successToast).toContainText(/Successfully Deleted/i);
        await expect(adminUserPage.noRecordsMessage).toBeVisible();

        employeeDeleted = await employeePage.deleteEmployeeIfPresent(employee.employeeId);
        expect(employeeDeleted).toBe(true);
        await expect(employeePage.successToast).toContainText(/Successfully Deleted/i);
        await expect(employeePage.noRecordsMessage).toBeVisible();
      });
    } catch (error) {
      primaryFailure = error;
      throw error;
    } finally {
      const cleanupErrors: unknown[] = [];

      if (essUserMayExist && !essUserDeleted) {
        try {
          await restoreAdminSession();
          essUserDeleted = await adminUserPage.deleteUserIfPresent(essUsername);
        } catch (cleanupError) {
          cleanupErrors.push(cleanupError);
        }
      }

      if (employeeMayExist && !employeeDeleted) {
        try {
          await restoreAdminSession();
          employeeDeleted = await employeePage.deleteEmployeeIfPresent(employee.employeeId);
        } catch (cleanupError) {
          cleanupErrors.push(cleanupError);
        }
      }

      if (cleanupErrors.length > 0) {
        const failures = primaryFailure === undefined ? cleanupErrors : [primaryFailure, ...cleanupErrors];
        throw new AggregateError(failures, 'Role-access test failed and cleanup could not be completed.');
      }

      async function restoreAdminSession(): Promise<void> {
        if (!page.url().includes('/auth/login')) {
          await logoutPage.logout();
        }
        await loginPage.goto();
        await loginPage.login(adminAccount.username, adminAccount.password);
        await expect(page).toHaveURL(/\/web\/index\.php\/dashboard\/index/);
        await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
      }
    }
  },
);
