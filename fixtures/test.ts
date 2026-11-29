import { expect, test as base } from '@playwright/test';
import { OrangeHrmApi } from '../api/OrangeHrmApi';
import { testAccounts } from './testAccounts';
import { AdminUserManagementPage } from '../pages/AdminUserManagementPage';
import { EmployeeManagementPage } from '../pages/EmployeeManagementPage';
import { LoginPage } from '../pages/LoginPage';
import { LogoutPage } from '../pages/LogoutPage';
import { createEmployeeTestData, type EmployeeTestData } from '../utils/employeeTestData';

type Environment = keyof typeof testAccounts;
type EnvironmentAccounts = (typeof testAccounts)[Environment];
type TestFixtures = {
  loginPage: LoginPage;
  logoutPage: LogoutPage;
  employeePage: EmployeeManagementPage;
  adminUserPage: AdminUserManagementPage;
  orangeHrmApi: OrangeHrmApi;
  mutatingAdminSession: void;
  employee: EmployeeTestData;
};

function isEnvironment(environment: string): environment is Environment {
  return Object.hasOwn(testAccounts, environment);
}

export function getEnvironment(): Environment {
  const environment = process.env.ENV ?? process.env.ORANGEHRM_ENV ?? 'demo';

  if (!isEnvironment(environment)) {
    throw new Error(`Unsupported ENV "${environment}". Use dev, demo, or prod.`);
  }

  return environment;
}

async function loginAsAdmin(loginPage: LoginPage, accounts: EnvironmentAccounts): Promise<void> {
  const adminAccount = accounts.account1;
  test.skip(
    !adminAccount.username || !adminAccount.password,
    'Configure ORANGEHRM_ADMIN_USERNAME and ORANGEHRM_ADMIN_PASSWORD.',
  );
  await loginPage.goto();
  await loginPage.login(adminAccount.username, adminAccount.password);
  await loginPage.expectDashboard();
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
  mutatingAdminSession: async ({ loginPage, accounts }, use) => {
    test.skip(
      getEnvironment() === 'prod',
      'Employee lifecycle mutations are disabled in the prod environment.',
    );
    await loginAsAdmin(loginPage, accounts);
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
});

export { expect };
