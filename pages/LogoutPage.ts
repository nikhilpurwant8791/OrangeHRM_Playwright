import { expect, type Locator, type Page } from '@playwright/test';

export class LogoutPage {
  readonly page: Page;
  readonly dropdown: Locator;
  readonly logoutLink: Locator;
  readonly loginHeading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dropdown = page.locator('.oxd-userdropdown-tab');
    this.logoutLink = page.getByRole('menuitem', { name: 'Logout', exact: true });
    this.loginHeading = page.locator('.orangehrm-login-title');
  }

  async logout(): Promise<void> {
    await this.dropdown.click();
    await this.logoutLink.click();
    await expect(this.loginHeading).toContainText('Login');
  }
}
