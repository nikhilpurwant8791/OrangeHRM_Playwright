import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly loginHeading: Locator;
  readonly fieldErrors: Locator;
  readonly authenticationError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.getByRole('textbox', { name: 'Username' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
    this.loginHeading = page.locator('.orangehrm-login-title');
    this.fieldErrors = page.locator('.oxd-input-field-error-message');
    this.authenticationError = page
      .getByRole('alert')
      .filter({ hasText: /invalid|credential|attempt|captcha|retry|restricted/i })
      .first();
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/auth/login', { waitUntil: 'domcontentloaded' });
    await this.loginHeading.waitFor({ state: 'visible' });
}

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

}
