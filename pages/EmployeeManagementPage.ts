import { expect, type Locator, type Page } from '@playwright/test';
import type { EmployeeTestData } from '../utils/employeeTestData';
import { BasePage } from './BasePage';

export class EmployeeManagementPage extends BasePage {
  readonly pimMenu: Locator;
  readonly addEmployeeLink: Locator;
  readonly employeeListLink: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly saveButton: Locator;
  readonly employeeRows: Locator;
  readonly noRecordsMessage: Locator;
  readonly deleteConfirmationButton: Locator;
  readonly successToast: Locator;

  constructor(page: Page) {
    super(page);
    this.pimMenu = this.sidePanel.pimLink;
    this.addEmployeeLink = page.getByRole('link', { name: 'Add Employee', exact: true });
    this.employeeListLink = page.getByRole('link', { name: 'Employee List', exact: true });
    this.firstNameInput = page.locator('input[name="firstName"]');
    this.lastNameInput = page.locator('input[name="lastName"]');
    this.employeeIdInput = page
      .locator('.oxd-input-group')
      .filter({ hasText: 'Employee Id' })
      .locator('input');
    this.saveButton = page.getByRole('button', { name: 'Save', exact: true }).first();
    this.employeeRows = page.locator('.oxd-table-card');
    this.noRecordsMessage = page
      .locator('.orangehrm-horizontal-padding')
      .getByText('No Records Found', { exact: true });
    this.deleteConfirmationButton = page.locator('.orangehrm-modal-footer .oxd-button').last();
    this.successToast = page.locator('.oxd-toast--success');
  }

  async openAddEmployee(): Promise<void> {
    await this.pimMenu.click();
    await this.addEmployeeLink.click();
    await this.page.getByRole('heading', { name: 'Add Employee' }).waitFor({ state: 'visible' });
  }

  async createEmployee(employee: EmployeeTestData): Promise<void> {
    await this.firstNameInput.fill(employee.firstName);
    await this.lastNameInput.fill(employee.lastName);
    await this.employeeIdInput.fill(employee.employeeId);
    await this.saveButton.click();
  }

  async updateEmployee(firstName: string, lastName: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.saveButton.click();
  }

  async openEmployeeList(): Promise<void> {
    await this.pimMenu.click();
    await this.employeeListLink.click();
    await this.page.getByRole('heading', { name: 'Employee Information' }).waitFor({ state: 'visible' });
  }

  async searchEmployee(employeeId: string): Promise<void> {
    await this.employeeIdInput.fill(employeeId);
    await this.page.getByRole('button', { name: 'Search', exact: true }).click();
  }

  async deleteEmployeeIfPresent(employeeId: string): Promise<boolean> {
    await this.openEmployeeList();
    await this.searchEmployee(employeeId);

    const row = this.employeeRows.filter({ hasText: employeeId }).first();
    if (!(await this.waitForEmployeeRow(row))) {
      return false;
    }

    await this.deleteEmployeeRow(row, () => this.searchEmployee(employeeId));
    return true;
  }

  private async waitForEmployeeRow(row: Locator): Promise<boolean> {
    await expect
      .poll(async () => {
        if (await row.isVisible()) return 'found';
        if (await this.noRecordsMessage.isVisible()) return 'empty';
        return 'pending';
      })
      .not.toBe('pending');
    return row.isVisible();
  }

  private async deleteEmployeeRow(row: Locator, searchAgain: () => Promise<void>): Promise<void> {
    await row.locator('button:has(.bi-trash)').click();
    await this.deleteConfirmationButton.waitFor({ state: 'visible' });
    await this.deleteConfirmationButton.click();
    await this.successToast.waitFor({ state: 'visible' });
    await searchAgain();
    await this.noRecordsMessage.waitFor({ state: 'visible' });
  }
}
