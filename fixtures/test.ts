import { expect, test as base, type Page } from '@playwright/test';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import {
  OrangeHrmApi,
  parseEmployeeCollection,
  parseEmployeeRecord,
} from '../api/OrangeHrmApi';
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
  apiEmployee: EmployeeTestData;
};

const authFile = path.resolve(process.cwd(), '.auth', 'admin.json');
const emptyStorageState = { cookies: [], origins: [] };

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
  storageState: async ({ browser, baseURL, accounts }, use, testInfo) => {
    const isLoginSpec = testInfo.file.endsWith(
      path.join('tests', 'auth', 'login.spec.ts'),
    );
    const adminAccount = accounts.account1;

    if (isLoginSpec) {
      await use(emptyStorageState);
      return;
    }

    const hasSavedState = existsSync(authFile);
    if (!hasSavedState && (!adminAccount.username || !adminAccount.password)) {
      await use(emptyStorageState);
      return;
    }

    let context = await browser.newContext({
      baseURL,
      storageState: hasSavedState ? authFile : emptyStorageState,
    });

    try {
      let hasValidSession = false;
      if (hasSavedState) {
        const page = await context.newPage();
        await page.goto('/web/index.php/dashboard/index');
        hasValidSession = !page.url().includes('/auth/login');
        if (hasValidSession) {
          await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
        }
        await page.close();
      }

      if (!hasValidSession) {
        test.skip(
          !adminAccount.username || !adminAccount.password,
          'Saved administrator session expired; configure credentials to refresh it.',
        );
        await context.close();
        context = await browser.newContext({ baseURL, storageState: emptyStorageState });
        const page = await context.newPage();
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(adminAccount.username, adminAccount.password);
        await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
        await mkdir(path.dirname(authFile), { recursive: true });
        await context.storageState({ path: authFile });
      }

      await use(await context.storageState());
    } finally {
      await context.close();
    }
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
  orangeHrmApi: async ({ request }, use) => {
    await use(new OrangeHrmApi(request));
  },
  request: async ({ playwright, baseURL, storageState }, use) => {
    const apiRequest = await playwright.request.newContext({ baseURL, storageState });
    await use(apiRequest);
    await apiRequest.dispose();
  },
  apiEmployee: async ({ request }, use) => {
    const employee = createEmployeeTestData();
    const api = new OrangeHrmApi(request);
    const hasCredentials = Boolean(
      process.env.ORANGEHRM_ADMIN_USERNAME && process.env.ORANGEHRM_ADMIN_PASSWORD,
    );
    test.skip(!hasCredentials, 'Configure administrator credentials to run PIM API tests.');

    let creationMayHaveSucceeded = false;
    let employeeNumber: number | undefined;
    let primaryFailure: unknown;
    let cleanupFailure: unknown;

    try {
      creationMayHaveSucceeded = true;
      const response = await api.createEmployee(employee);
      if (response.status() >= 400 && response.status() < 500) {
        creationMayHaveSucceeded = false;
      }
      expect(
        response.ok(),
        `Employee API create returned ${response.status()} ${response.statusText()}`,
      ).toBe(true);
      const record = parseEmployeeRecord(await response.json());
      employeeNumber = record.empNumber;
      expect(record).toMatchObject({
        employeeId: employee.employeeId,
        firstName: employee.firstName,
        lastName: employee.lastName,
      });
      await use(employee);
    } catch (error) {
      primaryFailure = error;
    } finally {
      if (creationMayHaveSucceeded) {
        try {
          if (employeeNumber === undefined) {
            const lookup = await api.findEmployeeById(employee.employeeId);
            if (!lookup.ok()) {
              throw new Error(
                `Employee cleanup lookup returned ${lookup.status()} ${lookup.statusText()}.`,
              );
            }
            employeeNumber = parseEmployeeCollection(await lookup.json())
              .find((record) => record.employeeId === employee.employeeId)?.empNumber;
          }
          if (employeeNumber !== undefined) {
            const deletion = await api.deleteEmployee(employeeNumber);
            if (!deletion.ok()) {
              throw new Error(
                `Employee API cleanup returned ${deletion.status()} ${deletion.statusText()}.`,
              );
            }
            const verification = await api.findEmployeeById(employee.employeeId);
            if (!verification.ok()) {
              throw new Error(
                `Employee API cleanup verification returned ${verification.status()} ${verification.statusText()}.`,
              );
            }
            expect(parseEmployeeCollection(await verification.json())).toEqual([]);
          }
        } catch (error) {
          cleanupFailure = error;
        }
      }
    }

    if (primaryFailure !== undefined && cleanupFailure !== undefined) {
      throw new AggregateError(
        [primaryFailure, cleanupFailure],
        'API employee test failed and API cleanup could not be completed.',
        { cause: cleanupFailure },
      );
    }
    if (primaryFailure !== undefined) throw primaryFailure;
    if (cleanupFailure !== undefined) throw cleanupFailure;
  },
  mutatingAdminSession: async ({ page, loginPage, accounts }, use) => {
    const environment = getEnvironment();
    const target = new URL(process.env.ORANGEHRM_BASE_URL ?? 'https://opensource-demo.orangehrmlive.com');
    test.skip(
      environment === 'prod' || target.hostname === 'opensource-prod.orangehrmlive.com',
      'Employee lifecycle mutations are disabled for production targets.',
    );
    test.skip(
      (!accounts.account1.username || !accounts.account1.password) && !existsSync(authFile),
      'Configure administrator credentials or provide a saved authenticated session.',
    );

    await page.goto('/web/index.php/dashboard/index');
    if (page.url().includes('/auth/login')) {
      await loginAsAdmin(page, loginPage, accounts);
      await page.context().storageState({ path: authFile });
    } else {
      await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    }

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
          const deleted = await employeePage.deleteEmployeeIfPresent(employee.employeeId);
          if (!deleted) {
            throw new Error(
              `Employee "${employee.employeeId}" was not found during fixture cleanup.`,
            );
          }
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
