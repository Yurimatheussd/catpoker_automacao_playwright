import type { Page } from '@playwright/test';
import { resultModal } from '../locators';

export class ResultModal {
  constructor(private readonly page: Page) {}

  get summary() {
    return this.page.locator(resultModal.summary);
  }

  get voteChips() {
    return this.page.locator(resultModal.voteChips);
  }

  async close() {
    await this.page.locator(resultModal.closeBtn).click();
  }
}
