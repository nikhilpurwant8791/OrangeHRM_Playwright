import { expect, test as base, type Page } from '@playwright/test';
import { OrangeHrmApi } from '../api/OrangeHrmApi';
import { testAccounts } from './testAccounts';
import { getEnvironment, type Environment } from '../config/environment';
import { AdminUserManagementPage } from '../pages/AdminUserManagementPage';
import { EmployeeManagementPage } from '../pages/EmployeeManagementPage';
import { LoginPage } from '../pages/LoginPage';
import { LogoutPage } from '../pages/LogoutPage';
import { createEmployeeTestData, type EmployeeTestData } from '../utils/employeeTestData';

type EnvironmentAccounts = (typeof testAccounts)[Environment];
type EssUser = {
  username: string;
  password: string;
};
type TestFixtures = {
  loginPage: LoginPage;
  logoutPage: LogoutPage;
  employeePage: EmployeeManagementPage;
  adminUserPage: AdminUserManagementPage;
  orangeHrmApi: OrangeHrmApi;
  mutatingAdminSession: void;
  employee: EmployeeTestData;
  essUser: EssUser;
};

async function loginAsAdmin(
  page: Page,
  loginPage: LoginPage,
  accounts: EnvironmentAccounts,
): Promise<void> {
  const adminAccount = accounts.account1;
  test.skip(
    !adminAccount.username || !adminAccount.password,
    'Configure ORANGEHRM_ADMIN_USERNAME and ORANGEHRM_ADMIN_PASSWORD.',
  );
  await loginPage.goto();
  await loginPage.login(adminAccount.username, adminAccount.password);
  await page.getByRole('heading', { name: 'Dashboard' }).waitFor({ state: 'visible' });
}

async function restoreAdminSession(
  page: Page,
  loginPage: LoginPage,
  logoutPage: LogoutPage,
  accounts: EnvironmentAccounts,
): Promise<void> {
  if (!page.url().includes('/auth/login')) {
    await logoutPage.logout();
  }
  await loginAsAdmin(page, loginPage, accounts);
}

export const test = base.extend<TestFixtures & { accounts: EnvironmentAccounts }>({
  accounts: async ({}, use) => {
    await use(testAccounts[getEnvironment()]);
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  logoutPage: async ({ page }, use) => {
    await use(new LogoutPage(page));
  },
  employeePage: async ({ page }, use) => {
    await use(new EmployeeManagementPage(page));
  },
  adminUserPage: async ({ page }, use) => {
    await use(new AdminUserManagementPage(page));
  },
  orangeHrmApi: async ({ page }, use) => {
    await use(new OrangeHrmApi(page.request));
  },
  mutatingAdminSession: async ({ page, loginPage, accounts }, use) => {
    test.skip(
      getEnvironment() === 'prod',
      'Employee lifecycle mutations are disabled in the prod environment.',
    );
    await loginAsAdmin(page, loginPage, accounts);
    await use();
  },
  employee: async ({ page, employeePage, mutatingAdminSession }, use) => {
    const employee = createEmployeeTestData();
    let mayExist = false;
    let primaryFailure: unknown;

    try {
      await employeePage.openAddEmployee();
      mayExist = true;
      await employeePage.createEmployee(employee);
      await expect(page.getByRole('heading', { name: 'Personal Details' })).toBeVisible();
      await use(employee);
    } catch (error) {
      primaryFailure = error;
      throw error;
    } finally {
      if (mayExist) {
        try {
          await employeePage.deleteEmployeeIfPresent(employee.employeeId);
        } catch (cleanupError) {
          if (primaryFailure !== undefined) {
            throw new AggregateError(
              [primaryFailure, cleanupError],
              'Employee test failed and fixture cleanup could not be completed.',
            );
          }
          throw cleanupError;
        }
      }
    }
  },
  essUser: async (
    { page, accounts, loginPage, logoutPage, adminUserPage, employee },
    use,
  ) => {
    const username = `${employee.firstName}${employee.employeeId}`.slice(0, 40);
    let mayExist = false;
    let userWasCreated = false;
    let primaryFailure: unknown;

    try {
      await adminUserPage.openAddUserForm();
      mayExist = true;
      const createdUsername = await adminUserPage.createEssUserForEmployee(employee);
      userWasCreated = true;
      expect(createdUsername).toBe(username);
      await use({ username, password: username });
    } catch (error) {
      primaryFailure = error;
      throw error;
    } finally {
      if (mayExist) {
        try {
          await restoreAdminSession(page, loginPage, logoutPage, accounts);
          const deleted = await adminUserPage.deleteUserIfPresent(username);
          if (userWasCreated && !deleted) {
            throw new Error(`Created ESS user "${username}" was not found during fixture cleanup.`);
          }
        } catch (cleanupError) {
          if (primaryFailure !== undefined) {
            throw new AggregateError(
              [primaryFailure, cleanupError],
              'ESS user test failed and fixture cleanup could not be completed.',
            );
          }
          throw cleanupError;
        }
      }
    }
  },
});

export { getEnvironment } from '../config/environment';
export { expect };
