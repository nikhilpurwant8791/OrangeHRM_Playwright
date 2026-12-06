import { existsSync } from 'node:fs';
import path from 'node:path';
import { test as setup, expect } from '@playwright/test';
import { testAccounts } from '../fixtures/testAccounts';
import { getEnvironment } from '../config/environment';
import { LoginPage } from '../pages/LoginPage';

const authFile = path.resolve(process.cwd(), '.auth', 'admin.json');
const adminAccount = testAccounts[getEnvironment()].account1;

setup('reuse or refresh administrator session', async ({ browser, page, baseURL }) => {
  if (existsSync(authFile)) {
    const savedContext = await browser.newContext({
      baseURL,
      storageState: authFile,
    });

    try {
      const savedPage = await savedContext.newPage();
      await savedPage.goto('/web/index.php/dashboard/index', { waitUntil: 'domcontentloaded' });
      if (!savedPage.url().includes('/auth/login')) {
        await expect(savedPage.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
        const apiResponse = await savedPage.request.get('/web/index.php/api/v2/pim/employees', {
          params: { limit: 1, offset: 0 },
        });
        if (apiResponse.ok()) return;
        if (apiResponse.status() !== 401) {
          throw new Error(
            `Administrator API session check returned ${apiResponse.status()} ${apiResponse.statusText()}.`,
          );
        }
      }
    } finally {
      await savedContext.close();
    }
  }

  if (!adminAccount.username || !adminAccount.password) {
    throw new Error(
      'No valid administrator storage state is available. Set ORANGEHRM_ADMIN_USERNAME and ORANGEHRM_ADMIN_PASSWORD to log in.',
    );
  }

  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(adminAccount.username, adminAccount.password);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  const apiResponse = await page.request.get('/web/index.php/api/v2/pim/employees', {
    params: { limit: 1, offset: 0 },
  });
  if (!apiResponse.ok()) {
    throw new Error(
      `Administrator API session check returned ${apiResponse.status()} ${apiResponse.statusText()}.`,
    );
  }
  await page.context().storageState({ path: authFile });
});
