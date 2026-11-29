import { expect, type Locator, type Page } from '@playwright/test';
import type { EmployeeTestData } from '../utils/employeeTestData';

export class AdminUserManagementPage {
  readonly page: Page;
  readonly adminMenu: Locator;
  readonly addUserButton: Locator;
  readonly userRoleDropdown: Locator;
  readonly statusDropdown: Locator;
  readonly essRoleOption: Locator;
  readonly enabledStatusOption: Locator;
  readonly employeeNameInput: Locator;
  readonly passwordInputs: Locator;
  readonly usernameInput: Locator;
  readonly searchInput: Locator;
  readonly userRows: Locator;
  readonly noRecordsMessage: Locator;
  readonly deleteConfirmationButton: Locator;
  readonly successToast: Locator;

  constructor(page: Page) {
    this.page = page;
    this.adminMenu = page.getByRole('link', { name: 'Admin', exact: true });
    this.addUserButton = page.locator('.orangehrm-header-container button');
    this.userRoleDropdown = page.locator('.oxd-select-text-input').first();
    this.statusDropdown = page.locator('.oxd-select-text-input').last();
    this.essRoleOption = page.getByText('ESS', { exact: true });
    this.enabledStatusOption = page.getByText('Enabled', { exact: true });
    this.employeeNameInput = page.locator('input[placeholder="Type for hints..."]');
    this.passwordInputs = page.locator("[type='password']");
    this.usernameInput = page.locator('//label[text()="Username"]/following::input[1]');
    this.searchInput = page.locator('.oxd-input-group .oxd-input');
    this.userRows = page.locator('.oxd-table-card');
    this.noRecordsMessage = page
      .locator('.orangehrm-horizontal-padding')
      .getByText('No Records Found', { exact: true });
    this.deleteConfirmationButton = page.locator('.orangehrm-modal-footer .oxd-button').last();
    this.successToast = page.locator('.oxd-toast--success');
  }

  async openAddUserForm(): Promise<void> {
    await this.adminMenu.click();
    await this.addUserButton.click();
  }

  async createEssUserForEmployee(employee: EmployeeTestData): Promise<string> {
    const username = `${employee.firstName}${employee.employeeId}`.slice(0, 40);
    await this.userRoleDropdown.click();
    await this.essRoleOption.click();
    await this.statusDropdown.click();
    await this.enabledStatusOption.click();
    await this.employeeNameInput.fill(employee.firstName);
    await this.page.locator('.oxd-autocomplete-option')
      .filter({ hasText: /searching/i })
      .waitFor({ state: 'hidden' });

    const employeeOption = this.page
      .locator('.oxd-autocomplete-option')
      .filter({ hasText: employee.firstName })
      .first();
    await expect(employeeOption).toBeVisible();
    await employeeOption.click();

    await this.usernameInput.fill(username);
    await this.passwordInputs.first().fill(username);
    await this.passwordInputs.last().fill(username);
    await this.page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await expect(this.successToast).toContainText('Successfully Saved');

    await this.adminMenu.click();
    await this.searchUser(username);
    await expect(this.userRows.filter({ hasText: username }).first()).toBeVisible();
    return username;
  }

  async deleteUserIfPresent(username: string): Promise<boolean> {
    await this.adminMenu.click();
    await this.searchUser(username);
    const row = this.userRows.filter({ hasText: username }).first();

    await expect
      .poll(async () => {
        if (await row.isVisible()) return 'found';
        if (await this.noRecordsMessage.isVisible()) return 'empty';
        return 'pending';
      })
      .not.toBe('pending');
    if (!(await row.isVisible())) {
      return false;
    }

    await row.locator('button:has(.bi-trash)').click();
    await this.deleteConfirmationButton.waitFor({ state: 'visible' });
    await this.deleteConfirmationButton.click();
    await expect(this.successToast).toContainText(/Successfully Deleted/i);
    await this.searchUser(username);
    await expect(this.noRecordsMessage).toBeVisible();
    return true;
  }

  private async searchUser(username: string): Promise<void> {
    await this.searchInput.fill(username);
    await this.page.getByRole('button', { name: 'Search', exact: true }).click();
  }
}
