import type { Page } from '@playwright/test';
import { SidePanel } from '../components/SidePanel';

export abstract class BasePage {
  readonly page: Page;
  readonly sidePanel: SidePanel;

  protected constructor(page: Page) {
    this.page = page;
    this.sidePanel = new SidePanel(page);
  }
}
