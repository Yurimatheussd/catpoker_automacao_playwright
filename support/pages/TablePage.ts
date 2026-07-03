import type { Page } from '@playwright/test';
import { table } from '../locators';

/** hasText faz substring match: "3" também casaria com a carta "13". Ancoramos
 * no início/fim pra pegar só o canto que mostra exatamente esse valor + naipe. */
function exactCardValue(value: string): RegExp {
  return new RegExp(`^${value}[^0-9]*$`);
}

export class TablePage {
  constructor(private readonly page: Page) {}

  get roomTitle() {
    return this.page.locator(table.roomTitle);
  }

  get hand() {
    return this.page.locator(table.hand);
  }

  get revealBtn() {
    return this.page.locator(table.revealBtn);
  }

  get spectatorsBar() {
    return this.page.locator(table.spectatorsBar);
  }

  get toast() {
    return this.page.locator(table.toast);
  }

  get cards() {
    return this.page.locator(table.card);
  }

  get seats() {
    return this.page.locator(`${table.seats} .seat`);
  }

  seatByName(name: string) {
    return this.seats.filter({ hasText: name });
  }

  async vote(value: string) {
    await this.page.locator(table.cardCorner).filter({ hasText: exactCardValue(value) }).first().click();
  }

  /**
   * Carta fica <button disabled> depois de revelado — um clique normal nunca
   * chegaria a disparar (Playwright esperaria "enabled" até dar timeout). Usamos
   * force pra realmente tentar, e ignoramos erro: o resultado esperado é "nada
   * acontece", não uma exceção.
   */
  async tryVoteAfterReveal(value: string) {
    await this.page
      .locator(table.cardCorner)
      .filter({ hasText: exactCardValue(value) })
      .first()
      .click({ force: true, timeout: 2000 })
      .catch(() => {});
  }

  async reveal() {
    await this.revealBtn.click();
  }

  async newRound() {
    await this.page.locator(table.resetBtn).click();
  }

  async leaveTable(opts?: { timeout?: number }) {
    await this.page.locator(table.leaveBtn).click(opts);
  }

  async throwPaperAt(targetName: string) {
    await this.seatByName(targetName).locator('.throw-btn').click();
  }
}
