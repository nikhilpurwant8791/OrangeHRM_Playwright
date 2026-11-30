import type { Locator, Page } from '@playwright/test';

export class SidePanel {
  readonly pimLink: Locator;
  readonly adminLink: Locator;

  constructor(page: Page) {
    this.pimLink = page.getByRole('link', { name: 'PIM', exact: true });
    this.adminLink = page.getByRole('link', { name: 'Admin', exact: true });
  }
}
